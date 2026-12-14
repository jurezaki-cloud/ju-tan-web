import { execFileSync } from "node:child_process";

// Use only synthetic fixtures here. Live provider and database credentials must
// stay out of the test processes, including on manual production builds.
const env = { NODE_ENV: "test" };
for (const name of ["PATH", "SystemRoot", "TEMP", "TMP", "TMPDIR"]) {
  if (process.env[name]) env[name] = process.env[name];
}

console.info("Build Node.js", process.version);
execFileSync(
  process.execPath,
  [
    "--require",
    "./tests/server-only.cjs",
    "--import",
    "tsx",
    "--test",
    "tests/contact-environment.test.ts",
    "tests/contact-mail-isolation.test.ts",
    "tests/contact-inbox.test.ts",
    "tests/contact-operations.test.ts",
    "scripts/contact-cron.test.ts",
    "tests/google-analytics.test.ts",
    "tests/google-ads.test.ts",
    "tests/google-ads-consent-p0.test.ts",
    "tests/google-ads-p0.test.ts",
    "tests/google-ads-retry-p0.test.ts",
  ],
  { env, stdio: "inherit" },
);
