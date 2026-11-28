type ReadableDatabase = { query(sql: string): Promise<unknown> };

/** Verify connectivity, SELECT and expected projection columns even for an empty
 * inbox. Reads no inquiry rows. Full role/target audit remains an operator gate. */
export async function assertContactProjectionReadable(db: ReadableDatabase) {
  await db.query("SELECT intent_id, receipt_id, accepted_day, service FROM public.contact_inbox_confirmed WHERE false");
  await db.query("SELECT day, service, confirmed FROM public.contact_inbox_daily WHERE false");
}
