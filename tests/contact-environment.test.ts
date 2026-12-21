import assert from "node:assert/strict";
import { test } from "node:test";
import { contactEnvironmentAllowed, contactInboxPrefix } from "../lib/contact-environment";
import { POST as intake } from "../app/api/contact/route";
import { POST as drain } from "../app/api/contact/drain/route";
import { GET as health } from "../app/api/contact/health/route";
import { POST as status } from "../app/api/contact/status/route";
import { assertContactProjectionReadable } from "../lib/contact-projection-health";

test("Preview cannot reuse historical or production inbox paths", () => {
  assert.equal(contactInboxPrefix({ VERCEL_ENV: "production" }), "contact-inbox-v1/");
  assert.equal(contactInboxPrefix({}), "contact-inbox-v1/");
  assert.equal(contactInboxPrefix({ VERCEL_ENV: "preview" }), "contact-inbox-preview-pr96-v1/");
  assert.notEqual(contactInboxPrefix({ VERCEL_ENV: "preview" }), contactInboxPrefix({ VERCEL_ENV: "production" }));
});

test("Preview defaults closed even when production mail credentials are present", () => {
  assert.equal(contactEnvironmentAllowed({ VERCEL_ENV: "preview", RESEND_API_KEY: "synthetic-shared-key" }), false);
  assert.equal(contactEnvironmentAllowed({ VERCEL_ENV: "preview", CONTACT_PREVIEW_ISOLATION_CONFIRMED: "1" }), false);
  const isolated: Record<string, string> = {
    VERCEL_ENV: "preview", CONTACT_PREVIEW_ISOLATION_CONFIRMED: "1", CONTACT_DURABLE_INBOX: "1",
    CONTACT_DATABASE_URL: "postgres://synthetic.invalid/test", CONTACT_INBOX_BLOB_TOKEN: "synthetic-blob",
    CONTACT_INBOX_ENCRYPTION_KEY: "synthetic-key", CONTACT_EMAIL_TO: "test@example.invalid",
    CONTACT_PREVIEW_RESEND_API_KEY: "synthetic-mail", CONTACT_PREVIEW_EMAIL_FROM: "test@example.invalid",
  };
  assert.equal(contactEnvironmentAllowed(isolated), true);
  for (const key of Object.keys(isolated).filter(key => key !== "VERCEL_ENV")) {
    assert.equal(contactEnvironmentAllowed({ ...isolated, [key]: "" }), false, key);
  }
});

test("production and local behavior preserved; unknown hosted environment fails closed", () => {
  assert.equal(contactEnvironmentAllowed({ VERCEL: "1", VERCEL_ENV: "production" }), true);
  assert.equal(contactEnvironmentAllowed({}), true);
  assert.equal(contactEnvironmentAllowed({ VERCEL_ENV: "development" }), true);
  assert.equal(contactEnvironmentAllowed({ VERCEL: "1" }), false);
  assert.equal(contactEnvironmentAllowed({ VERCEL: "1", VERCEL_ENV: "staging" }), false);
});

test("all Preview contact handlers reject before parsing, storage, SQL or mail", async () => {
  const previous = { ...process.env };
  const originalFetch = globalThis.fetch;
  let networkCalls = 0;
  globalThis.fetch = async () => { networkCalls++; throw new Error("network forbidden"); };
  try {
    process.env.VERCEL_ENV = "preview";
    delete process.env.CONTACT_PREVIEW_ISOLATION_CONFIRMED;
    process.env.RESEND_API_KEY = "synthetic-shared-key";
    process.env.CONTACT_DATABASE_URL = "invalid-must-not-be-used";
    process.env.CONTACT_INBOX_BLOB_TOKEN = "invalid-must-not-be-used";
    for (const [handler, method] of [[intake, "POST"], [drain, "POST"], [health, "GET"], [status, "POST"]] as const) {
      const response = await handler(new Request("https://ju-tan.com/api/contact", {
        method, headers: { "x-forwarded-host": "ju-tan.com" },
      }));
      assert.equal(response.status, 503);
      assert.match(response.headers.get("cache-control")!, /no-store/);
    }
    assert.equal(networkCalls, 0);
    assert.equal((globalThis as { __juTanContactPool?: unknown }).__juTanContactPool, undefined);
  } finally {
    for (const key of Object.keys(process.env)) if (!(key in previous)) delete process.env[key];
    Object.assign(process.env, previous);
    globalThis.fetch = originalFetch;
  }
});

test("projection readiness reads zero rows and rejects missing table/view/SELECT", async () => {
  const queries: string[] = [];
  await assertContactProjectionReadable({ query: async sql => { queries.push(sql); } });
  assert.equal(queries.length, 2);
  assert.ok(queries.every(sql => /^SELECT .+ FROM public\.contact_inbox_(confirmed|daily) WHERE false$/.test(sql)));
  for (const failAt of [1, 2]) {
    let calls = 0;
    await assert.rejects(assertContactProjectionReadable({ query: async () => {
      if (++calls === failAt) throw new Error("synthetic-unavailable");
    } }), /synthetic-unavailable/);
    assert.equal(calls, failAt);
  }
});

test("health fails closed on Neon outage; drain fails closed on missing inbox without probing Neon", async () => {
  const previous = { ...process.env };
  const shared = globalThis as typeof globalThis & { __juTanContactPool?: unknown };
  const previousPool = shared.__juTanContactPool;
  let calls = 0;
  shared.__juTanContactPool = { query: async () => { calls++; throw new Error("synthetic-private-database-error"); } } as never;
  try {
    process.env.VERCEL_ENV = "production";
    process.env.CONTACT_DURABLE_INBOX = "1";
    process.env.CONTACT_WORKER_SECRET = "w".repeat(40);
    process.env.CONTACT_MONITOR_SECRET = "m".repeat(40);
    delete process.env.CONTACT_INBOX_BLOB_TOKEN;
    for (const [handler, method, secret] of [[drain, "POST", "w"], [health, "GET", "m"]] as const) {
      const response = await handler(new Request("https://example.invalid", { method, headers: { Authorization: `Bearer ${secret.repeat(40)}` } }));
      assert.equal(response.status, 503);
      assert.match(response.headers.get("cache-control")!, /no-store/);
      assert.doesNotMatch(await response.text(), /synthetic-private/);
    }
    assert.equal(calls, 1);
  } finally {
    for (const key of Object.keys(process.env)) if (!(key in previous)) delete process.env[key];
    Object.assign(process.env, previous);
    if (previousPool === undefined) delete shared.__juTanContactPool;
    else shared.__juTanContactPool = previousPool as never;
  }
});

