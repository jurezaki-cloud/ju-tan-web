import { contactFailure, logUnhealthyRun } from "@/lib/contact-diagnostics";
import { NextResponse } from "next/server";
import { privateInbox, inboxConfigHash } from "@/lib/contact-inbox-blob";
import { deliverInboxIntent } from "@/lib/contact-inbox-delivery";
import { runContactWorker } from "@/lib/contact-operations";
import { authorizeContactWorker } from "@/lib/contact-worker-auth";
import { contactPool } from "@/lib/contact-db";
import { projectConfirmed } from "@/lib/contact-projection";
import { contactEnvironmentAllowed } from "@/lib/contact-environment";
import { assertContactProjectionReadable } from "@/lib/contact-projection-health";
export const runtime = "nodejs";
export async function POST(req: Request) {
  if (!contactEnvironmentAllowed()) return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  if (!authorizeContactWorker(req, process.env.CONTACT_WORKER_SECRET)) return new Response(null, { status: 401 });
  if (process.env.CONTACT_DURABLE_INBOX !== "1") return new Response(null, { status: 503 });
  let stage: "inbox_setup" | "worker" = "inbox_setup";
  try {
    const store = privateInbox();
    const config = inboxConfigHash();
    stage = "worker";
    const summary = await runContactWorker(store, config, deliverInboxIntent, Date.now,
      (intent, receipt) => projectConfirmed(contactPool(), intent, receipt),
      async () => {
        try { await assertContactProjectionReadable(contactPool()); }
        catch (error) { contactFailure("database_probe"); throw error; }
      });
    if (!summary.healthy) logUnhealthyRun(summary);
    return NextResponse.json(summary, { status: summary.healthy ? 200 : 503, headers: { "Cache-Control": "no-store" } });
  } catch {
    contactFailure(stage);
    return NextResponse.json({ unavailable: true }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
