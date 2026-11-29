import { test } from "node:test";
import assert from "node:assert/strict";
import { acceptInbox, drainInbox, inboxId, type Entry, type InboxStore } from "../lib/contact-inbox-core";
import { applyRetention, planRetention, planDigest, retentionDue, setRetentionState, type ManagedIntent, type RetentionStore } from "../lib/contact-retention";
import { runContactWorker, dailyCount } from "../lib/contact-operations";
import { projectConfirmed } from "../lib/contact-projection";
import type { ContactPayload } from "../lib/validation/contact";
import { execFileSync } from "node:child_process";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, dirname, basename } from "node:path";
import { pathToFileURL } from "node:url";

const receivedAt = "2024-02-28T12:00:00.000Z", closedAt = "2024-02-29T12:00:00.000Z";
const now = Date.parse("2025-02-28T12:00:00.000Z");
const payload = { name: "Synthetic Person", email: "synthetic@example.invalid", phone: "123456", company: "Synthetic", message: "Private synthetic message", service: "Spletne strani / UI-UX", consent: true, consentAt: receivedAt } as ContactPayload;
function fixture() {
  const entries = new Map<string, unknown>();
  const versions = new Map<string, number>();
  const path = `intents/${inboxId("synthetic-key")}.json`;
  entries.set(path, { kind: "intent", key: "synthetic-key", body: JSON.stringify(payload), receivedAt, configHash: "cfg" } satisfies ManagedIntent);
  entries.set(`receipts/${inboxId("synthetic-key")}.json`, { receipt: "synthetic-receipt", confirmedAt: receivedAt });
  versions.set(path, 1);
  let writes = 0;
  const store: RetentionStore = {
    async sanitizeProjection() {},
    async read(p) { return entries.has(p) ? { value: structuredClone(entries.get(p)) as Entry, etag: String(versions.get(p)) } : null; },
    async receipt(id) { return structuredClone(entries.get(`receipts/${id}.json`)) as { receipt: string; confirmedAt: string } ?? null; },
    async paths() { return [...entries.keys()].filter(p => p.startsWith("intents/")); },
    async replace(p, value, etag) {
      if (String(versions.get(p)) !== etag) throw new Error("cas-conflict");
      writes++; entries.set(p, structuredClone(value)); versions.set(p, (versions.get(p) ?? 0) + 1);
    },
  };
  const inbox: InboxStore = {
    async read<T>(p: string) { return structuredClone(entries.get(p)) as T ?? null; },
    async create<T>(p: string, value: T) { if (!entries.has(p)) entries.set(p, structuredClone(value)); return entries.get(p) as T; },
    async paths(prefix = "intents/") { return [...entries.keys()].filter(p => p.startsWith(prefix)); },
  };
  const close = () => setRetentionState(store, path, String(versions.get(path)), { closedAt, hold: "none", operator: "owner-1" }, now);
  return { store, inbox, entries, versions, path, close, writes: () => writes };
}
test("12 calendar months clamp leap day and never start at submission", async () => {
  assert.equal(retentionDue(closedAt), "2025-02-28T12:00:00.000Z");
  assert.equal(retentionDue("2025-03-31T23:30:00.000Z"), "2026-03-31T23:30:00.000Z");
  assert.throws(() => retentionDue("2025-02-30T12:00:00.000Z"));
  const f = fixture();
  assert.equal((await planRetention(f.store, "test", now)).candidates.length, 0);
  await f.close();
  assert.equal((await planRetention(f.store, "test", now - 1)).candidates.length, 0);
  assert.equal((await planRetention(f.store, "test", now)).candidates.length, 1);
});
test("closure rejects stale ETag, missing receipt and invalid/future dates; reopen and holds exclude erasure", async () => {
  const f = fixture();
  const state = { closedAt, hold: "none" as const, operator: "owner-1" };
  await assert.rejects(setRetentionState(f.store, f.path, "bad", state, now), /stale/);
  for (const date of ["2020-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z", "bad"]) {
    await assert.rejects(setRetentionState(f.store, f.path, "1", { ...state, closedAt: date }, now));
  }
  for (const hold of ["contract", "legal", "claim"] as const) {
    await setRetentionState(f.store, f.path, String(f.versions.get(f.path)), { ...state, hold }, now);
    assert.equal((await planRetention(f.store, "test", now)).candidates.length, 0);
  }
  await setRetentionState(f.store, f.path, String(f.versions.get(f.path)), { ...state, closedAt: null }, now);
  assert.equal((await planRetention(f.store, "test", now)).candidates.length, 0);
  f.entries.delete(`receipts/${inboxId("synthetic-key")}.json`);
  await assert.rejects(f.close(), /unconfirmed/);
});
test("dry-run does not write and apply fails closed for target, digest, expiry, duplicate or count", async () => {
  const f = fixture(); await f.close(); const count = f.writes();
  const plan = await planRetention(f.store, "test", now);
  assert.equal(f.writes(), count);
  for (const options of [{ target: "other", confirm: planDigest(plan), max: 1 }, { target: "test", confirm: "bad", max: 1 }, { target: "test", confirm: planDigest(plan), max: 0 }]) {
    await assert.rejects(applyRetention(f.store, plan, options, now));
  }
  await assert.rejects(applyRetention(f.store, plan, { target: "test", confirm: planDigest(plan), max: 1 }, now + 600001), /expired/);
  const duplicate = { ...plan, candidates: [...plan.candidates, ...plan.candidates] };
  await assert.rejects(applyRetention(f.store, duplicate, { target: "test", confirm: planDigest(duplicate), max: 2 }, now), /duplicate/);
  assert.equal(f.writes(), count);
});
test("reopening between plan and apply prevents erasure", async () => {
  const f = fixture(); await f.close(); const plan = await planRetention(f.store, "test", now);
  await setRetentionState(f.store, f.path, "2", { closedAt: null, hold: "none", operator: "owner-1" }, now);
  await assert.rejects(applyRetention(f.store, plan, { target: "test", confirm: planDigest(plan), max: 1 }, now), /stale/);
  assert.equal((f.entries.get(f.path) as Entry).kind, "intent");
});
test("atomic compare-and-swap rejects a concurrent edit after preflight", async () => {
  const f = fixture(); await f.close(); const plan = await planRetention(f.store, "test", now);
  const replace = f.store.replace;
  f.store.replace = async (p, v, e) => { f.versions.set(p, 99); return replace(p, v, e); };
  await assert.rejects(applyRetention(f.store, plan, { target: "test", confirm: planDigest(plan), max: 1 }, now), /cas-conflict/);
  assert.equal((f.entries.get(f.path) as Entry).kind, "intent");
});
test("redaction removes payload, preserves delivery suppression and repairs aggregate projection", async () => {
  const f = fixture(); await f.close(); const plan = await planRetention(f.store, "test", now);
  assert.deepEqual(await applyRetention(f.store, plan, { target: "test", confirm: planDigest(plan), max: 1 }, now), { erased: 1 });
  const serialized = JSON.stringify(f.entries.get(f.path));
  for (const pii of [payload.name, payload.email, payload.message, payload.phone!, "consentAt", "configHash", '"body"']) assert.equal(serialized.includes(pii), false);
  await assert.rejects(acceptInbox(f.inbox, "synthetic-key", payload, "cfg", now), /inbox-conflict/);
  let sends = 0;
  const deliver = async () => { sends++; return "BAD"; };
  // Legacy drain uses the same cancelled discriminant. Even receipt loss cannot resend.
  f.entries.delete(`receipts/${inboxId("synthetic-key")}.json`);
  await drainInbox(f.inbox, "cfg", deliver, now);
  const rows = new Map<string, unknown[]>();
  const db = { async query(_sql: string, values: unknown[]) { rows.set(String(values[0]), values); } };
  for (let i = 0; i < 2; i++) await runContactWorker(f.inbox, "cfg", deliver, () => now, (intent, receipt) => projectConfirmed(db, intent, receipt));
  assert.equal(sends, 0); assert.equal(rows.size, 1);
  assert.equal(await dailyCount(f.inbox, "2024-02-28"), 1);
  assert.equal((await planRetention(f.store, "test", now)).candidates.length, 0);
  await assert.rejects(f.close(), /stale-or-erased/);
});
test("arbitrary service text is removed rather than copied into tombstone", async () => {
  const f = fixture(); const entry = f.entries.get(f.path) as ManagedIntent;
  entry.body = JSON.stringify({ ...payload, service: "private@example.invalid" });
  await f.close(); const plan = await planRetention(f.store, "test", now);
  await applyRetention(f.store, plan, { target: "test", confirm: planDigest(plan), max: 1 }, now);
  assert.equal(JSON.stringify(f.entries.get(f.path)).includes("private@example.invalid"), false);
});
test("interrupted batch can be re-planned without resending or rewriting completed erasure", async () => {
  const f = fixture(); await f.close(); const plan = await planRetention(f.store, "test", now);
  const replace = f.store.replace;
  f.store.replace = async (p, v, e) => { await replace(p, v, e); throw new Error("response-lost"); };
  await assert.rejects(applyRetention(f.store, plan, { target: "test", confirm: planDigest(plan), max: 1 }, now));
  assert.equal((await planRetention(f.store, "test", now)).candidates.length, 0);
  await assert.rejects(applyRetention(f.store, plan, { target: "test", confirm: planDigest(plan), max: 1 }, now), /stale/);
});

test("projection scrub failure and receipt changes prevent Blob redaction", async () => {
  const f = fixture(); await f.close(); const plan = await planRetention(f.store, "test", now);
  f.store.sanitizeProjection = async () => { throw new Error("maintenance-offline"); };
  await assert.rejects(applyRetention(f.store, plan, { target: "test", confirm: planDigest(plan), max: 1 }, now), /maintenance-offline/);
  assert.equal((f.entries.get(f.path) as Entry).kind, "intent");
  f.entries.set(`receipts/${inboxId("synthetic-key")}.json`, { receipt: "changed", confirmedAt: receivedAt });
  await assert.rejects(applyRetention(f.store, plan, { target: "test", confirm: planDigest(plan), max: 1 }, now), /stale/);
});

test("actual rollback commit skips tombstones and rejects replay even without receipt", async () => {
  // Current live production is the preserved rollback baseline for PR96.
  const source = execFileSync("git", ["show", "ea601805814587580039ebd17d33ed7a713a8dbb:lib/contact-inbox-core.ts"], { encoding: "utf8" });
  const dir = await mkdtemp(join(tmpdir(), "contact-rollback-synthetic-"));
  try {
    const file = join(dir, "legacy.ts"); await writeFile(file, source);
    const legacy = await import(pathToFileURL(file).href) as typeof import("../lib/contact-inbox-core");
    const f = fixture(); await f.close(); const plan = await planRetention(f.store, "test", now);
    await applyRetention(f.store, plan, { target: "test", confirm: planDigest(plan), max: 1 }, now);
    f.entries.delete(`receipts/${inboxId("synthetic-key")}.json`);
    let sends = 0;
    await legacy.drainInbox(f.inbox, "cfg", async () => { sends++; return "bad"; }, now);
    await assert.rejects(legacy.acceptInbox(f.inbox, "synthetic-key", payload, "cfg", now), /inbox-conflict/);
    assert.equal(sends, 0);
  } finally {
    assert.equal(dirname(resolve(dir)), resolve(tmpdir()));
    assert.ok(basename(dir).startsWith("contact-rollback-synthetic-"));
    await rm(dir, { recursive: true, force: true });
  }
});

