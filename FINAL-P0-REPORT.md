# FINAL P0 — JU-TAN Studio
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

