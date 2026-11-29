import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePreviewTargets, previewPreflight } from '../scripts/contact-preview-preflight.mjs';
const fixture = () => ({
  VERCEL_ENV: 'preview', VERCEL_PROJECT_ID: 'prj_tcWXcm9JnJSdMuNLe14spPH9JlqA',
  CONTACT_DATABASE_URL: 'postgresql://contact_app:synthetic@ep-dawn-smoke-bgr5k8o8.c-9.eu-central-1.aws.neon.tech/neondb?sslmode=verify-full',
  CONTACT_INBOX_BLOB_TOKEN: 'vercel_blob_rw_cTKLZRnXhJF4c2P0_synthetic', CONTACT_INBOX_ENCRYPTION_KEY: 'a'.repeat(64),
  CONTACT_EMAIL_TO: 'jurezaki@gmail.com', CONTACT_PREVIEW_EMAIL_FROM: 'JU-TAN Preview <preview@ju-tan.com>',
  CONTACT_PREVIEW_RESEND_API_KEY: 're_syntheticPreview', RESEND_API_KEY: 're_syntheticLegacy'
});
test('only the exact protected test project and provider identities pass', () => {
  assert.equal(validatePreviewTargets(fixture()).passed, true);
  for (const [key, value] of Object.entries({ VERCEL_ENV: 'production', VERCEL_PROJECT_ID: 'other', CONTACT_DATABASE_URL: 'postgres://contact_app:secret@production.neon.tech/neondb', CONTACT_INBOX_BLOB_TOKEN: 'vercel_blob_rw_other_synthetic', CONTACT_EMAIL_TO: 'other@example.invalid', CONTACT_PREVIEW_RESEND_API_KEY: 're_syntheticLegacy' })) {
    assert.equal(validatePreviewTargets({ ...fixture(), [key]: value }).passed, false, key);
  }
});
test('invalid targets stop before network and expose only booleans', async () => {
  const env = { ...fixture(), VERCEL_ENV: 'production' };
  const result = await previewPreflight(env);
  assert.equal(result.passed, false);
  assert.ok(Object.values(result.checks).every(v => typeof v === 'boolean'));
  assert.ok(!JSON.stringify(result).includes('synthetic'));
});

