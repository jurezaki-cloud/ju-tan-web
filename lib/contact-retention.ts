import { createHash } from "node:crypto";
import { inboxId, type Entry, type Intent, type RetainedProjection } from "./contact-inbox-core";
import { projectionService } from "./contact-projection";

export type RetentionState = {
  closedAt: string | null; hold: "none" | "contract" | "legal" | "claim";
  operator: string; updatedAt: string;
};
export type ManagedIntent = Intent & { retentionState?: RetentionState };
export interface RetentionStore {
  read(path: string): Promise<{ value: Entry & { retentionState?: RetentionState }; etag: string } | null>;
  receipt(id: string): Promise<{ receipt: string; confirmedAt: string } | null>;
  paths(): Promise<string[]>;
  replace(path: string, value: Entry, etag: string): Promise<void>;
  sanitizeProjection(id: string, service: string): Promise<void>;
}
const iso = (s: string) => {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s) || new Date(s).toISOString() !== s) throw new Error("invalid-date");
  return Date.parse(s);
};
// Calendar months, clamped leap day; UTC instant retained. Never use 365 days.
export function retentionDue(closedAt: string) {
  iso(closedAt);
  const d = new Date(closedAt), month = d.getUTCMonth();
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  if (d.getUTCMonth() !== month) d.setUTCDate(0);
  return d.toISOString();
}
function validatePath(path: string) {
  if (!/^intents\/[a-f0-9]{64}\.json$/.test(path)) throw new Error("invalid-intent-path");
}
export async function setRetentionState(store: RetentionStore, path: string, expectedEtag: string, state: Omit<RetentionState, "updatedAt">, now = Date.now()) {
  validatePath(path);
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(state.operator) || !["none","contract","legal","claim"].includes(state.hold)) throw new Error("invalid-retention-state");
  const record = await store.read(path);
  if (!record || record.etag !== expectedEtag || record.value.kind !== "intent") throw new Error("stale-or-erased");
  const entry = record.value;
  if (path !== `intents/${inboxId(entry.key)}.json`) throw new Error("invalid-intent-id");
  const receipt = await store.receipt(inboxId(entry.key));
  // Unconfirmed inquiries need manual reconciliation; never erase queued data.
  if (!receipt?.receipt?.trim()) throw new Error("unconfirmed");
  if (state.closedAt !== null && (iso(state.closedAt) < iso(entry.receivedAt) || iso(state.closedAt) < iso(receipt.confirmedAt) || iso(state.closedAt) > now)) throw new Error("invalid-closure");
  const updated: ManagedIntent = { ...entry, retentionState: { closedAt: state.closedAt, hold: state.hold, operator: state.operator, updatedAt: new Date(now).toISOString() } };
  await store.replace(path, updated, expectedEtag);
  if (hash((await store.read(path))?.value) !== hash(updated)) throw new Error("state-verification-failed");
}
export type RetentionPlan = {
  version: 1; target: string; createdAt: string;
  candidates: { path: string; etag: string; dueAt: string; receiptHash: string }[];
};
const hash = (v: unknown) => createHash("sha256").update(JSON.stringify(v)).digest("hex");
export const planDigest = (plan: unknown) => hash(plan);
export type RetentionReader = Pick<RetentionStore, "read" | "receipt" | "paths">;
async function candidate(store: RetentionReader, path: string, now: number) {
  validatePath(path);
  const row = await store.read(path);
  if (!row || row.value.kind !== "intent") return null;
  const entry = row.value;
  if (path !== `intents/${inboxId(entry.key)}.json`) throw new Error("invalid-intent-id");
  const state = entry.retentionState;
  if (!state?.closedAt || state.hold !== "none") return null;
  const dueAt = retentionDue(state.closedAt);
  const receipt = await store.receipt(inboxId(entry.key));
  if (!receipt?.receipt?.trim() || iso(state.closedAt) < iso(entry.receivedAt) || iso(state.closedAt) < iso(receipt.confirmedAt) || iso(dueAt) > now) return null;
  return { path, etag: row.etag, dueAt, receiptHash: hash(receipt) };
}
export async function planRetention(store: RetentionReader, target: string, now = Date.now()): Promise<RetentionPlan> {
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(target)) throw new Error("invalid-target");
  const candidates: RetentionPlan["candidates"] = [];
  for (const path of (await store.paths()).sort()) {
    const item = await candidate(store, path, now);
    if (item) candidates.push(item);
    if (candidates.length === 100) break;
  }
  return { version: 1, target, createdAt: new Date(now).toISOString(), candidates };
}
export async function applyRetention(store: RetentionStore, plan: RetentionPlan, options: { target: string; confirm: string; max: number }, now = Date.now()) {
  if (plan.version !== 1 || plan.target !== options.target || options.confirm !== planDigest(plan)) throw new Error("plan-confirmation-mismatch");
  if (now - iso(plan.createdAt) < 0 || now - iso(plan.createdAt) > 600000) throw new Error("plan-expired");
  if (!Number.isInteger(options.max) || options.max < 1 || options.max > 100 || plan.candidates.length > options.max) throw new Error("batch-limit");
  if (new Set(plan.candidates.map(c => c.path)).size !== plan.candidates.length) throw new Error("duplicate-candidate");
  // Validate entire manifest before first write. CAS also protects each later race.
  for (const item of plan.candidates) {
    if (hash(await candidate(store, item.path, now)) !== hash(item)) throw new Error("stale-plan");
  }
  let erased = 0;
  for (const item of plan.candidates) {
    const row = await store.read(item.path);
    if (!row || row.etag !== item.etag || row.value.kind !== "intent") throw new Error("stale-plan");
    const receipt = await store.receipt(inboxId(row.value.key));
    if (hash(receipt) !== item.receiptHash) throw new Error("receipt-changed");
    const body = JSON.parse(row.value.body) as { service?: unknown };
    // Only fixed service categories survive; never retain arbitrary free text.
    const service = projectionService(body.service);
    // Legacy service accepted free text. Scrub that projection before erasing its source.
    // Failure leaves the encrypted intent intact for a fresh, reviewed retry.
    await store.sanitizeProjection(inboxId(row.value.key), service);
    const retention: RetainedProjection = {
      version: 1, receivedAt: row.value.receivedAt, service, receipt: receipt!.receipt,
      erasedAt: new Date(now).toISOString(),
    };
    // Legacy workers already treat cancelled as permanently non-deliverable.
    // Keep opaque key, receipt and aggregate projection, not the personal body.
    const tombstone: Entry = { kind: "cancelled", key: row.value.key, retention };
    await store.replace(item.path, tombstone, item.etag);
    const verified = await store.read(item.path);
    if (hash(verified?.value) !== hash(tombstone)) throw new Error("erasure-verification-failed");
    erased++;
  }
  return { erased };
}
