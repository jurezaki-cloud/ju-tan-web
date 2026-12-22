// Never forward exceptions, mail payloads, identifiers or heartbeat URLs.
type Stage = "configuration" | "database_probe" | "inbox_setup" | "worker"
  | "drain_status" | "drain_response" | "heartbeat_status" | "heartbeat_request"
  | "intake_queued" | "delivery" | "receipt_write";

export function contactFailure(stage: Stage, status?: number) {
  console.error("contact.failure", { stage, status });
}

export function logUnhealthyRun(run: {
  pending: number; reconciliation: number; projectionPending: number;
  queueStale: boolean; counterLag: number; oldestPendingMs: number;
  delivered: number; deliveryHealthy: boolean; projectionAvailable: boolean;
}) {
  const { pending, reconciliation, projectionPending, queueStale, counterLag, oldestPendingMs, delivered, deliveryHealthy, projectionAvailable } = run;
  console.error("contact.unhealthy", {
    pending, reconciliation, projectionPending, queueStale, counterLag, oldestPendingMs, delivered, deliveryHealthy, projectionAvailable,
  });
}
