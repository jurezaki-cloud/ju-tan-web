# Contact retention — PR96

Updated 29 November 2026 after the owner's explicit approval of PR96 HEAD `0f07530`. The daily dry-run is **active in production** on merge `0853431efc6f312784a068b4b87e881807fc8d7d`. A manual Vercel Run at 10:19 UTC returned 200 and verified encrypted report write/read-back: scanned=1, candidates=0, missingClosure=1. The first scheduled daily run is 30 November at 03:30 UTC and is not yet verified. No production deletion or closure mutation is authorized by this document; each concrete redaction batch still requires approval.

## Approved operating model — 29 November 2026

The owner selected **automatic daily dry-run; owner approves the list**. This replaces the earlier proposal for a manual daily review. The repository now schedules `/api/cron/contact-retention` at **03:30 UTC daily** (04:30 Ljubljana in winter, 05:30 in summer), using the existing CRON_SECRET. The scheduled handler refuses unauthenticated and Preview requests before touching storage. It has no apply/closure/SQL maintenance operation and explicitly removes the administrative write target from its environment.

Each successful run writes one AES-256-GCM encrypted review snapshot at `contact-retention-reports-v1/latest.json` in the existing dedicated private contact Blob store, separately from inquiry and receipt objects. This is the only write made by the dry-run. It does not modify personal inquiry data or send email. Read-back verifies storage; failure returns 503. The response/log contains only time, candidate count, scanned count, missing-closure count, hold count and batch-limit flag. A zero candidate count is **not** evidence that every communication has been closed or that retention obligations are satisfied. A full batch of 100 is explicitly marked as potentially incomplete; the counts describe the scanned portion only. Review the cron's status/logs in Vercel; the existing contact-delivery heartbeat does not monitor this separate daily job.

Retrieve the latest private review list with:

`node --conditions=react-server --import tsx scripts/contact-retention.ts report NEW_PRIVATE_REPORT_JSON`

Check `plan.createdAt` (an old report may remain after a failed run) and the cap flag. The snapshot is **not an approved batch** and is not directly accepted by `apply`. Once the owner is ready to approve a concrete batch, regenerate `plan` and use the existing ten-minute digest/target/ETag approval flow below. No automated erasure is introduced. The owner still records the actual communication-end date when closing a case, approves each production batch and accounts for associated mail/provider/backup copies. Unclosed entries require triage; do not derive closure from delivery or inactivity.

The approved production release activated this schedule. Existing secrets and inquiry data were preserved; the manual dry-run wrote only its encrypted review report. Expected incremental work is about 30 scheduled scans and report writes per month; existing Vercel usage limits apply, with no new subscription.

## Policy and responsibility

Source: `lib/data/privacy.ts`, retention section: at most 12 months **after communication ends**, except contract, legal obligation or claims. Submission, provider delivery and inactivity are not closure. The responsible owner must identify the final communication in the mailbox/CRM, record its actual timestamp and use a pseudonymous operator code (e.g. `owner-1`). A hold requires a documented reason in the restricted business record and periodic owner review; do not put free-text customer details in command files. No automatic closure/backfill is performed. Old records without closure are excluded and require owner triage, not an invented date.

Twelve calendar months are calculated in UTC, with leap day clamped to February 28. Future dates, closure before acceptance/provider confirmation, missing receipts, stale versions and previously erased records are rejected. Reopening sets `closedAt` to `null`; closing again records the new final-communication timestamp. `hold` is `none`, `contract`, `legal` or `claim`.

The owner must also handle the corresponding messages in sent/inbox/trash, Resend content, exports and backups under the same policy. This program does not access or delete mail, Office, provider backups or other projects. Those copies and the operational review cadence remain owner gates. Do not claim complete GDPR compliance from a Blob-only test.

## Storage and compatibility

The mutating administrative CLI is not an HTTP endpoint or cron. The separate daily endpoint can only prepare a review report, authenticated by the existing CRON_SECRET. Existing private Blob token and AES-256-GCM key are used; no generic Blob or Office database fallback exists.

Closure state is written inside the encrypted intent with operator and update time, using the Blob ETag as an atomic `ifMatch` condition; each write is read back. Apply first sanitizes the specific Neon projection's service category (legacy input allowed free text), then replaces the intent with an encrypted `kind: cancelled` tombstone **at the same path**. There is no delete/recreate gap. Only the opaque retry key, provider receipt, received timestamp, fixed service category and erasure timestamp survive. Name, email, phone, company, message, consent timestamp, original body, routing hash and closure metadata are removed.

These retained identifiers are **pseudonymous anti-replay/aggregate records, not a claim of irreversible anonymization**. Receipts, attempts and daily membership objects remain to prevent resend and preserve counts. Access stays private. The owner must justify their residual retention and account for provider-side linkability. Do not delete tombstones or restore pre-erasure PII backups over them.

New workers rebuild daily/Neon projections from the tombstone without mail delivery. The actual rollback source at `ea601805814587580039ebd17d33ed7a713a8dbb` skips the cancelled entry and rejects duplicate acceptance, tested even after receipt loss. **That old worker cannot rebuild erased entries into an empty restored Neon database.** Preserve existing projections when rolling back; database recovery requires the new compatible worker/forward fix. No schema migration is required by runtime code.

## Operator prerequisites

Use Node 24 and dependencies from the lockfile. Run from the repository root. In the examples, replace uppercase placeholders with reviewed non-secret outputs. Keep command files in a private directory outside the repository. Load credentials through a secure local environment, never command arguments, chat, screenshots, CI secrets exports or a committed file.

- `CONTACT_INBOX_BLOB_TOKEN`, `CONTACT_INBOX_ENCRYPTION_KEY`: exact dedicated contact store credentials. First verify store `store_NiayOC55fmQ3JbJH` for production, or the distinct test store for testing.
- `CONTACT_DATABASE_URL`: runtime target, independently verified as `ju-tan-contact-prod`, Neon project `wandering-meadow-52429930`.
- `CONTACT_RETENTION_DATABASE_URL`: separate maintenance user on the **same exact host, port and database**, verified TLS (`sslmode=verify-full` or omitted). The maintenance URL is needed only by `apply`. It is never deployed to the app.
- Maintenance user needs only CONNECT, public schema USAGE, SELECT on `(intent_id, service)` and UPDATE on `(service)` in `public.contact_inbox_confirmed`. It must not be an owner/admin, inherit an admin role or have CREATE/DELETE/TRUNCATE. Runtime SELECT/INSERT permissions remain unchanged. An authorized database administrator must provision/review this role privately; this PR does not create credentials or grant live access.
- Stop if any target is Office/shared storage, role identity is uncertain or TLS is not verified. No production closure or redaction command has been executed in this task.

## Record closure (explicit single-record mutation)

1. Find the provider email ID in the existing private Resend record. Put only `{"receipt":"PROVIDER_ID"}` in a private `lookup.json`. Run:

   `node --conditions=react-server --import tsx scripts/contact-retention.ts locate PRIVATE_LOOKUP_JSON`

   Exactly one matching receipt is required; output is only opaque intent path and target fingerprint. This avoids dumping the personal message to identify it.
2. Inspect that path:

   `node --conditions=react-server --import tsx scripts/contact-retention.ts inspect intents/INTENT_HASH.json`

   Output contains target, path, ETag, kind and existing closure state, never personal body.
3. Create private `closure.json` using the inspected target/ETag:

   ```json
   {
     "target": "TARGET_FINGERPRINT",
     "path": "intents/INTENT_HASH.json",
     "etag": "ETAG_FROM_INSPECT",
     "state": { "closedAt": "2026-11-29T10:00:00.000Z", "hold": "none", "operator": "owner-1" }
   }
   ```

   The sample date is illustrative, never a default. Use the actual final-communication instant in canonical UTC ISO format.
4. Review this file against the business record, then obtain its digest without writing:

   `node --conditions=react-server --import tsx scripts/contact-retention.ts review-state PRIVATE_CLOSURE_JSON`
5. Only for an approved mutation, set local `CONTACT_RETENTION_WRITE_TARGET` to the returned target fingerprint and run:

   `node --conditions=react-server --import tsx scripts/contact-retention.ts state PRIVATE_CLOSURE_JSON REVIEWED_DIGEST`

   Unset `CONTACT_RETENTION_WRITE_TARGET` immediately afterward. For reopen/hold changes, inspect again and repeat with the latest ETag. Concurrent changes fail closed. Never force-overwrite.

## Dry-run and controlled redaction

1. Without `CONTACT_RETENTION_WRITE_TARGET`, run:

   `node --conditions=react-server --import tsx scripts/contact-retention.ts plan NEW_PRIVATE_PLAN_JSON`

   Default action is a read-only plan; it does not close communication, modify SQL, erase Blob or send email. Output file must not already exist. It contains at most 100 candidates, their ETags, due dates and receipt hashes, plus the credential-bound target and creation timestamp. No body or secret value is included. The digest and candidate count are printed.
2. Review each candidate against closure and hold records. Confirm mail/backups handling separately. A plan expires after ten minutes; regenerate if review takes longer. Never edit a manifest to bypass eligibility.
3. Only after explicit production batch approval and verified maintenance privileges, set `CONTACT_RETENTION_WRITE_TARGET` locally to the exact plan target. Run:

   `node --conditions=react-server --import tsx scripts/contact-retention.ts apply PRIVATE_PLAN_JSON REVIEWED_DIGEST MAX_APPROVED_COUNT`

   Count must be 1–100 and at least the candidate count. Target, digest, age, duplicate paths, receipt identity, due date, closure/hold state and ETags are checked. All candidates are revalidated before the first write, and each Blob write uses CAS. The Neon service update is bounded by exact `intent_id`, with parameterized SQL and read-back. Missing maintenance credentials fail before personal Blob removal. Unset the write target afterward.
4. Save the plan/digest, count, timestamp, operator and success/failure outcome in the restricted operational record; no raw message or credentials. The tombstone itself stores the erasure timestamp. If a batch is interrupted, it may be partially complete: inspect and generate a fresh plan. Completed tombstones are excluded; never blindly replay or roll back the PII.
5. After an approved future redaction run, verify aggregate health/projection counters. Do not send a synthetic production inquiry. Use the active daily dry-run plus owner batch approval model above. Closure recording and handling of associated mail/provider/backup copies remain required.

## Other blocked checks, executable without mutation

- `scripts/contact-runtime-readonly.ts`: requires `CONTACT_DATABASE_URL`, `CONTACT_EXPECTED_DB_HOST` and `CONTACT_EXPECTED_DB_NAME`. These expected identifiers must come from the verified dedicated Neon project, not be copied blindly from the URL being tested. Run with `node --conditions=react-server --import tsx`. Uses the same verified-TLS contact pool and `BEGIN READ ONLY` / `ROLLBACK`; outputs schema, effective table privileges, role membership, ownership, TLS and aggregate count only. No INSERT or migration. The owner must compare actual receipt aggregates separately; a zero queue alone is not proof of SQL health.
- `node scripts/contact-secret-isolation.mjs PRIVATE_PRODUCTION_JSON PRIVATE_TEST_JSON`: compares flat owner-provided environment snapshots in memory, printing only booleans. Checks worker, monitor, encryption, Blob and Resend values and distinct database endpoint/database. It does not establish deployed historical values, provider key scope or different Blob store identity solely from different tokens. Verify those separately in provider metadata. Securely dispose of temporary exports through the owner's normal process; never upload them as evidence.

References: [Blob conditional writes](https://vercel.com/docs/vercel-blob/using-blob-sdk), existing privacy policy in repository. No new paid service is needed.


