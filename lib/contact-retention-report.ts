import { planRetention, planDigest, type RetentionPlan, type RetentionReader } from "./contact-retention";
import { authorizeContactWorker } from "./contact-worker-auth";

export type RetentionReport = {
  version: 1; dryRun: true; approvalRequired: true;
  plan: RetentionPlan; digest: string; batchLimitReached: boolean;
  scanned: number; missingClosure: number; held: number;
};
export async function createRetentionReport(reader: RetentionReader, target: string, now = Date.now()): Promise<RetentionReport> {
  let scanned = 0, missingClosure = 0, held = 0;
  const plan = await planRetention({ ...reader, async read(path) {
    const row = await reader.read(path);
    scanned++;
    if (row?.value.kind === "intent") {
      if (!row.value.retentionState?.closedAt) missingClosure++;
      if (row.value.retentionState && row.value.retentionState.hold !== "none") held++;
    }
    return row;
  } }, target, now);
  return { version: 1, dryRun: true, approvalRequired: true, plan,
    digest: planDigest(plan), batchLimitReached: plan.candidates.length === 100, scanned, missingClosure, held };
}

type Env = Record<string, string | undefined>;
/** No apply/closure/SQL mutation capability is given to the scheduled handler. */
export async function retentionReportCron(request: Request, run: () => Promise<RetentionReport>, env: Env = process.env) {
  const response = (status: number, body: unknown) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!authorizeContactWorker(request, env.CRON_SECRET)) return response(401, { error: "unauthorized" });
  if (env.VERCEL_ENV !== "production" || env.CONTACT_DURABLE_INBOX !== "1") return response(503, { error: "retention-unavailable" });
  try {
    const report = await run();
    const summary = { dryRun: true, approvalRequired: true, checkedAt: report.plan.createdAt,
      candidates: report.plan.candidates.length, batchLimitReached: report.batchLimitReached,
      scanned: report.scanned, missingClosure: report.missingClosure, held: report.held };
    // Counts only: neither candidate paths nor credential-bound target/digest are logged.
    console.info("Contact retention dry run", JSON.stringify(summary));
    return response(200, summary);
  } catch {
    return response(503, { error: "retention-report-failed" });
  }
}
