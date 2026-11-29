# P0 — GA4 in Healthchecks potrjena; dnevni dry-run pripravljen

29. 11. 2026: GA4 Enhanced measurement je že Off; Healthchecks dejansko period/grace 300/300 s, Hobbyist 0 USD, email Ready, worker Up. Read-only Neon contact_app potrdi eno projekcijo brez podvojitev ter berljiv daily pogled; celoten pregled pravic je bil zavrnjen in lastnik izrecno prepoveduje ponovni poskus.

Po izbiri lastnika je implementiran avtomatski dnevni dry-run z zasebnim šifriranim seznamom in ročno odobritvijo batcha. [CI 46246228984](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46246228984) na `0d21ddec` SUCCESS, vključno z novim dry-runom, typecheck in lint; v produkciji ni aktiviran. **VERCEL NO-GO / GLOBAL PRODUCTION NO-GO**: manjkajo dokaz runtime pravic/povezave, popolna primerjava izolacije in hosted E2E ter zgodovinska rollback env združljivost. Podrobnosti: [FINAL-P0-REPORT.md](FINAL-P0-REPORT.md). Brez novega deploymenta ali mergea.

# Resend: ključi, obsegi, provider dostava in zgodovinsko čiščenje PASS — 29. 11. 2026

Po ločeni lastnikovi odobritvi je odstranjenih še pet nepotrebnih starih testnih Preview objav. Skupaj **235 odstranjenih; 0 Preview v obeh pregledanih projektih**. Vseh pet naslovov in branch alias vrača HTTP404. Ohranjenih vseh 54 Production zapisov in 48 rollback kandidatov glavnega projekta; produkcijski domeni nespremenjeni. Testni projekt ohranja en CANCELED Production zapis, ključe in shrambe. [Izvedbeni dokaz](docs/evidence/resend-test-preview-cleanup-executed-2026-11-29.json).

**Hosted E2E ni izveden; VERCEL NO-GO / GLOBAL PRODUCTION NO-GO.** Preostale ovire in pogoji za prihodnjo odobreno Preview objavo so v [FINAL-P0-REPORT.md](FINAL-P0-REPORT.md). Brez novega deploymenta ali spremembe kode. Spodnji zapisi so zgodovina; čakanje na odobritev petih testnih objav je zaključeno.

# Predhodno: Resend: odobrenih 230 Preview objav odstranjenih — 29. 11. 2026

Glavni projekt: 0 preostalih Preview; vseh 54 Production in 48 rollback kandidatov ohranjenih. Vseh 230 odstranjenih URL-jev vrača HTTP404; 50 že prej zastarelih aliasov HTTP410. Namenski v2, Production-only/Preview-only obsegi in provider Delivered potrjeni; brez rotacije ali novega deploymenta. [Izvedbeni dokaz](docs/evidence/resend-preview-cleanup-executed-2026-11-29.json).

**Popolna Resend izolacija še NO-GO:** pet READY objav ločenega testnega projekta je bilo izključeno iz prvotne odobritve. Njihove zgodovinske sensitive vrednosti niso dostopne; [točen dodatni seznam](docs/resend-test-preview-cleanup-approval.md) je pripravljen za odobritev. Ne označuj jih za izolirane samo po imenih ključev. **VERCEL NO-GO / GLOBAL PRODUCTION NO-GO**; podrobnosti in ostali nespremenjeni gate-i v [FINAL-P0-REPORT.md](FINAL-P0-REPORT.md). Spodnje navedbe o neizvedenem čiščenju so zgodovina.

# Predhodno: Resend: neuporabljeni ključ preklican — 29. 11. 2026

Po izrecni odobritvi je preklican samo ju-tan-pr96-preview (prej 0 uporab/No activity); v2 in produkcijski ključi so ohranjeni. Celoten inventar 284 + 6 objav in aliasi so pregledani. [Točen seznam 230 starih Preview kandidatov](docs/resend-preview-cleanup-approval.md) čaka lastnikov pregled pred nepovratnim brisanjem; noben deployment ni izbrisan. Ohranjeno vseh 54 Production, 48 rollback kandidatov in 6 ločenih testnih objav. Provider Delivered in Preview-only config ostajata PASS; zgodovinska izolacija ter hosted E2E še nista zaključena. **VERCEL/GLOBAL PRODUCTION NO-GO.** [Aktualni dokazi](FINAL-P0-REPORT.md). Brez spremembe kode ali ponavljanja uspešnega CI.

# Predhodno: Resend credential in dostava PASS — 29. 11. 2026

Namenski `ju-tan-pr96-preview-v2` (Sending access, ju-tan.com) je varno shranjen kot Preview-only Secret v ju-tan-web. Ločen Preview sender je nastavljen. En sintetični test potrjen **Delivered**, email `01a224ba-ce65-71c5-8f6c-475cae3bfe7c`. Produkcijski ključ/Office nespremenjena; brez deploya. Stari Preview snapshoti in celoten hosted obrazec še niso zaključeni; VERCEL/GLOBAL NO-GO ostajata. [Aktualni dokazi](FINAL-P0-REPORT.md). Spodnje trditve o manjkajočem novem ključu so zgodovina.

# Predhodno Resend nadaljevanje PR96 — 29. 11. 2026

Na lastnikovo zahtevo sta Vercel RESEND_API_KEY/EMAIL_FROM zdaj Production-only, z ohranjenima vrednostma; Office/SMTP nespremenjen. Preview koda zahteva ločeni CONTACT_PREVIEW_RESEND_API_KEY/CONTACT_PREVIEW_EMAIL_FROM brez production fallbacka. [CI46205714650](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46205714650) na `a83720b9618090178cba84a2fe5218d5113d7838`:46 testov/typecheck/lint SUCCESS. **RESEND BLOCKED za popolno operativno izolacijo**: manjka dostop do neodvisnega testnega ključa (Resend prijava) in obravnava starih Preview snapshotov. Brez novega deploymenta, rotacije ali pošte. Natančna izvedba in ovire: [FINAL-P0-REPORT.md](FINAL-P0-REPORT.md). Spodnje trditve o skupnem aktualnem Resend obsegu so zgodovina.

# Predhodno Vercel nadaljevanje PR96 — 29. 11. 2026

**VERCEL NO-GO / GLOBAL PRODUCTION NO-GO.** Najnovejši dokazi in točni lastnikovi koraki so v [FINAL-P0-REPORT.md](FINAL-P0-REPORT.md). Potrjeni Pro/OWNER, produkcijski cron in READY rollback kandidat; popolna izolacija, Neon runtime audit in zgodovinska rollback env združljivost ostajajo odprti. Preview zapora in preverjanje berljivosti Neon projekcije sta pripravljena, ne deployed. [CI46203290113](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46203290113) na `3c3050843faec4a55e47779241a115693ba8ef48`:41 sintetičnih testov, typecheck in lint SUCCESS. Brez mergea, deploya, produkcijskih nastavitev ali novih naročnin. Spodnji zapisi so zgodovina.

# PREVIOUS TASK — PR96 retention continuation, 29 November 2026

Same branch `fix/final-p0-production-readiness`, same draft PR96. Executable closure/hold/reopen and 12-calendar-month retention, private Blob CAS redaction, safe Neon service cleanup, tombstone replay suppression and aggregate recovery are implemented. Actual rollback source passes synthetic no-resend compatibility; old rollback cannot rebuild an empty projection from tombstones. See the current section of [FINAL-P0-REPORT.md](FINAL-P0-REPORT.md) and [operator runbook](docs/contact-retention-runbook.md).

Local targeted retention/adapter/operations tests 25/25 PASS; inbox 7/7 PASS; typecheck/lint PASS. Runtime DB credentials remain unavailable (`sensitive`, `decrypted:false`), actual key inequality and shared Preview/Production Resend are unresolved, Healthchecks account settings/plan and GA4 owner settings remain blocked. Retention activation requires owner/cadence, maintenance role and external-copy handling. No production records were changed. No new remote branch/PR, merge, deployment, rollback, paid subscription or Office/VPS/Ads campaign changes.

Targeted [CI46201885554](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46201885554) SUCCESS on `9a05dc837e0571fa8f65bd2b6476a32886701e1c`: 33 synthetic tests, typecheck and lint. This follow-up changes documentation only; no repeat CI is needed.

**NO-GO for complete production readiness.** Earlier entries below are historical, including claims that the candidate runtime is unchanged or retention is unimplemented.

---

# Historical FINAL P0 production readiness, 28 November 2026

Branch: fix/final-p0-production-readiness. Base and live runtime: ea601805814587580039ebd17d33ed7a713a8dbb.
Decision: **NO-GO** for complete readiness sign-off. See [FINAL-P0-REPORT.md](FINAL-P0-REPORT.md) for current evidence and precise owner steps. Older entries below are historical and superseded where they conflict.

- [x] Current READY production deployment dpl_87vC3NBdYSCCYMxJJUDJUGT4zsox verified.
- [x] Existing dedicated production Neon and private Blob found; no duplicate resources created.
- [x] 13 scheduled cron HTTP204 responses at five-minute intervals; Office cron preserved.
- [x] Existing Healthchecks DOWN/UP and missing-heartbeat emails verified; no repeated alerts sent.
- [x] Contact runtime unchanged since PR93; reuse previous inbox/CI evidence.
- [x] Two new safe production negative checks PASS (415/400), no valid submissions/conversions.
- [x] Compatible GA4-inclusive rollback candidate identified; read-only SQL and owner procedure prepared.
- [ ] Prove deployed contact database target, restricted role/schema and production projection.
- [ ] Complete secret isolation, including shared Preview/Production Resend scope without affecting Office.
- [ ] Confirm GA4 Enhanced Measurement and Healthchecks grace/account plan settings.
- [ ] Implement enforceable PII retention matching policy; no blind Blob deletion.
- [ ] Verify rollback permissions/configuration; owner approval before merge/deploy.

No runtime, Office, radio/VPS, Ads campaign, design or PR94 changes. No new subscriptions.

---
# ACTIVE TASK — SEO growth, 28 November 2026

Branch: feature/seo-growth-20261128. Base main: 069e5c976370158b2f4d8fba38bab93df29a558a.

- [x] Reuse owner-confirmed 311 impressions / 0 clicks; one scoped GSC page read, no repeated full audit.
- [x] Refine software-development snippet and implementation content; preserve premium design and Office/Ads code.
- [x] Prepare CSS-only progressive reveals and targeted SEO assertions (5/5 local PASS).
- [x] Targeted CI PASS 46099661283 and three-run paired mobile comparison completed.
- [x] PR #94 prepared; results in docs/seo-growth-20261128.md: score 100→100, LCP 909→1061 ms (worse), transfer −8.8%; inherited no-JS streaming limitation disclosed.
- [ ] Owner approval before any merge or production deployment.

Details: docs/seo-growth-20261128.md. No cosmetic or unrelated changes.

## Previous PR93 status (historical, retained for operational gates)

PR93 was merged externally into main 069e5c9; this agent did not merge or deploy it. Its final targeted hydration check passed: https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46062499412. Older candidate/CI entries below are historical, not current failures. Missing production resources and external alarms are not resolved by a merge alone.

# PRODUCTION STATUS — JU-TAN WEB PR #93

Updated: 2026-11-27 (Europe/Ljubljana). Decision: **NO-GO**. No merge or production deployment approved/performed.

## Completed

- [x] Owner-confirmed Preview: email, private Blob, worker healthy, Neon 3, pending/projectionPending/counterLag 0. Do not repeat submissions.
- [x] Production Vercel Cron prepared: /api/cron/contact-worker every 5 minutes.
- [x] Office license backup preserved: /api/cron/license-backup, 15 2 * * * UTC. Licensing/download runtime unchanged.
- [x] Protected cron + production guard + independent Healthchecks.io heartbeat/failure ping. No contact data in pings.
- [x] New cron/runner tests pass; security handler checks pass.
- [x] Runtime candidate 6e23a91630db4a7f7d0565e88facf78bcf250dd9 is in PR93.
- [x] Full CI run 46061690805: 12/13 jobs passed, including build, typecheck, lint, inbox, isolated PostgreSQL, security review and npm audit (0 vulnerabilities).
- [x] Read-only production/test environment inventory and rollback runbook prepared.
- [x] VPS/radio.ju-tan.com untouched; no paid service ordered; automatic Git deploy disabled.

## Current correction and verification

Browser CI had 49 passes and 1 failure: main form submitted native GET before hydration, putting synthetic contact fields into the URL. Treat as a privacy/reliability bug, not a flaky-test dismissal.
Correction: disable main form controls until hydrated and set explicit POST /api/contact on both forms. Add no-JavaScript regression.
Targeted workflow: .github/workflows/pr93-targeted.yml (P0 contact tests for affected forms, scoped lint, typecheck). Await result; do not repeat successful unrelated jobs.
Full CI and legacy verification are manually dispatched; no new full-repository runs for status-only edits.

## Remaining release blockers

- [ ] Finish targeted hydration/form checks and review their result.
- [ ] Configure Production-only CONTACT_DATABASE_URL, dedicated database/role and additive schema. Existing production Neon is ju-tan-licenses; do not repurpose it. Test Neon is not production.
- [ ] Configure distinct private production contact Blob/token, encryption key, worker/monitor keys, recipient, and CONTACT_DURABLE_INBOX=1. Do not copy test credentials.
- [ ] Create/arm Healthchecks.io free check (5-minute period, 5-minute grace), verify alerts to jurezaki@gmail.com and set sensitive CONTACT_HEARTBEAT_URL. No new paid subscription.
- [ ] Verify existing Pro cron allowance, actual production build Ads environment and separate Resend/test credential scope. Existing generic resources have shared scopes; complete isolation is not yet proven.
- [ ] Confirm usable contact-only emergency block/routing access for rollback; preserve Office cron and all inbox/receipt/key data. Prior production 908a06f predates durable inbox and is not a safe blind contact rollback.
- [ ] Explicit owner approval for merge and production deploy.
- [ ] After approved deploy: verify three real scheduled runs and zero lag; no synthetic Ads conversion without a separately approved target.

## Evidence

- Full CI: https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46061690805
- Release settings and rollback: docs/pr93-production-release.md
- PR: https://github.com/jurezaki-cloud/ju-tan-web/pull/93
- Durable report: https://app.notion.com/p/42504575274d815f86c0da637353185d

## Work constraints

Only remaining production blockers. No cosmetic changes or broad repository analysis. Run tests only for changed behavior or a concrete unresolved failure. Keep this file and Git progress current. Never expose secret values.
