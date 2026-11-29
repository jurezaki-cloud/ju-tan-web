// Explicitly invoked in a protected Preview build; never export credentials.
import { pathToFileURL } from 'node:url';

export function validatePreviewTargets(env) {
  const check = {};
  check.environment = env.VERCEL_ENV === 'preview' && env.VERCEL_PROJECT_ID === 'prj_tcWXcm9JnJSdMuNLe14spPH9JlqA';
  let url;
  try { url = new URL(env.CONTACT_DATABASE_URL); } catch { /* fail closed */ }
  check.databaseTarget = !!url && ['postgres:', 'postgresql:'].includes(url.protocol) &&
    ['ep-dawn-smoke-bgr5k8o8.c-9.eu-central-1.aws.neon.tech', 'ep-dawn-smoke-bgr5k8o8-pooler.c-9.eu-central-1.aws.neon.tech'].includes(url.hostname) && url.pathname === '/neondb';
  check.databaseRole = !!url && decodeURIComponent(url.username) === 'contact_app';
  check.databaseTls = !!url && (!url.searchParams.has('sslmode') || url.searchParams.get('sslmode') === 'verify-full') &&
    !['sslcert', 'sslkey', 'sslrootcert', 'uselibpqcompat'].some(k => url.searchParams.has(k));
  check.blobTarget = /^vercel_blob_rw_cTKLZRnXhJF4c2P0_[A-Za-z0-9]+$/.test(env.CONTACT_INBOX_BLOB_TOKEN || '');
  check.encryptionKey = /^[a-f0-9]{64}$/i.test(env.CONTACT_INBOX_ENCRYPTION_KEY || '');
  check.recipient = env.CONTACT_EMAIL_TO?.trim().toLowerCase() === 'jurezaki@gmail.com';
  check.sender = env.CONTACT_PREVIEW_EMAIL_FROM?.trim() === 'JU-TAN Preview <preview@ju-tan.com>';
  check.mailKey = /^re_\S+$/.test(env.CONTACT_PREVIEW_RESEND_API_KEY || '') && env.CONTACT_PREVIEW_RESEND_API_KEY?.trim() !== env.RESEND_API_KEY?.trim();
  return { checks: check, passed: Object.values(check).every(Boolean) };
}

export async function previewPreflight(env = process.env) {
  const result = validatePreviewTargets(env);
  if (!result.passed) return result; // No network access until all identities match.
  const { Client } = await import('pg');
  const { list } = await import('@vercel/blob');
  const url = new URL(env.CONTACT_DATABASE_URL);
  url.searchParams.delete('sslmode');
  const db = new Client({ connectionString: url.toString(), ssl: { rejectUnauthorized: true }, connectionTimeoutMillis: 5000, statement_timeout: 5000 });
  try {
    await db.connect();
    await db.query('BEGIN READ ONLY');
    const { rows } = await db.query("SELECT current_user = 'contact_app' AS role_ok, current_database() = 'neondb' AS database_ok, has_table_privilege(current_user,'public.contact_inbox_confirmed','SELECT') AS select_ok, has_table_privilege(current_user,'public.contact_inbox_confirmed','INSERT') AS insert_ok, has_table_privilege(current_user,'public.contact_inbox_daily','SELECT') AS view_ok");
    result.checks.databaseConnected = Object.values(rows[0]).every(v => v === true);
    await db.query('ROLLBACK');
    // Empty diagnostic namespace: validates token without reading personal objects.
    await list({ token: env.CONTACT_INBOX_BLOB_TOKEN, prefix: 'pr96-readonly-preflight-no-personal-data/', limit: 1 });
    result.checks.blobConnected = true;
  } catch { result.checks.connections = false; }
  finally { await db.end().catch(() => {}); }
  result.passed = Object.values(result.checks).every(Boolean);
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  previewPreflight().then(result => {
    console.log('PR96_PREVIEW_PREFLIGHT ' + JSON.stringify(result));
    if (!result.passed) process.exitCode = 1;
  }).catch(() => { console.error('PR96_PREVIEW_PREFLIGHT unavailable'); process.exitCode = 1; });
}

