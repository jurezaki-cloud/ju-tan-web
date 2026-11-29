import { test } from "node:test";
import assert from "node:assert/strict";
import { compareContactSecrets } from "../scripts/contact-secret-isolation.mjs";
test("secret comparison reports only booleans and catches shared credentials or pooled aliases", () => {
  const a = Object.fromEntries(["CONTACT_WORKER_SECRET", "CONTACT_MONITOR_SECRET", "CONTACT_INBOX_ENCRYPTION_KEY", "CONTACT_INBOX_BLOB_TOKEN", "RESEND_API_KEY"].map(k => [k, "synthetic-a-" + k]));
  a.CONTACT_DATABASE_URL = "postgres://a:fake@first.neon.tech/contact";
  const b = Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v.replace("synthetic-a-", "synthetic-b-")]));
  b.CONTACT_DATABASE_URL = "postgres://b:fake@second.neon.tech/contact";
  b.CONTACT_PREVIEW_RESEND_API_KEY = b.RESEND_API_KEY;
  assert.equal(compareContactSecrets(a, b).passed, true);
  b.CONTACT_PREVIEW_RESEND_API_KEY = ` ${a.RESEND_API_KEY} `;
  assert.equal(compareContactSecrets(a, b).passed, false);
  assert.equal(JSON.stringify(compareContactSecrets(a, b)).includes("synthetic"), false);
  b.CONTACT_DATABASE_URL = "postgres://b:fake@first-pooler.neon.tech/contact";
  assert.equal(compareContactSecrets(a, b).distinctDatabaseTarget, false);
  assert.equal(compareContactSecrets({}, {}).passed, false);
});

test("ignored generic Preview Resend key cannot produce a false isolation PASS", () => {
  const result = compareContactSecrets({ RESEND_API_KEY: "synthetic-production" }, { RESEND_API_KEY: "synthetic-other" });
  assert.equal(result.checks.RESEND_API_KEY.presentInBoth, false);
  assert.equal(result.checks.RESEND_API_KEY.distinct, false);
});
