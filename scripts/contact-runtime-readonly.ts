import { readFile } from "node:fs/promises";
import { contactPool } from "../lib/contact-db";

async function main() {
  const raw = process.env.CONTACT_DATABASE_URL;
  if (!raw || !process.env.CONTACT_EXPECTED_DB_HOST || !process.env.CONTACT_EXPECTED_DB_NAME) throw new Error("explicit-target-required");
  const url = new URL(raw);
  if (url.hostname !== process.env.CONTACT_EXPECTED_DB_HOST || decodeURIComponent(url.pathname.slice(1)) !== process.env.CONTACT_EXPECTED_DB_NAME || !url.hostname.endsWith(".neon.tech")) throw new Error("target-mismatch");
  const pool = contactPool();
  try {
    const sql = await readFile(new URL("./sql/contact-production-readonly-check.sql", import.meta.url), "utf8");
    const results = await pool.query(sql);
    console.log(JSON.stringify({ checkedAt: new Date().toISOString(), readOnly: true, results: (Array.isArray(results) ? results : [results]).filter(r => r.command === "SELECT").map(r => r.rows) }, null, 2));
  } finally { await pool.end(); }
}
main().catch(() => { console.error("Read-only check stopped: verify target, credentials, TLS and schema privately. No runtime readiness claim."); process.exitCode = 1; });
