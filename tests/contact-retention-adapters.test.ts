import { test } from "node:test";
import assert from "node:assert/strict";
import { createCipheriv, randomBytes } from "node:crypto";
import { retentionBlob } from "../lib/contact-retention-blob";
import { maintenanceConfig } from "../lib/contact-retention-db";
import { inboxId, type Entry } from "../lib/contact-inbox-core";
import { projectConfirmed } from "../lib/contact-projection";

test("Blob adapter encrypts compatible envelopes, bypasses cache and atomically enforces ETag", async () => {
  const env = { CONTACT_INBOX_BLOB_TOKEN: "synthetic-only", CONTACT_INBOX_ENCRYPTION_KEY: "11".repeat(32), CONTACT_RETENTION_WRITE_TARGET: "" };
  const path = `intents/${inboxId("synthetic")}.json`, fullPath = `contact-inbox-v1/${path}`;
  const value: Entry = { kind: "cancelled", key: "synthetic" };
  const iv = randomBytes(12), cipher = createCipheriv("aes-256-gcm", Buffer.from(env.CONTACT_INBOX_ENCRYPTION_KEY, "hex"), iv);
  cipher.setAAD(Buffer.from(fullPath));
  let body = JSON.stringify({ iv: iv.toString("base64"), data: Buffer.concat([cipher.update(JSON.stringify(value)), cipher.final()]).toString("base64"), tag: cipher.getAuthTag().toString("base64") });
  let etag = "v1", writes = 0, scrubs = 0;
  const sdk = {
    async get(p: string, options: { useCache: boolean; access: string }) {
      assert.equal(p, fullPath); assert.equal(options.useCache, false); assert.equal(options.access, "private");
      return { statusCode: 200, stream: new Response(body).body, blob: { etag } };
    },
    async put(p: string, next: string, options: { ifMatch: string; access: string; addRandomSuffix: boolean }) {
      assert.equal(p, fullPath); assert.equal(options.access, "private"); assert.equal(options.addRandomSuffix, false);
      if (options.ifMatch !== etag) throw new Error("precondition-failed");
      body = next; etag = "v2"; writes++;
    },
    async list() { return { blobs: [{ pathname: fullPath }], hasMore: false }; },
  } as unknown as NonNullable<Parameters<typeof retentionBlob>[1]>;
  const { store, target } = retentionBlob(env, sdk, async () => { scrubs++; });
  assert.deepEqual((await store.read(path))?.value, value);
  await assert.rejects(store.replace(path, value, "v1"), /disabled/);
  await assert.rejects(store.sanitizeProjection(inboxId("synthetic"), "Drugo"), /disabled/);
  assert.equal(scrubs, 0);
  env.CONTACT_RETENTION_WRITE_TARGET = target;
  await assert.rejects(store.replace(path, value, "stale"), /precondition/);
  await store.replace(path, value, "v1");
  assert.equal(writes, 1); assert.deepEqual((await store.read(path))?.value, value);
  assert.equal(body.includes("synthetic"), false);
  assert.deepEqual(await store.paths(), [path]);
  await assert.rejects(store.replace("receipts/other.json", value, "v2"), /invalid/);
  assert.notEqual(retentionBlob({ ...env, CONTACT_INBOX_BLOB_TOKEN: "different-store" }, sdk).target, target);
});

test("maintenance role must target same Neon database with separate user and verified TLS", () => {
  const env = { CONTACT_DATABASE_URL: "postgres://runtime:fake@synthetic.neon.tech/contact", CONTACT_RETENTION_DATABASE_URL: "postgres://maintenance:fake@synthetic.neon.tech/contact?sslmode=verify-full" };
  assert.deepEqual(maintenanceConfig(env).ssl, { rejectUnauthorized: true });
  for (const url of ["postgres://maintenance:fake@other.neon.tech/contact", "postgres://maintenance:fake@synthetic.neon.tech/office", env.CONTACT_DATABASE_URL, "postgres://maintenance:fake@synthetic.neon.tech/contact?sslmode=require"]) {
    assert.throws(() => maintenanceConfig({ ...env, CONTACT_RETENTION_DATABASE_URL: url }));
  }
});

test("projection accepts only fixed categories, including on retained replay", async () => {
  const queries: unknown[][] = [];
  const db = { async query(_sql: string, values: unknown[]) { queries.push(values); } };
  await projectConfirmed(db, { key: "synthetic", receivedAt: "2026-01-01T00:00:00.000Z", service: "private@example.invalid" }, "receipt");
  assert.equal(queries[0][3], "Drugo");
});
