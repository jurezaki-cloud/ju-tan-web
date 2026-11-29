import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import { getMailConfig, shouldAssertMailOnBoot } from "../lib/mail";
import { inboxConfigHash } from "../lib/contact-inbox-blob";
import { deliverInboxIntent } from "../lib/contact-inbox-delivery";
import type { Intent } from "../lib/contact-inbox-core";

async function isolated(run: () => void | Promise<void>) {
  const previous = { ...process.env }, originalFetch = globalThis.fetch;
  try {
    for (const key of ["VERCEL_ENV", "RESEND_API_KEY", "EMAIL_FROM", "FROM_EMAIL", "CONTACT_PREVIEW_RESEND_API_KEY", "CONTACT_PREVIEW_EMAIL_FROM", "CONTACT_EMAIL_TO"]) delete process.env[key];
    await run();
  } finally {
    for (const key of Object.keys(process.env)) if (!(key in previous)) delete process.env[key];
    Object.assign(process.env, previous);
    globalThis.fetch = originalFetch;
  }
}

test("Preview never falls back to either production sender or production key", () => isolated(() => {
  Object.assign(process.env, { VERCEL_ENV: "preview", RESEND_API_KEY: "re_synthetic_prod", EMAIL_FROM: "prod@example.invalid", FROM_EMAIL: "fallback@example.invalid" });
  assert.equal(shouldAssertMailOnBoot(), false);
  assert.equal(getMailConfig(), null);
  process.env.CONTACT_PREVIEW_RESEND_API_KEY = "re_synthetic_preview";
  assert.equal(getMailConfig(), null);
  process.env.CONTACT_PREVIEW_EMAIL_FROM = "preview@example.invalid";
  assert.deepEqual(getMailConfig(), { apiKey: "re_synthetic_preview", from: "preview@example.invalid" });
  process.env.CONTACT_PREVIEW_RESEND_API_KEY = " re_synthetic_prod ";
  assert.equal(getMailConfig(), null);
}));

test("Production ignores Preview values and preserves legacy sender fallback and fingerprint", () => isolated(() => {
  Object.assign(process.env, { VERCEL_ENV: "production", RESEND_API_KEY: " re_synthetic_prod ", EMAIL_FROM: " Production <prod@example.invalid> ", FROM_EMAIL: "fallback@example.invalid", CONTACT_EMAIL_TO: "recipient@example.invalid", CONTACT_PREVIEW_RESEND_API_KEY: "re_synthetic_preview", CONTACT_PREVIEW_EMAIL_FROM: "preview@example.invalid" });
  assert.deepEqual(getMailConfig(), { apiKey: "re_synthetic_prod", from: "Production <prod@example.invalid>" });
  const oldHash = createHash("sha256").update(JSON.stringify(["contact-v1", process.env.EMAIL_FROM || process.env.FROM_EMAIL, process.env.CONTACT_EMAIL_TO])).digest("hex");
  assert.equal(inboxConfigHash(), oldHash);
  delete process.env.EMAIL_FROM;
  assert.equal(getMailConfig()?.from, "fallback@example.invalid");
  delete process.env.RESEND_API_KEY;
  assert.equal(getMailConfig(), null);
}));

test("Preview fingerprint follows its sender and is unaffected by shared production sender", () => isolated(() => {
  Object.assign(process.env, { VERCEL_ENV: "preview", EMAIL_FROM: "prod@example.invalid", CONTACT_PREVIEW_EMAIL_FROM: "preview@example.invalid", CONTACT_EMAIL_TO: "recipient@example.invalid" });
  const first = inboxConfigHash();
  process.env.EMAIL_FROM = "another-prod@example.invalid";
  assert.equal(inboxConfigHash(), first);
  process.env.CONTACT_PREVIEW_EMAIL_FROM = "another-preview@example.invalid";
  assert.notEqual(inboxConfigHash(), first);
}));

const intent: Intent = { kind: "intent", key: "synthetic-resend-isolation", receivedAt: "2026-11-29T00:00:00Z", configHash: "synthetic", body: JSON.stringify({ name: "Synthetic", email: "person@example.invalid", service: "Drugo", message: "Synthetic isolated transport test", consent: true, consentAt: "2026-11-29T00:00:00Z" }) };

test("real delivery adapter uses only Preview key and sender; no live email", () => isolated(async () => {
  Object.assign(process.env, { VERCEL_ENV: "preview", RESEND_API_KEY: "re_synthetic_prod", EMAIL_FROM: "prod@example.invalid", CONTACT_PREVIEW_RESEND_API_KEY: "re_synthetic_preview", CONTACT_PREVIEW_EMAIL_FROM: "preview@example.invalid", CONTACT_EMAIL_TO: "recipient@example.invalid" });
  let calls = 0;
  globalThis.fetch = async (url, init) => {
    calls++;
    assert.equal(String(url), "https://api.resend.com/emails");
    assert.equal(new Headers(init?.headers).get("authorization"), "Bearer re_synthetic_preview");
    const body = JSON.parse(String(init?.body));
    assert.equal(body.from, "preview@example.invalid");
    assert.deepEqual(body.to, ["recipient@example.invalid"]);
    assert.match(new Headers(init?.headers).get("idempotency-key")!, /^inbox-[a-f0-9]{64}$/);
    return Response.json({ id: "synthetic-receipt" });
  };
  assert.equal(await deliverInboxIntent(intent), "synthetic-receipt");
  assert.equal(calls, 1);
  delete process.env.CONTACT_PREVIEW_RESEND_API_KEY;
  await assert.rejects(deliverInboxIntent(intent), /inbox-mail-unconfigured/);
  assert.equal(calls, 1);
}));
