import { retentionBlob } from "@/lib/contact-retention-blob";
import { retentionReportBlob } from "@/lib/contact-retention-report-blob";
import { createRetentionReport, retentionReportCron } from "@/lib/contact-retention-report";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 240;

export async function GET(request: Request) {
  return retentionReportCron(request, async () => {
    // Even a mistakenly configured administrative write target cannot enable mutations here.
    const env = { ...process.env, CONTACT_RETENTION_WRITE_TARGET: undefined };
    const { store, target } = retentionBlob(env);
    const report = await createRetentionReport({ read: store.read, receipt: store.receipt, paths: store.paths }, target);
    await retentionReportBlob(env).write(report);
    return report;
  });
}
