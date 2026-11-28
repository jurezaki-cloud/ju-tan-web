// Run only with owner-provided exports in a private directory, never repository/CI.
import { readFile } from "node:fs/promises";
export function compareContactSecrets(production, test) {
  const keys = ["CONTACT_WORKER_SECRET", "CONTACT_MONITOR_SECRET", "CONTACT_INBOX_ENCRYPTION_KEY", "CONTACT_INBOX_BLOB_TOKEN", "RESEND_API_KEY"];
  const checks = Object.fromEntries(keys.map(key => [key, { presentInBoth: typeof production[key] === "string" && production[key].length > 0 && typeof test[key] === "string" && test[key].length > 0, distinct: !!production[key] && !!test[key] && production[key] !== test[key] }]));
  let distinctDatabaseTarget = false;
  try {
    const a = new URL(production.CONTACT_DATABASE_URL), b = new URL(test.CONTACT_DATABASE_URL);
    distinctDatabaseTarget = a.hostname.replace("-pooler.", ".") !== b.hostname.replace("-pooler.", ".") || a.pathname !== b.pathname;
  } catch { /* Missing or malformed config is not proof. */ }
  return { checks, distinctDatabaseTarget, passed: distinctDatabaseTarget && Object.values(checks).every(c => c.presentInBoth && c.distinct) };
}
if (process.argv[1] && import.meta.url === (await import("node:url")).pathToFileURL(process.argv[1]).href) {
  try {
    const [prodPath, testPath] = process.argv.slice(2);
    if (!prodPath || !testPath || prodPath === testPath) throw new Error("two-private-exports-required");
    const result = compareContactSecrets(JSON.parse(await readFile(prodPath, "utf8")), JSON.parse(await readFile(testPath, "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.passed) process.exitCode = 1;
  } catch { console.error("Isolation check unavailable; no secret values logged."); process.exitCode = 1; }
}
