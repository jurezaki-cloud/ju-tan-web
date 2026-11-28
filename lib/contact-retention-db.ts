import "server-only";
import { Pool } from "pg";
import { projectionService } from "./contact-projection";

export function maintenanceConfig(env: Record<string, string | undefined> = process.env) {
  if (!env.CONTACT_DATABASE_URL || !env.CONTACT_RETENTION_DATABASE_URL) throw new Error("maintenance-unconfigured");
  const runtime = new URL(env.CONTACT_DATABASE_URL), admin = new URL(env.CONTACT_RETENTION_DATABASE_URL);
  if (!["postgres:", "postgresql:"].includes(admin.protocol) || admin.hostname !== runtime.hostname || admin.port !== runtime.port || admin.pathname !== runtime.pathname || admin.username === runtime.username) throw new Error("maintenance-target-mismatch");
  if (!admin.hostname.endsWith(".neon.tech")) throw new Error("neon-required");
  if (admin.searchParams.get("sslmode") && admin.searchParams.get("sslmode") !== "verify-full") throw new Error("verified-tls-required");
  if (["sslcert", "sslkey", "sslrootcert", "uselibpqcompat"].some(k => admin.searchParams.has(k))) throw new Error("tls-review-required");
  admin.searchParams.delete("sslmode");
  return { connectionString: admin.toString(), ssl: { rejectUnauthorized: true }, max: 1, connectionTimeoutMillis: 3000, statement_timeout: 4000, query_timeout: 5000 };
}
export async function sanitizeRetentionProjection(id: string, service: string, env: Record<string, string | undefined> = process.env) {
  if (!/^[a-f0-9]{64}$/.test(id) || projectionService(service) !== service) throw new Error("invalid-projection-redaction");
  const pool = new Pool(maintenanceConfig(env));
  pool.on("error", () => {}); // Never print connection errors containing credentials.
  try {
    await pool.query("UPDATE public.contact_inbox_confirmed SET service=$2 WHERE intent_id=$1 AND service IS DISTINCT FROM $2", [id, service]);
    const result = await pool.query("SELECT count(*)::int AS unsafe FROM public.contact_inbox_confirmed WHERE intent_id=$1 AND service IS DISTINCT FROM $2", [id, service]);
    if (result.rows[0]?.unsafe !== 0) throw new Error("projection-redaction-unverified");
  } finally { await pool.end(); }
}
