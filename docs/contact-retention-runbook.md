# Contact retention — PR96

Prepared 29 November 2026. Implementation is executable but **not activated in production**. No production deletion is authorized by this document. Owner approval of release and of the first production redaction batch is outstanding.

## Policy and responsibility

Source: `lib/data/privacy.ts`, retention section: at most 12 months **after communication ends**, except contract, legal obligation or claims. Submission, provider delivery and inactivity are not closure. The responsible owner must identify the final communication in the mailbox/CRM, record its actual timestamp and use a pseudonymous operator code (e.g. `owner-1`). A hold requires a documented reason in the restricted business record and periodic owner review; do not put free-text customer details in command files. No automatic closure/backfill is performed. Old records without closure are excluded and require owner triage, not an invented date.

Twelve calendar months are calculated in UTC, with leap day clamped to February 28. Future dates, closure before acceptance/provider confirmation, missing receipts, stale versions and previously erased records are rejected. Reopening sets `closedAt` to `null`; closing again records the new final-communication timestamp. `hold` is `none`, `contract`, `legal` or `claim`.

The owner must also handle the corresponding messages in sent/inbox/trash, Resend content, exports and backups under the same policy. This program does not access or delete mail, Office, provider backups or other projects. Those copies and the operational review cadence remain owner gates. Do not claim complete GDPR compliance from a Blob-only test.

## Storage and compatibility

The administrative CLI is not an HTTP endpoint or cron. No additional publicly reachable key is introduced. Existing private Blob token and AES-256-GCM key are used locally in a trusted operator session. No generic Blob or Office database fallback exists.

Closure state is written inside the encrypted intent with operator and update time, using the Blob ETag as an atomic `ifMatch` condition; each write is read back. Apply first sanitizes the specific Neon projection's service category (legacy input allowed free text), then replaces the intent with an encrypted `kind: cancelled` tombstone **at the same path**. There is no delete/recreate gap. Only the opaque retry key, provider receipt, received timestamp, fixed service category and erasure timestamp survive. Name, email, phone, company, message, consent timestamp, original body, routing hash and closure metadata are removed.

These retained identifiers are **pseudonymous anti-replay/aggregate records, not a claim of irreversible anonymization**. Receipts, attempts and daily membership objects remain to prevent resend and preserve counts. Access stays private. The owner must justify their residual retention and account for provider-side linkability. Do not delete tombstones or restore pre-erasure PII backups over them.

New workers rebuild daily/Neon projections from the tombstone without mail delivery. The actual rollback source at `4ff42b6432954624c01cb707f8c0f4eec0784fe0` skips the cancelled entry and rejects duplicate acceptance, tested even after receipt loss. **That old worker cannot rebuild erased entries into an empty restored Neon database.** Preserve existing projections when rolling back; database recovery requires the new compatible worker/forward fix. No schema migration is required by runtime code.

## Operator prerequisites

Use Node 24 and dependencies from the lockfile. Run from the repository root. In the examples, replace uppercase placeholders with reviewed non-secret outputs. Keep command files in a private directory outside the repository. Load credentials through a secure local environment, never command arguments, chat, screenshots, CI secrets exports or a committed file.

- `CONTACT_INBOX_BLOB_TOKEN`, `CONTACT_INBOX_ENCRYPTION_KEY`: exact dedicated contact store credentials. First verify store `store_NiayOC55fmQ3JbJH` for production, or the distinct test store for testing.
- `CONTACT_DATABASE_URL`: runtime target, independently verified as `ju-tan-contact-prod`, Neon project `wandering-meadow-52429930`.
- `CONTACT_RETENTION_DATABASE_URL`: separate maintenance user on the **same exact host, port and database**, verified TLS (`sslmode=verify-full` or omitted). The maintenance URL is needed only by `apply`. It is never deployed to the app.
- Maintenance user needs only CONNECT, public schema USAGE, SELECT on `(intent_id, service)` and UPDATE on `(service)` in `public.contact_inbox_confirmed`. It must not be an owner/admin, inherit an admin role or have CREATE/DELETE/TRUNCATE. Runtime SELECT/INSERT permissions remain unchanged. An authorized database administrator must provision/review this role privately; this PR does not create credentials or grant live access.
- Stop if any target is Office/shared storage, role identity is uncertain or TLS is not verified. No production commands have been executed in this task.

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
5. After an approved future run, verify aggregate health/projection counters. Do not send a synthetic production inquiry. A daily owner review is proposed to keep the maximum retention meaningful, but **no new schedule was created**; responsible person/cadence must be approved before declaring retention operational.

## Other blocked checks, executable without mutation

- `scripts/contact-runtime-readonly.ts`: requires `CONTACT_DATABASE_URL`, `CONTACT_EXPECTED_DB_HOST` and `CONTACT_EXPECTED_DB_NAME`. These expected identifiers must come from the verified dedicated Neon project, not be copied blindly from the URL being tested. Run with `node --conditions=react-server --import tsx`. Uses the same verified-TLS contact pool and `BEGIN READ ONLY` / `ROLLBACK`; outputs schema, effective table privileges, role membership, ownership, TLS and aggregate count only. No INSERT or migration. The owner must compare actual receipt aggregates separately; a zero queue alone is not proof of SQL health.
- `node scripts/contact-secret-isolation.mjs PRIVATE_PRODUCTION_JSON PRIVATE_TEST_JSON`: compares flat owner-provided environment snapshots in memory, printing only booleans. Checks worker, monitor, encryption, Blob and Resend values and distinct database endpoint/database. It does not establish deployed historical values, provider key scope or different Blob store identity solely from different tokens. Verify those separately in provider metadata. Securely dispose of temporary exports through the owner's normal process; never upload them as evidence.

References: [Blob conditional writes](https://vercel.com/docs/vercel-blob/using-blob-sdk), existing privacy policy in repository. No new paid service is needed.
