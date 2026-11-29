import { test } from "node:test";
import assert from "node:assert/strict";
import { createRetentionReport, retentionReportCron } from "../lib/contact-retention-report";
import { retentionReportBlob } from "../lib/contact-retention-report-blob";
import { inboxId } from "../lib/contact-inbox-core";
import type { RetentionReader, ManagedIntent } from "../lib/contact-retention";

const now = Date.parse("2026-11-29T00:00:00.000Z");
function fixture() {
  const entries = new Map<string, ManagedIntent>();
  for (const [key, closedAt, hold] of [["due", "2025-11-28T00:00:00.000Z", "none"], ["open", null, "none"], ["hold", "2025-01-01T00:00:00.000Z", "legal"]] as const) {
    entries.set(`intents/${inboxId(key)}.json`, { kind: "intent", key, receivedAt: "2024-01-01T00:00:00.000Z", body: "private@example.invalid", configHash: "test", retentionState: { closedAt, hold, operator: "test", updatedAt: "2025-11-28T00:00:00.000Z" } });
  }
  const reader: RetentionReader = {
    async paths() { return [...entries.keys()]; },
    async read(path) { const value = entries.get(path); return value ? { value, etag: "v1" } : null; },
    async receipt() { return { receipt: "synthetic-receipt", confirmedAt: "2024-01-01T00:00:00.000Z" }; },
  };
  return { reader, entries };
}
test("scheduled report is read-only, exposes missing closure, excludes held data and contains no personal content", async () => {
  const { reader, entries } = fixture(), before = JSON.stringify([...entries]);
  const report = await createRetentionReport(reader, "synthetic-target", now);
  assert.equal(report.plan.candidates.length, 1);
  assert.equal(report.missingClosure, 1); assert.equal(report.held, 1); assert.equal(report.scanned, 3);
  assert.equal(report.approvalRequired, true); assert.equal(report.batchLimitReached, false);
  assert.equal(JSON.stringify(report).includes("private@example.invalid"), false);
  assert.equal(JSON.stringify([...entries]), before);
});
test("cron authenticates before storage access, blocks Preview and reports failures without SDK details", async () => {
  const env = { CRON_SECRET: "x".repeat(32), VERCEL_ENV: "production", CONTACT_DURABLE_INBOX: "1" };
  const req = (secret?: string) => new Request("https://example.invalid/api/cron/contact-retention", { headers: secret ? { Authorization: `Bearer ${secret}` } : {} });
  let calls = 0;
  const run = async () => { calls++; return createRetentionReport(fixture().reader, "synthetic-target", now); };
  assert.equal((await retentionReportCron(req(), run, env)).status, 401);
  assert.equal((await retentionReportCron(req(env.CRON_SECRET), run, { ...env, VERCEL_ENV: "preview" })).status, 503);
  assert.equal(calls, 0);
  const result = await retentionReportCron(req(env.CRON_SECRET), run, env);
  assert.equal(result.status, 200); assert.equal(result.headers.get("cache-control"), "no-store");
  const body = await result.text(); assert.equal(body.includes("intents/"), false); assert.equal(body.includes("synthetic-target"), false);
  const failed = await retentionReportCron(req(env.CRON_SECRET), async () => { throw new Error("secret value"); }, env);
  assert.equal(failed.status, 503); assert.equal((await failed.text()).includes("secret value"), false);
});
test("report adapter writes only separate encrypted private snapshot and verifies read-back", async () => {
  let encrypted = "", writes = 0;
  const env = { CONTACT_INBOX_BLOB_TOKEN: "synthetic-token", CONTACT_INBOX_ENCRYPTION_KEY: "22".repeat(32) };
  const sdk = {
    async get(path: string, options: { access: string; useCache: boolean }) {
      assert.equal(path, "contact-retention-reports-v1/latest.json"); assert.equal(options.access, "private"); assert.equal(options.useCache, false);
      return encrypted ? { statusCode: 200, stream: new Response(encrypted).body, blob: { etag: "v1" } } : null;
    },
    async put(path: string, data: string, options: { access: string; allowOverwrite: boolean }) {
      assert.equal(path, "contact-retention-reports-v1/latest.json"); assert.equal(options.access, "private"); assert.equal(options.allowOverwrite, true);
      encrypted = data; writes++;
    },
  } as unknown as NonNullable<Parameters<typeof retentionReportBlob>[1]>;
  const adapter = retentionReportBlob(env, sdk), report = await createRetentionReport(fixture().reader, "synthetic-target", now);
  assert.equal(await adapter.read(), null);
  await adapter.write(report); assert.equal(writes, 1); assert.deepEqual(await adapter.read(), report);
  assert.equal(encrypted.includes("synthetic-target"), false); assert.equal(encrypted.includes("intents/"), false);
  await assert.rejects(retentionReportBlob({ ...env, CONTACT_INBOX_ENCRYPTION_KEY: "33".repeat(32) }, sdk).read());
  const envelope = JSON.parse(encrypted); envelope.tag = Buffer.alloc(16).toString("base64"); encrypted = JSON.stringify(envelope);
  await assert.rejects(adapter.read());
});
