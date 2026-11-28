# FINAL P0 — nadaljevanje PR96, 29. 11. 2026

**NO-GO za popolno produkcijsko pripravljenost. Programska retencija je implementirana in sintetično preverjena; produkcijska aktivacija ni izvedena.** Ta posodobitev nadomešča spodnje zgodovinske statuse, kjer se razlikujejo. Prejšnje poročilo je ohranjeno zaradi dokazil, ne kot aktualni opis kode.

Nadaljevanje istega [draft PR #96](https://github.com/jurezaki-cloud/ju-tan-web/pull/96), veja `fix/final-p0-production-readiness`, začetni HEAD `f047e71f6e734612acb8bf67e2108e2611b6df18`. Ni nove oddaljene veje ali PR, mergea, deploya, produkcijskega brisanja/rollbacka, novih naročnin ali posegov v Office, VPS in Ads kampanje. Lokalna kopija iste veje ohranja prvotni worktree nedotaknjen.

## Izvedene programske naloge

- Izvršljiva retencija: `lib/contact-retention.ts`, zasebni AES-GCM Blob adapter, omejeni Neon maintenance adapter in `scripts/contact-retention.ts`. Ukazi locate/inspect/review-state/state/plan/apply; brez javnega endpointa ali novega crona.
- Zaključek komunikacije evidentira pooblaščeni operator po dejanski zadnji komunikaciji. Preverjeni receipt, datum po sprejemu/dostavi in ne v prihodnosti, ETag CAS, operator in čas spremembe, read-back; reopen in holds contract/legal/claim. Oddaja, dostava ali neaktivnost sami ne pomenijo zaključka.
- Rok: **12 koledarskih mesecev po zaključku**, s pravilnim prestopnim dnevom, skladno z obstoječo `lib/data/privacy.ts`. Brez samodejnega backfilla starih zapisov.
- Dry-run ne piše. Apply zahteva credential-bound target, digest pregledanega manifesta, max1–100, največ10min star načrt, preverjen receipt, rok/hold in nespremenjene ETags. Preflight celotne serije, CAS za vsak zapis in preverjanje rezultata. `CONTACT_RETENTION_WRITE_TARGET` je privzeto odsoten; zapisi so onemogočeni.
- Osebni body se na isti Blob poti atomarno nadomesti z `kind: cancelled` tombstonom, brez delete/recreate vrzeli. Odstranjeni so ime, email, telefon, podjetje, sporočilo, consentAt, body, configHash in closure metadata. Ohranijo se opaque ključ, receipt, čas sprejema, dovoljena kategorija in čas redakcije.
- To so **psevdonimni anti-replay/aggregate zapisi, ne popolna anonimizacija**. Receipti, attempts in daily evidence preprečujejo ponovno dostavo. Lastnik mora utemeljiti preostalo hrambo in urediti povezljive kopije pri ponudnikih.
- Prejšnja projekcija je dopuščala prosti tekst storitve. Nova projekcija uporablja le znane kategorije. Apply najprej s posebej omejeno maintenance vlogo popravi točno ta Neon zapis, nato redigira Blob. Runtime vlogi ne dodaja UPDATE; brez avtomatskih GRANT/migracij. SQL failure prepreči Blob redakcijo.
- Novi worker obnovi daily/Neon agregate iz tombstonov brez pošiljanja. Test dejanske kode rollback SHA potrjuje, da stari worker preskoči tombstone in zavrne replay tudi brez receipta. **Stari worker ne obnovi prazne Neon projekcije iz tombstonov**; ob obnovi baze je potreben novi worker/forward fix.
- [Izvedljivi retencijski runbook](docs/contact-retention-runbook.md), [natančni GA4 koraki](docs/ga4-owner-settings.md), read-only runtime CLI in primerjalnik skrivnosti so pripravljeni. To ni zgolj dodatni načrt.

## Novi dokazi in omejitve dostopa

| Sklop | Rezultat 29.11.2026 |
|---|---|
| Retencija in adapterji | Implementirano; sintetični testi PASS, brez produkcijske izvedbe. |
| Runtime Neon | Vercel CONTACT_DATABASE_URL je sensitive/Production-only; neposredno branje vrne `decrypted:false` brez vrednosti. V lokalnem okolju ni kontaktnih poverilnic. Gostovani SQL ni izveden. |
| Izolacija skrivnosti | Obsegi obeh projektov preverjeni. Produkcijski worker/monitor/encryption/Blob/heartbeat so sensitive in Production-only; store ID/webhook public key sta tudi Preview. Testni projekt ima ločene zapise, njegov DB URL pa Preview/Production znotraj testnega projekta. Različnost vrednosti ni dokazana. |
| Resend | Produkcijski RESEND_API_KEY še vedno deli Preview/Production; ni spremembe obsega, vrednosti ali porabnikov. |
| Rollback | `dpl_7d3WZaxbUeX3BSFB59JRqx9SmqZp` ponovno READY/production, ju-tan-web, SHA `4ff42b6432954624c01cb707f8c0f4eec0784fe0`. Zgodovinske env vrednosti/izvršljive rollback pravice niso dokazane. |
| Healthchecks | Vgrajeni brskalnik ni prijavljen; zunanja minimizirana brskalnika nista bila dostopna prek UI orodja. Prejšnji email dokaz period5min velja, aktualni period/grace/paket konkretnega računa pa niso potrjeni. Cilj300s/300s; javni cenik ni dokaz naročnine. Alarmov nismo ponavljali. |
| GA4 | Account nastavitev ni preverjena/spremenjena. Natančni lastnikovi koraki s tokovnim ID, Off nastavitvami in preverjanjem shranitve so pripravljeni. |

`scripts/contact-runtime-readonly.ts` zahteva neodvisno potrjen pričakovani Neon host/database in uporablja isti runtime TLS pool. SQL ostaja BEGIN READ ONLY/ROLLBACK; dodani UPDATE, inherited memberships, ownership in daily view. Ni INSERT ali migracije. `scripts/contact-secret-isolation.mjs` primerja owner-provided zasebna izvoza v pomnilniku in izpiše samo booleane. Vrednosti niso bile pridobljene, izpisane, kopirane med okolji ali rotirane; metapodatki niso dokaz izolacije vrednosti ali zgodovinskih deployment env.

## Nova preverjanja

- Zadnji lokalni retencija/adapterji/operations sklop **25/25 PASS**: datumi/leap day, nedostavljeni zapisi, reopen/hold, dry-run, napačen target/digest/max, expiry, duplicate/stale/CAS race, PII redakcija, receipt sprememba, SQL failure, interrupted batch, projection replay in dejanski rollback vir.
- Inbox **7/7 PASS** ob prvi spremembi tipov; njegova runtime koda nato ni bila spremenjena. Primerjalnik skrivnosti **1/1 PASS**. Skupaj33 ciljanih sintetičnih testov.
- TypeScript in ciljani ESLint PASS. Vmesni neuspeh je razkril staro sintetično kategorijo zunaj allowlista; fixture zdaj uporablja dejansko dovoljeno kategorijo. Vmesna tipska napaka testnega env objekta je popravljena.
- Omejeni [CI46201885554](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46201885554) je **SUCCESS** na `9a05dc837e0571fa8f65bd2b6476a32886701e1c`:33 sintetičnih testov, typecheck in ciljani ESLint. Preverjeno drevo `67bd5330c3d9473f8ee1b7009fac63d40f4b743a`. Brez produkcijskih skrivnosti/pošte/deploya. Naslednja sprememba doda samo ta dokumentacijski dokaz, zato CI ni ponovno sprožen. Nespremenjeni Ads/GA4/browser/SEO/Lighthouse/audit in produkcijski negativni/alarm testi niso ponovljeni.

## Preostali lastnikovi koraki in odločitev

1. Z dejanskim runtime uporabnikom izvedi read-only CLI na potrjenem ju-tan-contact-prod / wandering-meadow-52429930. Lastniški SQL Editor ni dokaz runtime pravic. Potrdi SELECT/INSERT ter odsotnost UPDATE/DELETE/TRUNCATE/CREATE/ownership/admin memberships; shrani samo sanitiziran rezultat. Protected health primerjaj z resničnimi agregati, brez nove sintetične produkcijske oddaje.
2. Zasebno potrdi različnost testnih/produkcijskih ključev s primerjalnikom in provider/store identiteto posebej. Pred popravilom skupnega Resenda preveri vse porabnike; produkcija in Office ostaneta nespremenjena. Novi metapodatki niso dokaz env že obstoječih deploymentov.
3. Healthchecks: Schedule period5min/grace5min, aktivni email jurezaki@gmail.com in dejanski brezplačni paket preveri v računu, brez nadgradnje. Nikoli ne deli ping URL/API ključa in ne ponavljaj že dokazano dostavljenih alarmov.
4. GA4: sledi [točnim korakom](docs/ga4-owner-settings.md): G-8Y5Z1S1GMG, Enhanced measurement Off, history/form Off, shranitev in ponovni pregled. Brez spreminjanja Ads kampanj/ciljev ali lažnega kontakta.
5. Retencija: potrdi odgovorno osebo, ritem pregledov, omejeno maintenance vlogo in obravnavo mail/Resend/backup kopij. Uporabi [runbook](docs/contact-retention-runbook.md), najprej dry-run; prvi produkcijski apply zahteva izrecno odobren manifest. Ni nove razporejene rutine ali produkcijskega brisanja.
6. Rollback: potrdi isti DB/private Blob/encryption key/receipte in **ohranjeno Neon projekcijo**. Po retenciji ne obnovi stare PII kopije čez tombstone. Stari worker je varen pred resend, ne za obnovo prazne projekcije. Cilj vrne tudi SEO pred PR94; lastnik mora to sprejeti. Brez dejanskega rollbacka, SQL rollbacka, DROP/TRUNCATE ali menjave ključev.

**NO-GO:** runtime DB/pravice/projekcija, popolna izolacija skrivnosti, Healthchecks nastavitve/paket, GA4 account nastavitev, operativna aktivacija retencije ter rollback env/pravice ostajajo odprti. Programska retencija in preverjena združljivost sta zaključeni. Brez mergea in deploya do končne odobritve. Nove naročnine:0.

---

# Zgodovinsko poročilo — 28. 11. 2026 (spodnji opisi kode/statusi so nadomeščeni zgoraj)
Datum: 28. 11. 2026 (Europe/Ljubljana). **NO-GO za potrditev popolne produkcijske pripravljenosti.**
Stran že deluje v produkciji; to ni trditev, da je izključena. V tej nalogi ni bilo mergea, deploya, spreminjanja infrastrukture ali plačljive naročnine.

Dokazni Git commit: `751e989227fb88846d412b7a695ab25604e5f286`. Kandidat: [draft PR #96](https://github.com/jurezaki-cloud/ju-tan-web/pull/96). Naslednji dokumentacijski commit doda samo ta sklic.

## Identiteta
- Izhodišče in preverjeni produkcijski Git SHA: `ea601805814587580039ebd17d33ed7a713a8dbb`.
- Nova veja: `fix/final-p0-production-readiness`, neposredno iz aktualnega main, ne iz stare veje.
- Vercel: `dpl_87vC3NBdYSCCYMxJJUDJUGT4zsox`, READY, production, alias ju-tan.com.
- Projekt: `prj_x1kQsWKu7jQAh3fouKiXue0hsJJN`. Testni projekt: `prj_tcWXcm9JnJSdMuNLe14spPH9JlqA`.
- Aktualni main že vsebuje PR93, PR95 in zunanje združeni PR94. PR94 v tej nalogi ni bil spremenjen.
- Kandidat dodaja samo dokazila, navodila, read-only SQL in dva negativna HTTP testa. Runtime je identičen zgornjemu SHA; SHA dokumentacijskega commita je v zgodovini te veje/PR.

## Rezultati vseh zahtev
PASS pomeni dokazani navedeni obseg; BLOCKED pomeni manjkajočo potrditev, ne dokazan izpad.

| # | Zahteva | Status | Dejanski dokaz / preostanek |
|---|---|---|---|
| 1 | Aktualni deployment in SHA | PASS | Vercel alias in production target kažeta zgornji READY deployment. |
| 2 | Preostale blokade | PASS | Pregledane spodaj; odprte postavke niso označene kot dokončane. |
| 3 | Namenska produkcijska Neon baza | BLOCKED | Baza že obstaja, Free, ready; nista potrjena runtime cilj povezave in omejena vloga/shema. Ne ustvarjamo dvojnika. |
| 4 | Ločena zasebna Blob shramba | PASS | Namenska zasebna fra1 shramba obstaja; kontaktni token je Production-only; uporabniško potrjeni Preview ostaja ločen. |
| 5 | Izolacija skrivnosti | BLOCKED | CONTACT_* imajo produkcijski obseg, vendar razlika vrednosti ni dokazana. RESEND_API_KEY je še Preview/Production na produkcijskem projektu. |
| 6 | Zaščiten delavec na pet minut | PASS | 13 zaporednih HTTP204 v petminutnih intervalih; brez avtorizacije401. Office cron ostaja 15 2 * * *. |
| 7 | Neodvisni heartbeat in alarmi | PASS | Healthchecks prejema uspešne pinge; Gmail vsebuje DOWN/UP in test missing-heartbeat. Ni odvisnosti od Resenda. Točna grace nastavitev in računov paket še zahtevata potrditev. |
| 8 | Idempotentnost, obnova, Neon sinhronizacija | BLOCKED | Predhodni testi in Preview3 potrjeni; kontaktna koda identična PR93. Dejanski produkcijski SQL/recovery dokaz manjka; prazna vrsta lahko vrne healthy brez SQL poizvedbe. |
| 9 | Obrazci in Ads konverzije | BLOCKED | Negativna produkcijska testa415/400 PASS; zaščita401; predhodni Ads/consent testi PASS. GA Enhanced Measurement nastavitev ni preverjena. Brez lažne konverzije. |
| 10 | GDPR, soglasja, glave, PII | FAIL | Glave in kodni consent gate preverjeni. Zasebni šifrirani Blob ohranja osebne vsebine brez izvedenega roka brisanja; politika določa12 mesecev po zaključku komunikacije. Izvrševanje retencije ni dokazano/implementirano. |
| 11 | Varen rollback | BLOCKED | Najden kompatibilen READY kandidat z GA4; postopek spodaj. Pravice za izvedbo, stanje skrivnosti starega deploymenta in obnovitev niso praktično potrjeni; rollback ni izveden. |
| 12 | Zaključni testi in dokazila | PASS | Dva nova negativna testa PASS, pet predhodnih neinvazivnih HTTP preverjanj PASS, cron in alarm evidence; nerelevantni CI/SEO testi niso ponovljeni. SQL preverjanje je pripravljeno, ne izvedeno. |

## Že obstoječe produkcijske storitve
- Neon `ju-tan-contact-prod`, store `store_YPHglpgm0uLbdCVU`, projekt `wandering-meadow-52429930`, fra1, status available/ready. Integracija poroča Free `free_v3`; povezava resource je Production-only.
- Blob `ju-tan-contact-prod-blob`, `store_NiayOC55fmQ3JbJH`, private, fra1, available. Attachment metadata vključuje Preview, vendar tam injicira le store ID in webhook public key; to ni dokaz uhajanja zasebnega tokena. CONTACT_INBOX_BLOB_TOKEN je Production-only.
- Testni Neon `store_6OlYSRD53mGHC4YM` in Blob `store_cTKLZRnXhJF4c2P0` sta različna.
- Office `ju-tan-licenses` / `store_y5UuWIAjRNEk3RMO` in generični Blob `store_4ECzLVubTgDoVLqy` ostajata nedotaknjena. Njuni generični ključi imajo skupne obsege. Kontaktna koda uporablja namensko povezavo brez Office fallbacka.
- Metapodatki env niso dokaz vrednosti ali ciljne baze. Skrivnosti niso bile izpisane, kopirane v test ali rotirane.

## Dokazila in dejanski rezultati
### Novo preverjanje
- 28.11.2026 22:49:52 UTC: `node scripts/check-production-contact-negative.mjs`: **2/2 PASS**. POST text/plain →415; POST prazen JSON →400; success=false, brez conversionId, Cache-Control:no-store. Noben veljaven kontaktni vnos, e-pošta ali Ads zahteva.
- Predhodne neinvazivne zahteve te naloge: GET / in /kontakt →200; GET /api/contact/health →401; GET /api/cron/contact-worker →401; POST /api/contact/drain brez ključa →401. Brez vsebine obrazcev.
- Strani: HSTS63072000/includeSubDomains/preload, nosniff, SAMEORIGIN, strict-origin-when-cross-origin. CSP object-src none, base-uri self, frame-ancestors self, form-action self; brez unsafe-eval, obstoječi unsafe-inline ostaja. To ni trditev o popolnem XSS auditu.
- Vercel metrics: interval 21:45–22:50 UTC; kontaktni cron **13 ×204**, ob21:45,21:50,21:55,22:00,22:05,22:10,22:15,22:20,22:25,22:30,22:35,22:40,22:45. En401 pri22:44 je naš neavtorizirani probe. 204 se vrne šele po healthy rezultatu in uspešnem HTTP heartbeat pingu. Dokaz v `docs/evidence/final-p0-cron-metrics.json`.
- Ni dokazano število produkcijskih povpraševanj, trajanje pod reprezentativno obremenitvijo ali neomejena kapaciteta. Delavec pregleduje zgodovino; omejitev240s sama ne dokazuje skaliranja.

### Dostava alarmov, ponovno uporabljena iz dejanskega Gmaila
Pošiljatelj Healthchecks.io, prejemnik jurezaki@gmail.com; časi UTC 27.11.2026:
- JU-TAN Alarm TEST DOWN21:46:41 / UP21:47:59; missing-heartbeat DOWN21:49:59.
- JU-TAN Contact Worker DOWN23:00:38 / UP23:15:40; period5min; obnovitev po15m1s.
- Gmail ID-ji: `1a21ef992f339b4a`, `1a21efac3254dfb2`, `1a21efc971074096`, `1a21f3d47610d6a3`, `1a21f4b069f08a06`.
- Alarmov nismo ponovno sprožali in produkcijskega monitorja nismo ustavljali.

### Ponovno uporabljeni testi
- [CI46061690805](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46061690805):12/13; odkrito hidratacijsko napako zapira [ciljani PASS46062499412](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46062499412).
- [Prejšnji izolacijski/inbox testi](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46055114875): sočasna projekcija2→2, tretji receipt→3, replay→3; izpad ponudnika, receipt recovery,23h meja, sprememba konfiguracije.
- Lastnik potrjuje Preview: dostava, private Blob, healthy=True, Neon3, pending/projectionPending/counterLag0. To niso novi produkcijski testi.
- [GA4 CI46116238008](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46116238008) PASS; pet ciljanih GA4 testov prej PASS.
- Git diff PR93 merge069e5c9 proti aktualnemu HEAD za lib/contact*, app/api/contact, app/api/cron/contact-worker, ContactForm in scripts/sql je prazen. Zato teh nespremenjenih sklopov ne ponavljamo.
- V tej nalogi ni novega polnega CI, Lighthouse, SEO analize ali novega npm audit. Prejšnji audit0 ranljivosti ni svež pregled odvisnosti.

## Natančni preostali lastnikovi koraki
1. **Neon runtime cilj in vloga:** Vercel → ju-tan-web → Storage → ju-tan-contact-prod → Open in Neon. Preveri projekt wandering-meadow-52429930, produkcijsko branch/database, ne ju-tan-licenses. Settings → Environment Variables → CONTACT_DATABASE_URL: zasebno primerjaj cilj s to bazo. Z istim runtime uporabnikom v varni povezavi izvedi `scripts/sql/contact-production-readonly-check.sql`; SQL Editor z lastniško vlogo ne dokazuje runtime pravic. Shrani samo rezultat brez URL/gesla. Pričakujemo TLS, tabelo s primarnim intent_id, štiri navedene stolpce, dnevni pogled, SELECT/INSERT, brez CREATE/DELETE/TRUNCATE ali skrbniških privilegijev. Če manjka shema/vloga, spremembo pripravi izključno v tej kontaktni bazi; ne izvajaj stare testne migracije proti Office. Ne dodajaj sintetične produkcijske vrstice.
2. **Izolacija pošte/ključev:** Vercel → ju-tan-web → Settings → Environment Variables. CONTACT_* naj ostanejo Production-only; zasebno potrdi različnost test/production worker, monitor, encryption in Blob tokenov. RESEND_API_KEY zdaj deli Preview/Production obseg: pred spremembo preveri njegove porabnike, ohrani produkcijsko vrednost in pripravi ločen omejen testni ključ/prejemnika na ju-tan-web-p0-test. Ne spreminjaj Office env. Spremembo obsegov/deploy pripravi za odobritev, saj obstoječi deployment ohrani stare env; ne razglasi izolacije samo na podlagi novih metapodatkov.
3. **Healthchecks:** Checks → JU-TAN Contact Worker → Schedule: potrdi period5min in grace5min; Integrations: potrdi omogočen jurezaki@gmail.com; Billing: Free/Hobbyist, brez nadgradnje. Dostava alarmov je že dokazana, testa ne ponavljaj. Ping URL ostane skrivnost.
4. **GA4:** Admin → Data streams → spletni tok G-8Y5Z1S1GMG → Enhanced measurement → izklopi avtomatsko enhanced merjenje, ki bi podvajalo ročne page_view ali zbiralo form interakcije. Najprej preveri trenutno nastavitev; če je že izklopljena, samo zabeleži dokaz brez obiskovalčevih podatkov. Koda pošilja ročne page_view, send_page_view:false ne izklopi enhanced history dogodkov. Google Ads kampanj/ciljev ne spreminjaj in ne oddajaj lažnega kontakta.
5. **Retencija:** določi odgovorno osebo in način evidentiranja zaključka komunikacije; pripravi ločeno pregledano brisanje/redakcijo PII po roku politike, tudi v kopijah in pošti. Ohrani minimalne neosebne idempotency/receipt podatke, da brisanje ne sproži ponovne dostave. Ne briši skupin Blob objektov na slepo. Dokler proces in varna izvedba nista določena, GDPR gate ostaja FAIL.
6. **Dokaz produkcijskega stanja:** z obstoječim monitor ključem v varnem odjemalcu odpri zaščiten health, zabeleži le healthy, pending, projectionPending, counterLag, reconciliation in čas; ključa ne daj v URL ali poročilo. Primerjaj z agregatnim SQL, ko obstajajo resnični receipti. Ni potrebe po lažni oddaji ali ponovnem failure testu.
7. **Rollback pregled:** preveri spodnji cilj in njegove env v Vercelu brez potrditve rollback gumba. Po zaprtju gate-ov je za vsak merge/deploy še vedno potrebna izrecna odobritev.

## Varen rollback (pripravljen, ne izveden)
Kompatibilen prejšnji READY cilj: `dpl_7d3WZaxbUeX3BSFB59JRqx9SmqZp`, SHA `4ff42b6432954624c01cb707f8c0f4eec0784fe0`, označen isRollbackCandidate. Vsebuje durable inbox PR93 in GA4 PR95. Obnova vrne tudi SEO pred PR94; to mora lastnik izrecno sprejeti. Stari908a06f ni varen slepi cilj.
1. Vercel → ju-tan-web → Deployments → izberi zgornji ID in preveri SHA, stanje READY, prod env in dostopnost. Ne klikni potrditve brez odobritve.
2. Pred izvedbo zabeleži agregatni health/queue in preveri, da cilj uporablja ISTO namensko bazo, private Blob, encryption key in receipt podatke. Če ni dokazljivo, uporabi kompatibilen forward fix, ne ugibaj.
3. Po odobritvi uporabi Vercel Rollback za ta deployment. Brez SQL rollbacka, DROP/TRUNCATE, čiščenja Blob, rotacije šifrirnega ključa ali zamenjave CRON_SECRET.
4. Preveri ju-tan.com, zaščito401, tri naslednje cron204 in heartbeat, pending/projectionPending/counterLag/reconciliation0. Office license cron mora ostati nespremenjen.
5. Če obstaja nevarnost podvojenih dostav ali PII, pred posegom potrebuješ odobreno začasno blokado zgolj POST /api/contact na ravni Vercel Firewall; ne blokiraj celega projekta, status/drain ali Office. Dostop in izvedljivost tega pravila nista potrjena, zato to ni že pripravljen aktivni kill switch.
6. Izgubljeni Neon projekciji pomaga replay receip­tov; obnovitve podatkov produkcije v tej nalogi nismo sprožali. Po23h ali spremembi konfiguracije se uskladi s ponudnikom, brez slepe ponovne dostave.

## Stroški in odločitev
Nove naročnine/spremembe paketov v tej nalogi: **0**. Neon integracija poroča Free; Healthchecks javni Hobbyist je0 USD (računov paket naj lastnik potrdi). Obstoječi Vercel Pro: brez nove naročnine, toda funkcije/Blob/prenos so lahko dodatna merjena poraba. 5min pomeni288 zagonov/dan oziroma8640/30dni; zgodovinski pregled povečuje operacije. Brez poštene fiksne zgornje cene ob neznani obremenitvi.
Viri: [Vercel Cron](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing), [Blob](https://vercel.com/docs/vercel-blob/usage-and-pricing), [Healthchecks](https://healthchecks.io/pricing/), [GA4 ročni pageviews](https://developers.google.com/analytics/devguides/collection/ga4/views).

**NO-GO:** runtime DB/pravice in produkcijska projekcija, popolna izolacija, GA4 account nastavitev, izvršljiva retencija ter praktično potrjen rollback ostajajo odprti. Delujoč cron in alarmi tega ne nadomestijo. Brez samodejnega mergea ali objave.

