import { readFile, writeFile } from "node:fs/promises";
import { retentionBlob } from "../lib/contact-retention-blob";
import { retentionReportBlob } from "../lib/contact-retention-report-blob";
import { sanitizeRetentionProjection } from "../lib/contact-retention-db";
import { applyRetention, planRetention, planDigest, setRetentionState, type RetentionPlan, type RetentionState } from "../lib/contact-retention";

async function main() {
  const [command = "plan", file, confirm, max] = process.argv.slice(2);
  if (!["report", "plan", "inspect", "locate", "state", "review-state", "apply"].includes(command)) throw new Error("invalid-command");
  if (command === "report") {
    if (!file) throw new Error("report-output-file-required");
    const report = await retentionReportBlob().read();
    if (!report) throw new Error("report-not-found");
    await writeFile(file, JSON.stringify(report, null, 2) + "\n", { flag: "wx", mode: 0o600 });
    console.log(JSON.stringify({ dryRun: true, checkedAt: report.plan.createdAt, candidates: report.plan.candidates.length, approvalRequired: true }));
    return;
  }
  const { store, target } = retentionBlob(process.env, undefined, (id, service) => sanitizeRetentionProjection(id, service));
  if (command === "locate") {
    const lookup = JSON.parse(await readFile(file, "utf8")) as { receipt: string };
    if (typeof lookup.receipt !== "string" || !lookup.receipt.trim()) throw new Error("receipt-required");
    const matches: string[] = [];
    for (const path of await store.paths()) {
      const id = /^intents\/([a-f0-9]{64})\.json$/.exec(path)?.[1];
      if (!id) throw new Error("invalid-path");
      if ((await store.receipt(id))?.receipt === lookup.receipt) matches.push(path);
    }
    if (matches.length !== 1) throw new Error("receipt-not-unique");
    console.log(JSON.stringify({ target, path: matches[0] }));
  } else if (command === "inspect") {
    const row = await store.read(file);
    if (!row) throw new Error("not-found");
    console.log(JSON.stringify({ target, path: file, etag: row.etag, kind: row.value.kind, state: row.value.retentionState ?? null }));
  } else if (command === "plan") {
    if (!file) throw new Error("plan-output-file-required");
    const plan = await planRetention(store, target);
    await writeFile(file, JSON.stringify(plan, null, 2) + "\n", { flag: "wx", mode: 0o600 });
    console.log(JSON.stringify({ dryRun: true, target, candidates: plan.candidates.length, digest: planDigest(plan) }));
  } else if (command === "state" || command === "review-state") {
    const request = JSON.parse(await readFile(file, "utf8")) as { target: string; path: string; etag: string; state: Omit<RetentionState, "updatedAt"> };
    if (request.target !== target) throw new Error("state-target-mismatch");
    if (command === "review-state") {
      console.log(JSON.stringify({ dryRun: true, digest: planDigest(request), target }));
      return;
    }
    if (confirm !== planDigest(request)) throw new Error("state-confirmation-mismatch");
    await setRetentionState(store, request.path, request.etag, request.state);
    console.log(JSON.stringify({ updated: true, path: request.path }));
  } else {
    const plan = JSON.parse(await readFile(file, "utf8")) as RetentionPlan;
    console.log(JSON.stringify(await applyRetention(store, plan, { target, confirm, max: Number(max) })));
  }
}
main().catch(() => {
  // SDK/database errors may contain credentials or payloads; never dump them.
  console.error("Retention operation stopped. Inspect current state and create a fresh reviewed plan; no blind retry.");
  process.exitCode = 1;
});
