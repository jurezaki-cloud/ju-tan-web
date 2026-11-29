import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { get, put } from "@vercel/blob";
import { planDigest } from "./contact-retention";
import type { RetentionReport } from "./contact-retention-report";

// One encrypted review snapshot, separate from intents/receipts and never an apply queue.
const reportPath = "contact-retention-reports-v1/latest.json";
export function retentionReportBlob(env: Record<string, string | undefined> = process.env, sdk = { get, put }) {
  const token = env.CONTACT_INBOX_BLOB_TOKEN, encoded = env.CONTACT_INBOX_ENCRYPTION_KEY;
  if (!token || token === env.BLOB_READ_WRITE_TOKEN || !encoded || !/^[a-f0-9]{64}$/i.test(encoded)) throw new Error("report-unconfigured");
  const key = Buffer.from(encoded, "hex");
  const read = async (): Promise<RetentionReport | null> => {
    const result = await sdk.get(reportPath, { token, access: "private", useCache: false });
    if (!result) return null;
    if (result.statusCode !== 200 || !result.stream) throw new Error("report-read-failed");
    const envelope = JSON.parse(await new Response(result.stream).text());
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(envelope.iv, "base64"));
    decipher.setAAD(Buffer.from(reportPath));
    decipher.setAuthTag(Buffer.from(envelope.tag, "base64"));
    const report = JSON.parse(Buffer.concat([decipher.update(Buffer.from(envelope.data, "base64")), decipher.final()]).toString("utf8")) as RetentionReport;
    if (report.version !== 1 || report.dryRun !== true || report.approvalRequired !== true || report.digest !== planDigest(report.plan)) throw new Error("invalid-report");
    return report;
  };
  return {
    read,
    async write(report: RetentionReport) {
      const iv = randomBytes(12), cipher = createCipheriv("aes-256-gcm", key, iv);
      cipher.setAAD(Buffer.from(reportPath));
      const data = Buffer.concat([cipher.update(JSON.stringify(report), "utf8"), cipher.final()]);
      const envelope = JSON.stringify({ iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), data: data.toString("base64") });
      await sdk.put(reportPath, envelope, { token, access: "private", addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60, contentType: "application/json" });
      // Concurrent runs may replace this review snapshot. Never turn it into write authorization.
      const saved = await read();
      if (!saved || saved.digest !== report.digest) throw new Error("report-verification-failed");
    },
  };
}
