# Produkcijska izdaja PR96 — 29. 11. 2026

**Izdaja je LIVE; končni GLOBAL PRODUCTION LIVE – PASS še čaka prvi dejanski dnevni retencijski zagon.** Lastnik je izrecno odobril merge in produkcijski deployment HEAD `0f0753053cbfec41f1f2edb3c84ac76665f05f21`. Spodnji starejši zapisi o neodobreni izdaji so zgodovina in jih nadomešča ta razdelek.

- [PR96](https://github.com/jurezaki-cloud/ju-tan-web/pull/96) je združen kot `0853431efc6f312784a068b4b87e881807fc8d7d`; drevo kode je enako odobrenemu HEAD. Main pred izdajo je bil `ea601805814587580039ebd17d33ed7a713a8dbb`.
- [Produkcijski deployment](https://vercel.com/ju-tan-studio/ju-tan-web/YPzKKaL9uVgb1DBQeQCctWoxdh2q) `dpl_YPzKKaL9uVgb1DBQeQCctWoxdh2q` je READY od **10:12:50 UTC / 11:12:50 Ljubljana**. Gradnja je opravila 22 SEO testov in TypeScript. Prejšnji CI pregledane kode ostaja SUCCESS; nespremenjenih testov nismo ponavljali.
- [ju-tan.com](https://ju-tan.com) HTTP200; www HTTP308 na glavno domeno. Robots/sitemap HTTP200. Šest pregledanih javnih strani: HTTP200, pravilen canonical, en H1, brez noindex. HTTPS/HSTS, nosniff in SAMEORIGIN so prisotni.
- Mobilni kontaktni obrazec je viden in brez vodoravnega preliva pri 390px oknu. Brskalniška konzola brez napak. Pred privolitvijo ni Google skript; analitika sama naloži GA4 `G-8Y5Z1S1GMG`, ločena Ads privolitev omogoči `AW-18531808239`; po »Samo nujno« in reloadu spet nič Google skript. Ni bilo produkcijske oddaje ali lažne Ads konverzije.
- [Lighthouse / PageSpeed](https://pagespeed.web.dev/analysis/https-ju-tan-com/7na0vl0qpbzhzjwigc8wzq?form_factor=mobile), 11:18 Ljubljana: **mobilno 98/100/100/100**, **namizno 100/100/100/100** (performance/accessibility/best practices/SEO). Mobilni LCP 2,4s, TBT 0ms, CLS 0; namizni LCP 0,5s. Gre za laboratorijsko meritev; CrUX nima dovolj podatkov.
- Produkcijska kontaktna povezava v Neon je dejansko aktivna kot `contact_app`; aggregate po objavi ostaja 1, duplicate_intents=0 in duplicate_receipts=0. Osebnih vrstic nismo izpisovali. Uspešen worker in retencijski read-back dokazujeta uporabo produkcijskega zasebnega Bloba. Resend po objavi ni pokazal novih pošiljanj; prejšnji izolirani E2E ima status Delivered. **Nove produkcijske testne pošte nismo poslali**; dokaz sveže dostave je prejšnji zaščiteni E2E, ne nova produkcijska transakcija.
- Brez ključev: neavtenticirani health, worker cron in retention cron vrnejo 401.
- **Trije zaporedni scheduled workerji PASS:** 10:15:35.733, 10:20:35.42 in 10:25:35.31 UTC, vsi GET204 na novem produkcijskem deploymentu. Ta koda vrne 204 samo po healthy drain in uspešnem heartbeat POST. Healthchecks neodvisno kaže UP, zadnji ping po tretjem zagonu, period/grace 300/300s. Po tretjem zagonu je SQL aggregate še vedno 1, brez podvojenih intentov/receiptov; Resend ni pokazal nove dostave. V zadnjem petminutnem oknu ni error/fatal runtime logov.
- Retencijski cron je Active, `30 3 * * *` UTC. Ročni nadzorovani preizkus **10:19:00 UTC** HTTP200, dryRun=true, approvalRequired=true, scanned=1, candidates=0, missingClosure=1, held=0. Potrjen je šifriran zapis poročila in dešifriran read-back z digestom. Ne spreminja kontaktnih osebnih podatkov, zaključkov, projekcije ali dostav. Nič kandidatov ne pomeni, da je obveznost retencije že izpolnjena: dejanski zaključek komunikacije je še treba evidentirati.
- **Preostali časovni pogoj:** prvi dnevni scheduled dry-run **30. 11. 2026 ob 03:30 UTC / 04:30 Ljubljana**. Ročni preizkus ga ne nadomešča. V [Vercel Cron](https://vercel.com/ju-tan-studio/ju-tan-web/schedules/cron-jobs) odpri contact-retention → View Logs; pričakovan je scheduled GET200 in nov »Contact retention dry run« z approvalRequired=true. Preveri nov checkedAt; stara datoteka ali ročni log ne zadostuje.
- Ohranjeni rollback `dpl_87vC3NBdYSCCYMxJJUDJUGT4zsox` / `ea601805` je še READY. Produkcijski DB, Blob, ključi, receipts in projekcija so ohranjeni. **Rollback ni izveden**; kritične napake nismo zaznali. Pri obnovi uporabiti ta snapshot, brez DB restore ali rotacije ključev.
- Nekritično opozorilo: analytics povezava izpiše pg opozorilo o prihodnji spremembi sslmode semantike; opozorilo izrecno navaja sedanje verify-full obnašanje. To ni napaka kontaktnega workerja. Nastavitve skupne/Office baze niso bile spreminjane.

Dokazila: [sanitiziran produkcijski zapis](docs/evidence/pr96-production-release-2026-11-29.json). Dokumentacija po izdaji je shranjena na isti obstoječi veji; ni del novega deploymenta. Brez brisanja osebnih podatkov, novih naročnin, sprememb oglaševalskih kampanj ali posegov v Office/VPS.

---

# Končna presoja PR96 — 29. 11. 2026

**VERCEL GO. GLOBAL PRODUCTION GO za predložitev kandidata v končno odobritev izdaje.** To je tehnična pripravljenost pregledanega kandidata `544a700d6795788de0f2fff0b54333f37ecc2c2a`, ne trditev, da je PR96 že v produkciji, in ne dovoljenje za merge/deploy. V tej nalogi ni bilo produkcijskega deploymenta, mergea, rollbacka ali brisanja produkcijskih podatkov. Spodnje stare NO-GO ugotovitve so zgodovina; aktualna presoja in njene omejitve so v tem razdelku.

## Dokazila za šest zaključnih točk

1. **Dejanske testne povezave PASS.** Zaščitena Vercel gradnja je iz svojih dejanskih CONTACT_* spremenljivk preverila točen testni projekt, Neon host/bazo, vlogo, TLS konfiguracijo, Blob store, sender in recipient. Po popravku je opravila uspešen read-only SQL in Blob dostop. Prva gradnja je pravilno zavrnila lastniško DB vlogo, še preden je dostopala do virov. V testnem Neonu je zato ustvarjena omejena `contact_app` (SELECT in INSERT na kontaktni projekciji, brez UPDATE/DELETE/TRUNCATE/CREATE/admin); nova povezava je shranjena samo za Preview. **Gostovani worker je nato dokazal tudi runtime SQL zapis in branje:** receipt te iste oddaje ima natanko eno testno Neon projekcijo.
2. **Izolacija aktivnega kontaktnega testnega okolja PASS.** Neon `tiny-hat-76278030` in private Blob `store_cTKLZRnXhJF4c2P0` sta neodvisna od produkcije. Lastnik je izrecno odobril neodvisne naključne Preview worker/monitor/encryption vrednosti in sveži `contact-inbox-preview-pr96-v1/`. Stare tri vrednosti so ohranjene kot branch-scoped spremenljivke za izvorno `fix/pr93-readiness-security-test`; nismo ustvarili nove veje. Stari testni objekti niso brani, prepisani ali brisani. Produkcijski inbox prefix, ključi in nastavitve so nespremenjeni. Generični DB podatki testnega projekta so vezani na njegovo testno Neon integracijo; kontaktna koda jih ne uporablja kot fallback. Vercel SSO ostaja za vse testne objave; neavtenticiran dostop vrne 302, aplikacijska health/drain brez svojih ključev vrneta 401.
3. **Neodvisno produkcijsko Neon dokazilo PASS.** Lastnik je izrecno spremenil prejšnjo prepoved in odobril nov read-only pregled. V `wandering-meadow-52429930` je `contact_app`: SELECT/INSERT=true, daily SELECT=true; UPDATE/DELETE/TRUNCATE/CREATE in superuser/createDB/createRole/bypassRLS/replication=false. Neodvisni `pg_stat_activity` je ob 09:50 UTC pokazal dejansko povezavo `application_name=ju-tan-contact`, database=`neondb`, role=`contact_app`, zadnjo aktivnost 09:50:37 UTC. Naše pregledne SQL povezave tega application_name niso nastavljale. Agregat ostaja confirmed_total=1 in duplicate_intents=0; osebnih vrstic nismo brali. Vercelov console-log konektor v tem oknu ni vrnil logov, zato iz njega ne trdimo novega cron dokaza. Izpis backend `pg_stat_ssl=false` ni dokaz končnega odjemalčevega TLS; pregledana dejanska produkcijska koda ob zunanjem hostu zahteva `rejectUnauthorized:true`.
4. **Hosted E2E in dostava PASS.** Ena oddaja prek prijavljenega brskalnika na zaščitenem testnem deploymentu; uspešna UI potrditev. Resend [Delivered](https://resend.com/emails/01a226af-cd28-706a-8e66-7f719abc0b67) ob **10:43 Europe/Ljubljana** na lastnikov Gmail. [Log](https://resend.com/logs/b3d18586-e32a-4611-88b0-0ee3d5ec3855) dokazuje `ju-tan-pr96-e2e`, HTTP200 in eno uporabo. Novi Resend ključi niso ustvarjeni. Na končnem deploymentu `dpl_A28xKxBEAwJ431wyz5qTCNJB6Lag` je worker HTTP200, delivered=0, confirmed=1, pending/projectionPending/counterLag/reconciliation=0, healthy=true. Monitor HTTP200/healthy=true. Delavec je uskladil obstoječi receipt brez druge pošte; neodvisna testna SQL poizvedba potrdi eno ustrezno vrstico.
5. **Rollback združljivost PASS za ohranjeni trenutni produkcijski snapshot.** Baseline prihodnje izdaje je `dpl_87vC3NBdYSCCYMxJJUDJUGT4zsox`, READY, SHA `ea601805814587580039ebd17d33ed7a713a8dbb`. S tem ohranimo tudi obstoječi SEO PR94. Sintetični test naloži dejansko kodo tega commita in dokaže, da tombstona ne pošlje ter zavrne replay tudi brez receipta. Runtime ne potrebuje migracije sheme. Združljivost temelji na ohranitvi sedanjega produkcijskega DB/Blob/encryption/receipt/projection stanja, ne na ugibanju skrivnosti starejše izdaje. **Ne izvajaj DB restore, ne briši projekcije in ne rotiraj ključev med izdajo ali rollbackom.** Stari worker ne zna obnoviti tombstonov v prazno SQL projekcijo; za tak dogodek je potreben kompatibilni forward fix. Dejanski rollback ni izveden.
6. **Zaključni testi PASS.** [CI 46248662891](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46248662891) SUCCESS za točen kandidat `544a700`: sintetični testi, TypeScript in lint. Ciljno so preverjeni novi preflight, Preview namespace in dejanska rollback koda. Nadaljnja sprememba je samo dokazilo; uspešnih testov nespremenjene kode ne ponavljamo.

## Testni diagnostični incident — odpravljen

Napačen prenos narekovajev pri lokalnem preverjanju je v orodnem izpisu razkril takratna **testna** worker/monitor ključa in začasno share povezavo. Produkcijski, Resend in encryption ključi niso bili vključeni. Oba prizadeta ključa sta zamenjana, share je preklican, edini aktivni snapshot s tema vrednostma `dpl_5LKMWay7PVnnHQ9fjNcnkJLbUS9u` je odstranjen z Vercelovo 1-dnevno možnostjo obnovitve; njegov unikatni naslov vrača 404/DEPLOYMENT_NOT_FOUND. **Tega snapshota ne obnavljaj.** Končna objava iste kode uporablja nadomestna ključa; vsi zgornji worker/health dokazi so iz nje. Tudi njena začasna share povezava je po testu preklicana. Zamenjana ključa nista ponovno objavljena, datoteke/dokazi ne vsebujejo vrednosti skrivnosti.

## Kaj še zahteva lastnikovo odobritev

Ni več odprte tehnične blokade v zgornjem pregledanem kontakt/Vercel obsegu. **Merge in produkcijski release ostajata neodobrena.** Pred njuno ločeno odobritvijo ohrani sedanji snapshot kot rollback baseline. Po odobrenem releaseu preveri scheduled worker, heartbeat in prvi dnevni retencijski dry-run; prihodnjih produkcijskih zagonov ni mogoče označiti kot že izvedenih.

Retencijski proces ostaja lastnikova potrjena izbira: samodejni dnevni dry-run, lastnik odobri sveži seznam. Dejanski datum zaključka je treba evidentirati; avtomatskega sklepanja ali samodejnega produkcijskega brisanja ni. Povezane kopije pošte/ponudnika/backupov se obravnavajo po [operativnem postopku](docs/contact-retention-runbook.md). GO ne dovoljuje izbrisa konkretne serije.

[Sanitizirana dokazila](docs/evidence/pr96-hosted-e2e-2026-11-29.json). Brez novih naročnin, posegov v Office, VPS, oglase ali PR94. To ni presoja neomejene kapacitete, drugih projektov ali prihodnjih sprememb okolja.

---

# Resend E2E credential — izvedeno 29. 11. 2026

Po izrecni odobritvi »Odobrim namenski E2E ključ« je ustvarjen `ju-tan-pr96-e2e`, ID `6bdfc142-ddd2-41f5-8147-1f59d897f0d4`, **Sending access samo za ju-tan.com**. Varno je prenesen neposredno iz Resend UI v Vercel, brez zapisovanja vrednosti v poročilo ali repozitorij.

- Projekt `ju-tan-web-p0-test`: `CONTACT_PREVIEW_RESEND_API_KEY`, ID `ruJZE7Kbm8Z8fjmy`, **sensitive / Secret, target [preview]**. UI je potrdil uspešno shranitev; neodvisni API pregled metapodatkov potrjuje obseg in tip.
- `CONTACT_PREVIEW_EMAIL_FROM`, ID `ZYXEvE0KMYAZDz9P`, je nastavljen samo za Preview na `JU-TAN Preview <preview@ju-tan.com>`.
- Razlog za dodaten ključ: Vercel zavrne preimenovanje Sensitive Environment Variable z dejansko napako HTTP 400. Obstoječih Secret vrednosti nismo razkrivali ali znižali zaščite. V2, stari testni in produkcijski ključi so ohranjeni.
- **Dostava novega E2E ključa še ni preverjena.** Prejšnji Delivered dokazuje V2, ne tega ključa. Nova konfiguracija zahteva novo objavo; nobena objava ni sprožena. Isolation opt-in ostaja izključen do potrditve dejanskih runtime DB/Blob ciljev. Sensitive CONTACT_* vrednosti brez povezovalnih metapodatkov ostajajo konkretna ovira varnega hosted E2E.

**VERCEL NO-GO / GLOBAL PRODUCTION NO-GO.** Manjkajoči namenski E2E ključ je odpravljen; celotna izolacija runtime virov in hosted dostava nista s tem dokazani. Spodnja navedba, da testnemu projektu manjkata obe CONTACT_PREVIEW mail spremenljivki, je zgodovinsko stanje pred to spremembo. Brez mergea, deploymenta, naročnin ali posega v Office/produkcijo.

---

# P0 nadaljevanje — preverjene nastavitve in dnevni dry-run, 29. 11. 2026

**VERCEL NO-GO / GLOBAL PRODUCTION NO-GO.** Dodatno sta zaprti nastavitvi v računih GA4 Enhanced measurement in Healthchecks period/grace/paket. Dnevni retencijski dry-run je implementiran po lastnikovi izbiri, ni pa aktiviran v produkciji. Resend zaključek spodaj ostaja veljaven.

## Nove preverjene ugotovitve

- **GA4 account nastavitev PASS:** prijavljeni UI za JU-TAN Studio / ju-tan.com, property `566113293`, stream `16432084979`, meritev `G-8Y5Z1S1GMG`: Enhanced measurement switch `aria-checked=false`. Nastavitev je že Off; nič ni spremenjeno. Podstikala ob izključenem glavnem stikalu niso izpostavljena, zato njihovih shranjenih vrednosti ne trdimo. Brez novega browser-network testa ali posega v Ads. [Posodobljen postopek](docs/ga4-owner-settings.md).
- **Healthchecks PASS:** prijavljeni račun potrdi JU-TAN Contact Worker Up, zadnji ping pred 15 sekundami, period **300 s**, grace **300 s**. E-poštna integracija za lastnikov Gmail je Ready to deliver, povezana z obema obstoječima checkoma; dostava alarmov je bila že prej dokazana in ni ponovljena. Dejanski račun je **Hobbyist, 0 USD/mesec**, do 20 jobs in 100 log entries/job. Brez spremembe paketa/nastavitev. Stari namerni Alarm TEST je Down; to ni stanje produkcijskega workerja.
- **Neon delno preverjen:** obstoječi namenski produkcijski projekt `wandering-meadow-52429930`, main `br-wandering-darkness-bho6cffz`, `neondb`. Z Neon povezavo kot **contact_app**: confirmed_total **1**, duplicate_intents **0**, daily stolpci day/service/confirmed berljivi; vloga ni lastnik obeh relacij in nima podedovanih članstev. Osebnih vrstic nismo brali, podatkov nismo spreminjali. To dokazuje ta read-only dostop, ne pa identitete neberljivega Vercel CONTACT_DATABASE_URL.
- **Pregled efektivnih pravic ostaja neizveden:** poizvedba je dobila »user rejected MCP tool call«. Na vprašanje je lastnik odgovoril **»Ne izvajaj ponovno«**. Poizvedbe nismo ponovili niti je nadomestili z drugim načinom pregleda istih pravic. SELECT/INSERT ter odsotnosti UPDATE/DELETE/TRUNCATE/CREATE/admin pravic zato ne označujemo PASS. Za zaprtje je potrebno neodvisno lastnikovo dokazilo ali nova izrecna sprememba te odločitve.
- **Izolacija virov:** testni Neon je `tiny-hat-76278030` / `br-ancient-hall-bgm997ud`, store `store_6OlYSRD53mGHC4YM`; testni Blob `store_cTKLZRnXhJF4c2P0` je private in povezan samo s testnim projektom. Ti identiteti sta različni od produkcijskih. Testni projekt ima Vercel SSO za vse objave. Različnost provider virov ne dokazuje dejanskih ročno vnesenih sensitive vrednosti CONTACT_*.
- Testni projekt še nima `CONTACT_PREVIEW_RESEND_API_KEY`, `CONTACT_PREVIEW_EMAIL_FROM` in isolation opt-in; glavni projekt ima že potrjeni v2 Preview ključ. Obstoječih sensitive testnih vrednosti ni mogoče izvoziti za dokazljivo primerjavo/varen prenos. **Nobenega slepega kopiranja ali rotacije ni bilo.** Odobrena prihodnja izolirana Preview objava še ni izvedena, ker izolacija vseh njenih runtime povezav ni potrjena. Varovalke ostajajo zaprte.

## Izvedena programska sprememba retencije

Lastnik je zavrnil vsakodnevni ročni pregled in izbral **»Samodejni dnevni dry-run; jaz odobrim seznam«**. Dodani so zaščiten production-only cron `/api/cron/contact-retention`, urnik **03:30 UTC dnevno**, šifrirano zasebno poročilo in CLI `report` za njegov prevzem. Daily handler ne more spreminjati closure, osebnih intentov, receiptov ali SQL projekcije; ne pošilja pošte in ne izvaja apply. Edini zapis je ločen šifriran review snapshot v isti namenski zasebni shrambi, s preverjenim ponovnim branjem.

Poročilo vključuje tudi število skeniranih, nezaključenih in zadržanih primerov ter opozorilo ob meji 100 kandidatov. Ni samodejnega sklepanja o zaključku komunikacije. Odobritev konkretnega svežega seznama in obravnava povezanih kopij ostajata lastnikovi nalogi. Pred apply se načrt ponovno izdela; desetminutni rok, digest, target, ETag, max-count in anti-replay varovalke ostajajo. [Operativni postopek](docs/contact-retention-runbook.md).

**Lokalno preverjeno: 16/16 relevantnih sintetičnih testov PASS, TypeScript PASS, ciljani ESLint PASS.** Testi pokrivajo avtorizacijo pred dostopom, blokiran Preview, brez mutacij osebnih podatkov, šifriranje/poškodbo poročila, odprte/held primere ter obstoječo redakcijo in dejansko rollback kodo. [CI 46246228984](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46246228984) je **SUCCESS** na `0d21ddec3e18237442f21a1fda7c72e353944187`: sintetični sklopi, TypeScript in vsi ciljani lint koraki PASS. Prvi zagon je razkril staro pričakovanje samo dveh cron urnikov; test je posodobljen za odobreni tretji urnik, Office in worker urnika pa ostajata nespremenjena. Naslednji commit dodaja samo dokazila; CI nespremenjene kode ne ponavljamo. Nespremenjeni Ads/GA4/SEO testi niso ponovljeni.

## Natančen preostanek do GO

1. Lastnikovo neodvisno dokazilo o efektivnih produkcijskih runtime pravicah in dejansko uporabljeni povezavi (ponavljanje zavrnjenega pregleda ni dovoljeno).
2. Zasebno dokazljiva primerjava preostalih runtime skrivnosti/ciljev ter pravilna Preview konfiguracija; nato že odobren izolirani hosted E2E brez produkcijske oddaje.
3. Zgodovinska rollback env združljivost: isti kontaktni DB/private Blob/encryption/receipts in ohranjena projekcija; kode in rollback pravic ne zamenjuj z dokazom zgodovinskih skrivnosti.
4. Aktivacija nove retencijske rutine šele po posebej odobrenem produkcijskem releaseu; konkreten apply ostaja ločeno odobren. Evidentiranje dejanskega zaključka in obravnava mail/provider/backup kopij sta še potrebna.

[Sanitizirana dokazila](docs/evidence/p0-account-runtime-review-2026-11-29.json). Ista veja in PR96. Brez mergea, novega deploymenta, produkcijskega brisanja, rollbacka, rotacije, novih naročnin ali posegov v Office/VPS/Ads/PR94.

---

# Resend — izolacija ključev in zgodovinsko čiščenje zaključena, 29. 11. 2026

**PASS za namenski ključ, ločene obsege, provider dostavo in odstranitev vseh starih Preview snapshotov v obeh pregledanih projektih. Hosted E2E trenutne kode ni izveden.** Ta zaključek nadomešča starejše navedbe o petih testnih objavah, ki čakajo odobritev.

- Lastnik je po točnem seznamu petih objav na commitu `903dd29695cc9e18ac3ecb2378f2ce5593b9d5e0` naročil »ostrani ce ne rabimo«. Preverjeno: nobena ni rollback kandidat, nimajo lastnih domen, CI/workflows niso odvisni od teh URL-jev; gre za stare PR93 testne snapshote. Vseh pet je odstranjenih z Vercel Delete Deployment, pri vsakem je UI prikazal **1 dan Recently Deleted recovery**, brez purge.
- Svež API inventar: `ju-tan-web-p0-test` **6 → 1**, **0 Preview**, ohranjen samo CANCELED Production `dpl_7A1EVCpxTnrmWQMeECoTNDrHvHkh`. **5/5 unikatnih URL-jev in stari branch alias vračajo HTTP 404 z oznako odstranjene/neobstoječe objave.**
- Glavni `ju-tan-web`: še vedno **54 Production zapisov, 48 rollback kandidatov, 0 Preview**; vsi predhodno ohranjeni ID-ji so prisotni. `ju-tan.com` in `www.ju-tan.com` ostajata na `dpl_87vC3NBdYSCCYMxJJUDJUGT4zsox`. Skupaj odstranjeno **235 starih Preview objav** po dveh odobrenih seznamih.
- Novi `ju-tan-pr96-preview-v2`, produkcijski ključi, testni projekt/ključi/shrambe in Office so ohranjeni. Predhodno potrjena [provider dostava Delivered](https://resend.com/emails/01a224ba-ce65-71c5-8f6c-475cae3bfe7c) ostaja veljavna; pošte nismo ponovno pošiljali.
- [Dokaz izvedbe zadnjih petih objav](docs/evidence/resend-test-preview-cleanup-executed-2026-11-29.json); [prvotnih 230](docs/evidence/resend-preview-cleanup-executed-2026-11-29.json). Prvi dokaz ostaja nespremenjen kot časovni posnetek prejšnje faze; njegovih šest ohranjenih testnih objav je pozneje predmet te ločene odobritve.
- Starih Preview ne obnovi brez ponovnega pregleda izolacije. Njihovih zgodovinskih skrivnosti nismo prebrali in ne trdimo, da so dokazano vsebovale produkcijski ključ; odstranitev zapre njihovo izvajanje.

Koda ni spremenjena. Velja prejšnji uspešni [CI 46205714650](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46205714650): 46 sintetičnih testov, TypeScript in lint. Preverjena sta točen inventar in nedostopnost odstranjenih naslovov; uspešnih testov nespremenjene kode nismo ponavljali.

**VERCEL NO-GO. GLOBAL PRODUCTION NO-GO.** Preostale ovire so hosted Preview E2E/popolna izolacija DB/Blob in drugih runtime virov, Neon runtime pravice/projekcija, zgodovinska rollback env združljivost, operativna aktivacija retencije in Healthchecks/GA4 lastniške nastavitve iz spodnjega poročila. Hosted E2E potrebuje posebej odobreno novo Preview objavo po potrjeni izolaciji virov; `CONTACT_PREVIEW_ISOLATION_CONFIRMED` ni aktiviran. Brez novega deploymenta, mergea, produkcijske rotacije ali naročnin.

---

# Predhodna faza: Resend — 230 odobrenih Preview objav odstranjenih, 29. 11. 2026

**Glavni projekt: namenski ključ, ločeni obsegi, provider dostava in zgodovinsko čiščenje PASS. Popolna izolacija vseh testnih okolij še NO-GO zaradi petih ohranjenih testnih snapshotov.** Spodnji starejši zapisi so zgodovina; navedbe, da 230 objav še čaka odobritev ali da nobena ni odstranjena, ne veljajo več.

- Lastnik je po točnem seznamu na commitu `9aec51504f880ace8303f383e247c21596df69ff` odobril izvedbo (GREMO, nato NADALJUJ). Prek Vercelovega **Delete Deployment z možnostjo Recently Deleted recovery** je odstranjenih natanko vseh **230** kandidatov. Ni bil izveden trajni purge. Okna obnovitve, prikazana med izvajanjem, so bila 1, 8 oziroma 9 dni; starega Preview ne obnovi brez ponovnega pregleda izolacije.
- Neodvisni končni API inventar: `ju-tan-web` **284 → 54**, **0 Preview**, vseh **54 Production** in vseh **48 rollback kandidatov** ohranjenih. Vseh 60 prvotno izključenih ID-jev (54 + 6 testnih) je še prisotnih. `ju-tan.com` in `www.ju-tan.com` še vedno kažeta na `dpl_87vC3NBdYSCCYMxJJUDJUGT4zsox`. Brez nove objave, promocije ali rollbacka.
- **230/230 starih unikatnih URL-jev: HTTP 404 z oznako odstranjene/neobstoječe objave.** Vseh 50 dodatnih že prej zastarelih aliasov, katerih cilji niso v aktivnem inventarju, vrača **410** z ustrezno oznako. Noben od preostalih 56 aliasov ne kaže na odstranjenih 230 ID-jev. Preverjanja so bila samo GET /, brez kontaktnih oddaj, pošte, workerja, Ads konverzij ali posegov v podatke.
- Svež metapodatkovni pregled potrjuje `CONTACT_PREVIEW_RESEND_API_KEY` in `CONTACT_PREVIEW_EMAIL_FROM` samo za Preview; `RESEND_API_KEY` in `EMAIL_FROM` samo za Production, isti ID-ji. Ni branch override za te zapise in ni nastavljen `CONTACT_PREVIEW_ISOLATION_CONFIRMED`. Vrednosti niso izpisane ali zamenjane.
- Novi `ju-tan-pr96-preview-v2` ostaja ohranjen. Dokaz neposredne dostave ostaja [Delivered](https://resend.com/emails/01a224ba-ce65-71c5-8f6c-475cae3bfe7c), 29.11.2026 01:35 Europe/Ljubljana. Stari neuporabljeni `ju-tan-pr96-preview` je že preklican po preverjenem 0 uses / No activity in odsotnosti porabnikov v pregledanem obsegu. Testa pošte nismo ponavljali; to ni hosted E2E dokaz.
- [Izvedbeni dokaz z vsemi odstranjenimi/ohranjenimi ID-ji, HTTP rezultati in metapodatki](docs/evidence/resend-preview-cleanup-executed-2026-11-29.json). [Prvotni odobreni seznam](docs/resend-preview-cleanup-approval.md) ostaja zgodovinski zapis obsega.

## Konkretna preostala Resend ovira

Ločeni `ju-tan-web-p0-test` še vsebuje **5 READY Preview** in **1 CANCELED Production** objavo. Vseh šest je bilo iz prvotnega brisanja izključenih in je ohranjenih. Trenutna Preview/Production zapisa `RESEND_API_KEY` sta ločena sensitive zapisa, vendar ID-ji in ime namenskega testnega ključa ne dokazujejo vrednosti v zgodovinskih snapshotih. Deployment API vrne metapodatke brez env vrednosti, sensitive vrednosti pa niso dostopne za primerjavo. Zato njihove izolacije ne označujemo PASS in ne trdimo, da dokazano vsebujejo produkcijski ključ.

**Pripravljen je [točen seznam preostalih petih testnih objav za ločeno odobritev](docs/resend-test-preview-cleanup-approval.md).** Predlagano je odstraniti samo teh pet, ob ohranitvi možnosti obnovitve; brez brisanja projekta, baze/Blob, preklica testnih ali produkcijskih ključev ali novega deploymenta. S tem se razširi prej odobreni seznam 230 ID-jev, zato izvedba čaka izrecno lastnikovo odobritev novega seznama. Alternativa je zasebno preverljivo dokazilo o neprodukcijski poverilnici v vseh petih snapshotih. Ključev ne pošiljaj v klepet.

Hosted E2E trenutne kode zahteva posebej odobreno prihodnjo Preview objavo in najprej izolacijo DB/Blob ter drugih runtime skrivnosti. V tej nalogi ni novega deploymenta ali opt-in; provider dostava in sintetični transportni testi sta potrjena, hosted tok pa ni.

## Preverjanje kode in odločitev

Aplikacijska koda ni spremenjena: ostaja veljaven [CI 46205714650](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46205714650) na `a83720b9618090178cba84a2fe5218d5113d7838`: **46 sintetičnih testov, TypeScript in lint PASS**. Uspešnih testov nespremenjene kode nismo ponavljali. Preverjena sta popolnost izvedbenega inventarja in ujemanje s prvotnim seznamom. Brskalniški zastoji so bili razrešeni s preverjanjem dejanskega API stanja pred nadaljevanjem; poskus sam ni štel za uspeh.

**VERCEL NO-GO. GLOBAL PRODUCTION NO-GO.** Preostalo: pet testnih Resend snapshotov, hosted Preview E2E/popolna izolacija virov, Neon runtime pravice/projekcija, zgodovinska rollback env združljivost, operativna aktivacija retencije in Healthchecks/GA4 lastniške nastavitve iz spodnjega poročila. Druge naloge niso bile ponovno odprte. Brez mergea, deploymenta, produkcijske rotacije, novih naročnin ali sprememb Office/VPS/Ads/PR94.

---

# Predhodno: Resend — preklic neuporabljenega ključa in celoten inventar, 29. 11. 2026

**Namenski ključ/config/provider dostava PASS; popolna zgodovinska izolacija še NO-GO.** Ta razdelek nadomešča spodnje navedbe, da prvi testni ključ še ni preklican.

- Na izrecno odobritev lastnika je preklican samo `ju-tan-pr96-preview`, ID `0eb16228-2d9a-4ef3-bb62-b5b77b81fd27`. Pred preklicem Resend: **0 uses / No activity**. V pregledanem repozitoriju/workflowih in trenutni Vercel konfiguraciji ni porabnikov tega ključa; deploymenti so starejši od ključa. To ni trditev o poljubnih neznanih zunanjih porabnikih. Po potrditvi brisanja je ključ izginil iz seznama (6 → 5); v2 in produkcijski ključi so ohranjeni.
- Ponovni metapodatkovni pregled Vercela potrdi samo Preview za `CONTACT_PREVIEW_RESEND_API_KEY`/`CONTACT_PREVIEW_EMAIL_FROM` in samo Production za `RESEND_API_KEY`/`EMAIL_FROM`. Nobene vrednosti ni bilo treba dešifrirati. Prejšnji dokaz dejanske dostave z v2 ostaja veljaven: [Delivered email](https://resend.com/emails/01a224ba-ce65-71c5-8f6c-475cae3bfe7c), 29.11.2026 01:35 Europe/Ljubljana. To je provider dostava, ne hosted end-to-end test.
- Paginacija vseh objav je zaključena: glavni projekt **284**, testni **6**. Glavni projekt ima **230 starih Preview (213 READY, 17 ERROR)**. Za vseh 230 so preverjeni aliasi: 37 *.vercel.app, brez lastnih domen. Noben kandidat nima rollback zastavice ali veje PR94. Pregledani so tudi aliasi vseh šestih testnih objav.
- Pripravljen je [natančen seznam vseh 230 kandidatov in postopek](docs/resend-preview-cleanup-approval.md), s povezavami, ID-ji, SHA, vejo, stanjem in aliasi. **Noben deployment ni odstranjen ali onemogočen.** Predlagana odstranitev zahteva lastnikov pregled točnega seznama, kot je zahteval. Izključeni so vseh **54 Production** objav glavnega projekta, vključno z **48 rollback kandidati**, ter vseh šest objav ločenega testnega projekta. Celotni ID-ji in sanitizirani dokazi so v [JSON inventarju](docs/evidence/resend-preview-cleanup-2026-11-29.json).
- Zgodovinskih skrivnosti posameznega deploymenta API ne razkrije. Vseh 230 je nastalo pred spremembo skupnih obsegov; zato so konservativni kandidati zaradi potencialne stare produkcijske konfiguracije, ne neposredno dokazani porabniki istega ključa. Ločen testni projekt ostaja ohranjen; njegova zgodovinska različnost ključev ni dokazana samo z metapodatki. Avtentikacija ali odstranitev aliasa sama ne odstranita starega ključa iz funkcij.
- Ni spremembe aplikacijske kode; ostaja veljaven [CI46205714650](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46205714650), 46 sintetičnih testov/typecheck/lint PASS. Brez ponavljanja uspešnih testov, nove pošte, deploymenta, mergea, produkcijske rotacije, sprememb Office ali naročnin.

**Naslednji potreben korak:** lastnik odobri točen seznam 230 ID-jev pred nepovratno odstranitvijo. Nato je potrebna ponovna preverba ohranjenih objav in preostalega testnega obsega. Do takrat ne trdimo, da so vsi stari Preview artefakti izolirani. **VERCEL NO-GO; GLOBAL PRODUCTION NO-GO.** Druge P0 naloge niso bile ponovno odprte.

---

# Predhodno: RESEND — namenski ključ shranjen, dejanska testna dostava PASS, 29. 11. 2026

**Namenski Preview ključ, Vercel konfiguracija in provider dostava: PASS. Popolna izolacija starih Preview objav še ni potrjena.** Ta razdelek nadomešča spodnjo oviro glede prijave in manjkajočega novega ključa. Isti PR96; programska koda ostaja na preverjenem `a83720b9618090178cba84a2fe5218d5113d7838` (46 testov/typecheck/lint PASS), brez novega deploymenta.

- Po izrecni potrditvi lastnika je ustvarjen **ju-tan-pr96-preview-v2**, ID `e4b5bdbc-bf37-492d-a5be-97b07445ce2a`: **Sending access**, samo domena **ju-tan.com**. To je samostojna poverilnica za testno pošiljanje; ni ločen Resend račun ali ločena domena/kvota. Produkcijski ključi niso rotirani ali spremenjeni.
- Ključ je dejansko shranjen v projektu **ju-tan-web**, `CONTACT_PREVIEW_RESEND_API_KEY`, **sensitive/Secret, samo Preview**. Pošiljatelj `CONTACT_PREVIEW_EMAIL_FROM` = `JU-TAN Preview <preview@ju-tan.com>`, samo Preview. Ponovni API list potrdi oba zapisa ter ohranjena Production-only `RESEND_API_KEY`/`EMAIL_FROM`. Ni zapisov novih vrednosti v Production ali Development. Testni projekt ni spremenjen.
- Enkratna vrednost je bila prenesena v pomnilniku/šifriranem ovoju, brez izpisa v pogovor, repozitorij ali Notion. Začasni prenosni zasebni ključ in pomnilniške reference so odstranjeni. Vercel je trajna hramba nove skrivnosti.
- Z isto novo poverilnico je poslan **en** sintetični test na lastnikov predal, subject `[TEST PR96] Preverjanje izolirane Preview poste`, from `JU-TAN Preview <preview@ju-tan.com>`. API **200**, email ID `01a224ba-ce65-71c5-8f6c-475cae3bfe7c`; [Resend potrjuje Delivered](https://resend.com/emails/01a224ba-ce65-71c5-8f6c-475cae3bfe7c), 29.11.2026 01:35 Europe/Ljubljana. Ključ kaže1 uporabo in isti [request log](https://resend.com/logs/a98846df-8b37-4372-8dea-6ccc51b3a3ac). Delivered pomeni sprejem pri prejemnikovem poštnem strežniku, ne dokaz branja ali razvrstitve v Inbox.
- Test je neposreden provider test. Ni klica kontaktnega obrazca, novega povpraševanja v Blob/Neon, Ads konverzije, produkcijske vrste ali Office. Prvi omrežni poskusi so obstali pred potrjenim API odzivom; uporabljen je enak idempotency key. UI pokaže eno uporabo in en poslani test.
- [Sanitizirano dokazilo](docs/evidence/resend-preview-delivery-2026-11-29.json). Koda ni spremenjena, zato uspešnega CI ne ponavljamo.

**Preostalo:** stari READY Preview snapshoti še lahko vsebujejo zgodovinsko produkcijsko konfiguracijo; niso izbrisani, obnovljeni ali ponovno objavljeni. Novi Preview-only zapisi veljajo za prihodnjo odobreno objavo. Celoten Preview obrazec ni end-to-end preverjen in `CONTACT_PREVIEW_ISOLATION_CONFIRMED` ni aktiviran, ker preostali podatkovni viri še niso potrjeno izolirani. Prvi, pred tem ustvarjeni `ju-tan-pr96-preview` (ID `0eb16228-2d9a-4ef3-bb62-b5b77b81fd27`) kaže No activity; ni uporabljen ali preklican. Njegov preklic in obravnava starih snapshotov zahtevata ločeno odobreno dejanje. **VERCEL/GLOBAL PRODUCTION ostajata NO-GO**, vendar prijava, novi Resend credential, shranitev in dejanska provider dostava niso več blokade. Brez mergea, deploya, novih naročnin ali Office sprememb.

---

# Predhodno poročilo — ločevanje obsegov in dostopna ovira, 29. 11. 2026

**Izolacija Resenda še ni v celoti zaključena.** Na istem PR96 je opravljen konkreten popravek Vercel konfiguracije in kode; novo pošiljanje v Preview ter stare Preview objave ostajajo blokada. Ta razdelek nadomešča stare trditve o aktualnem skupnem Resend obsegu. Začetni HEAD `45ecb7d9075a19873ddb174f07e042e872020983`.

## Izvedeno in preverjeno

- Pregled celotnega Git inventarja (tudi skritih konfiguracij/workflowov), neposrednih imen, Resend SDK/HTTP uporabe in uvozov `lib/mail`: dejanska pošiljatelja sta `app/api/contact/route.ts` (legacy) in `lib/contact-inbox-delivery.ts` (durable); oba uporabljata `getMailConfig`. `instrumentation.ts` opravi samo boot preverjanje. `lib/contact-inbox-blob.ts` uporablja sender za hash. Ostale reference so guard, testi, primerjalnik skrivnosti in dokumentacija.
- Office notification pot uporablja `SMTP_*` in `JU_TAN_EMAIL_DELIVERY` prek `src/notifications/email/EmailTransportConfig.ts`/`EmailTransportFactory.ts`/`SmtpTransport.ts`; ni porabnik Resend spremenljivk. Nobena Office datoteka, SMTP nastavitev ali drug projekt ni spremenjen.
- **Izvedeni dve Vercel spremembi** na ju-tan-web: obstoječa zapisa `RESEND_API_KEY` in `EMAIL_FROM` imata zdaj **samo Production**. PATCH je poslal samo `target:[production]`; vrednost, tip, ime in Production obseg niso zamenjani. Nobene rotacije. Ponovni list potrdi ista ID-ja in `sensitive`; od54 zapisov sta se spremenila samo ta dva. Ni branch override zapisa za ti imeni ali `FROM_EMAIL`. [Sanitizirano dokazilo](docs/evidence/resend-isolation-2026-11-29.json).
- Koda Preview zahteva `CONTACT_PREVIEW_RESEND_API_KEY` in `CONTACT_PREVIEW_EMAIL_FROM`; nikoli ne uporabi generic `RESEND_API_KEY`, `EMAIL_FROM` ali `FROM_EMAIL`. Če sta hkrati prisotna enaka Preview/generic ključa, zavrne konfiguracijo. Production/local obdrži obstoječi izbor in sender fallback; produkcijski inbox hash je natančno ohranjen. Preview hash uporablja samo Preview sender, zato sprememba produkcijskega senderja ne vpliva nanj. Sprememba Preview senderja pravilno zahteva uskladitev starih pending intentov, ne slepega replaya.
- Obstoječi Preview guard zahteva nova imena in ostaja privzeto zaprt. Opt-in ni nastavljen. Primerjalnik skrivnosti primerja produkcijski ključ z dejanskim `CONTACT_PREVIEW_RESEND_API_KEY`, ne z ignorirano staro spremenljivko. `.env.example`, README in CI so posodobljeni.
- Lokalno **11/11 ciljanih sintetičnih testov PASS**:9 mail/environment in2 primerjalnik; TypeScript in ciljani ESLint PASS. Dejanski Resend adapter je preverjen s prestreženim transportom: pravilen Preview auth header/sender/recipient/idempotency, brez prave pošte; manjkajoči Preview ključ ne sproži omrežja. To ni dokaz gostovane dostave. [CI46205714650](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46205714650), job141167812704: **SUCCESS,46 sintetičnih testov, TypeScript in vsi ciljani lint sklopi** na `a83720b9618090178cba84a2fe5218d5113d7838`, drevo `a22cc992e1fbae3e696df061eca30904ebd38feb`. Naslednji commit doda samo dokumentacijsko dokazilo, brez spremembe testirane kode.

## Konkretni preostali oviri

1. **Neodvisni testni ključ/dostop:** obstoječi Preview ključ v ju-tan-web-p0-test je `sensitive`; ciljani API read vrne `decrypted:false`, brez vrednosti. Povezovalnika Resend ni, dosegljivi brskalnik pa se iz [API Keys](https://resend.com/api-keys) preusmeri na prijavo. Zato ni mogoče varno prenesti obstoječega testnega ključa ali preveriti njegovih dovoljenj. Lastnik naj se prijavi v obstoječi račun; nato lahko pripravimo namenski ključ s **Sending access**, omejen na potrjeno testno domeno, brez rotacije produkcijskega ključa ali naročnine. Ključa ne pošiljaj v chat. Novi Vercel Preview zapisi naj bodo `CONTACT_PREVIEW_RESEND_API_KEY` (Secret) in `CONTACT_PREVIEW_EMAIL_FROM`, samo Preview, z odobrenim testnim prejemnikom. Enak sender/domain sam po sebi ni dokaz enakega ključa; potrebna je neodvisna provider identiteta/dovoljenje.
2. **Stare objave:** list vrne stare READY Preview deploymente, npr. `dpl_4fdhdZu9zQ86iyJUZX6wkvkxgSDH` z veje fix/pr93-readiness-security-test. [Vercel env spremembe veljajo za nove deploymente](https://vercel.com/docs/environment-variables), zato ohranjenih starih skrivnosti ne odstrani današnji PATCH. Nismo jih brisali, rotirali ključa ali objavljali nove različice. Lastnik mora posebej odobriti obravnavo starih Preview objav (inventar in odstranitev izpostavljenih snapshotov/ustrezen dostopni ukrep), ob ohranitvi Office in produkcije. Nov Preview deployment sam ne izbriše starih snapshotov. Do takrat zgodovinska izolacija ostaja nepotrjena.

**RESEND NO-GO za popolno operativno izolacijo:** prihodnji config obsegi in programska zaščita so popravljeni; Preview credential/provider test ter stare objave niso zaključeni. Ni bilo prave testne ali produkcijske pošte, deploya, mergea, brisanja, naročnine ali spremembe Office. Delo v tem nadaljevanju je omejeno na Resend; ostali P0 gate-i spodaj niso bili ponovno odpirani.

---

# Predhodno poročilo — Vercel pregled PR96, 29. 11. 2026

**VERCEL NO-GO. GLOBAL PRODUCTION NO-GO.** Ta razdelek je najnovejši; spodnja poročila ostajajo zgodovinska. Ista veja in [PR96](https://github.com/jurezaki-cloud/ju-tan-web/pull/96), izhodišče `94eb839e34c50e846b3c8d7a9500078693b219f0`. Nobenega mergea, novega deploymenta, rollbacka, spreminjanja produkcijskih nastavitev ali novih naročnin. Office, VPS, Ads in PR94 niso spremenjeni.

## Dejanska Vercel dokazila

Sanitiziran posnetek API metapodatkov in omejitve: [vercel-p0-2026-11-29.json](docs/evidence/vercel-p0-2026-11-29.json). Vrednosti skrivnosti niso vključene.

| Preverjanje | Dokaz in odločitev |
|---|---|
| Ekipa/paket/dostop | `ju-tan-studio`, `team_5X7MNLnGgm7FIEv1JLKVdpKe`; Git deployment context vrne plan `pro`. Auth user se ujema s potrjenim članom `OWNER`. Dostop do obeh obstoječih projektov uspešen. **PASS**. |
| Projekta | `ju-tan-web` / `prj_x1kQsWKu7jQAh3fouKiXue0hsJJN`; test `ju-tan-web-p0-test` / `prj_tcWXcm9JnJSdMuNLe14spPH9JlqA`. Oba Node24.x/Next.js. Vercel Authentication: prod projekt `all_except_custom_domains`, test `all`. To je zaščita dostopa, ne izolacija podatkov. |
| Produkcijski kontaktni env | DB, Blob token, encryption, worker, monitor in heartbeat: `sensitive`, Production-only. `CONTACT_DURABLE_INBOX` in prejemnik Production-only. Store ID in webhook public key tudi Preview; javna identifikatorja sama nista poverilnici. |
| Popolna izolacija | **FAIL**: produkcijski `RESEND_API_KEY` in `EMAIL_FROM` imata skupen Preview/Production zapis. Generični `DATABASE_URL` ima skupen Preview/Production obseg; `BLOB_READ_WRITE_TOKEN` tudi Development. Gre tudi za porabnike zunaj kontaktnega sklopa; niso bili spreminjani/dešifrirani. Ločeni zapisi ali cilji sami ne dokazujejo različnih vrednosti. |
| Testni projekt | Worker/encryption/Blob/Resend imajo ločene Preview/Production zapise; `CONTACT_DATABASE_URL` je skupen obema okoljema testnega projekta. Monitor je Preview-only; ni kontaktnega heartbeat/CRON_SECRET. Testni projekt zato ni dokaz popolne medokoljske izolacije ali produkcijske cron pripravljenosti. |
| Neon runtime | Ponovni ciljani read za `CONTACT_DATABASE_URL` vrne `type:sensitive`, `decrypted:false`, brez vrednosti. Lokalno ni kontaktnih/runtime poverilnic. **BLOCKED**: ni bilo SQL povezave z dejanskim runtime uporabnikom; least-privilege, cilj, shema in skladnost števcev niso potrjeni. Ne uporabljamo lastniške povezave kot nadomestila. |
| Produkcijski deployment | READY `dpl_87vC3NBdYSCCYMxJJUDJUGT4zsox`, SHA `ea601805814587580039ebd17d33ed7a713a8dbb`; alias API potrdi `ju-tan.com`. Kandidat PR96 ni deployed. |
| Cron in heartbeat | `*/5 * * * *`, kontaktni route `maxDuration=240`. Read-only Observability query `787402743`, 28.11.2026 21:30–23:30 UTC: **24×204, po1 v vsakem5-min intervalu; 1×401**. To je pozitiven dokaz rednega izvajanja in uspešne heartbeat poti po trenutni kodi, ne dokaz Neon pravic. Brez ročnega zagona workerja ali novih povpraševanj. Runtime-errors za tri kontaktne operativne poti zadnjih24h: nobenih zabeleženih napak; ne dokazuje odsotnosti vseh napak. |
| Rollback dostop | **PASS za pravice računa in razpoložljivost**: potrjeni OWNER na Pro lahko izvede Instant Rollback; cilj `dpl_7d3WZaxbUeX3BSFB59JRqx9SmqZp`, SHA `4ff42b6432954624c01cb707f8c0f4eec0784fe0`, ponovno READY/production in `isRollbackCandidate:true`. Mutacijski endpoint ni bil klican. |
| Rollback združljivost | Isti cron v viru ciljnega SHA, tombstone no-resend test že PASS. Pregledani env `updatedAt` so starejši od cilja, vendar to **ni dokaz identičnih zgodovinskih vrednosti**. Stari worker ne obnovi prazne Neon projekcije iz tombstonov; trenutni popravek Preview/health ni prisoten v rollback cilju. **BLOCKED** za popolno operativno potrditev. |

## Varno odpravljeni programski vrzeli

1. Preview je prej ob manjkajočem durable flagu lahko uporabil staro pošiljanje s skupnim Resend ključem. `contactEnvironmentAllowed` zdaj privzeto zapre intake, status, drain in health s503/no-store, preden pride do parsanja, SQL, Blob ali pošte. Izrecni `CONTACT_PREVIEW_ISOLATION_CONFIRMED=1` je dovoljen šele po lastnikovem pregledu in zahteva durable inbox ter kontaktno konfiguracijo. Ta flag je izjava operatorja, **ne avtomatski dokaz ločenosti**. Ne nastavljamo ga v Vercelu. Gostiteljske glave ga ne obidejo. Production vedenje je ohranjeno; lokalni razvoj brez Vercel hosted oznake ostane na voljo.
2. Prazna vrsta je prej lahko dala uspešen health/heartbeat brez ene same Neon poizvedbe. Health in drain zdaj preverita povezavo in pričakovane stolpce tabele/pogleda z dvema `SELECT ... WHERE false`, brez branja kontaktnih vrstic ali pisanja. Napaka vrne generični503; cron pošlje failure heartbeat. To preveri berljivost sheme, ne INSERT privilegija, skladnosti agregatov ali celotnega least-privilege profila. Read-only operatorski pregled ostaja obvezen.

Lokalno: **8/8 sintetičnih testov PASS** (5 environment/handler/projection +3 cron), TypeScript in ciljani ESLint PASS. Testi vključujejo dejanske handlerje, zavrnitev pred stranskimi učinki in Neon failure brez razkritja napake. [CI46203290113](https://github.com/jurezaki-cloud/ju-tan-web/actions/runs/46203290113), job141160134333: **SUCCESS, 41/41 sintetičnih testov**, TypeScript in oba ciljana ESLint sklopa, brez produkcijskih skrivnosti. Programski commit `3c3050843faec4a55e47779241a115693ba8ef48`, preverjeno drevo `fbdc0a3bad95ef139c78abf5d355d9c484722102`. Naslednji commit dopolni samo dokumentacijska dokazila; testirana koda ostane ista. Po pushu read-only seznam obeh Vercel projektov od28.11.23:32UTC vrne0 novih deploymentov. Nespremenjeni browser/Ads/GA4/alarmni testi niso ponavljani.

## Stroški in omejitve obstoječega Pro

- Potrjen obstoječi Pro in en potrjen OWNER; noben član, add-on ali naročnina ni dodana. Javni [Pro cenik](https://vercel.com/docs/plans/pro-plan) navaja20 USD/mesec, en deploy seat in20 USD mesečnega usage kredita; dodatna poraba in add-oni se zaračunajo posebej. To ni potrditev konkretnega končnega računa ali odsotnosti obstoječih add-onov.
- [Cron omejitve](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing): Pro100 cronov/projekt, najmanj1min. Obstoječa dva crona sta pod omejitvijo; kontaktni5min pomeni288 zagonov/dan oziroma8640 v30dneh. Cron nima ločene naročnine, porablja Functions in povezane storitve.
- [Functions omejitve](https://vercel.com/docs/functions/limitations): s Fluid Compute Pro privzeto300s, običajni maksimum800s. Naš240s limit je nižji; dejanski deployment compute/memory način v vrnjenem API ni bil izpostavljen. Stroški so odvisni od aktivnega CPU, pomnilnika, Blob operacij/hrambe, prenosa in Neon porabe. Worker pregleduje zgodovinske zapise; ob rasti arhiva raste število branj. Ocena8640 zagonov ni zagotovilo stroška0.
- Billing API: sedem uspešnih dnevnih oken z dejansko vrnjenim obdobjem **21.11.08:00–28.11.08:00 UTC**; vsota **1,248448 USD billed / 5,915131 USD effective**, za **celotno ekipo**, ne le kontaktni worker. Gre za dve različni metriki, ne dva dodatna računa. Začetek meseca je vrnil `costs_not_found`, večji zahtevki pa presežen odziv; zato ne podajamo celomesečnega seštevka ali izmišljene napovedi.
- Dejanski spend limit, pause action in add-oni niso vidni v pregledanem team API. Lastnik mora samo pregledati Billing/Usage; brez spremembe samodejnega ustavljanja, ki bi lahko prizadela druge projekte. Pričakovan osnovni strošek ob nespremenjenem enem seatu je20 USD/mesec **plus** morebitni add-oni/on-demand; preverjeno omejenega dodatnega stroška ni mogoče obljubiti.

## Točna ročna preverjanja lastnika

Vsi spodnji koraki so pregled, ne odobritev sprememb ali deploya. V dokazila zapiši samo PASS/FAIL, obseg, datum in neobčutljive identitete. Ne kopiraj ključev ali ping URL.

1. [Produkcijski projekt](https://vercel.com/ju-tan-studio/ju-tan-web) → Settings → Environment Variables: filtriraj Production, nato Preview in morebitne branch overrides. Za kontaktne ključe pričakujemo različne runtime poverilnice, Neon cilj, zasebni Blob store in testnega prejemnika. Posebej označi skupni `RESEND_API_KEY`. [Testni projekt](https://vercel.com/ju-tan-studio/ju-tan-web-p0-test) → isti pregled; njegov skupni DB pomeni, da Preview in Production nista neodvisna. **Ne nastavi opt-in flaga pred dokazom izolacije in ne spreminjaj generičnih Office env v tej nalogi.** Popravki obsegov/ključev potrebujejo ločeno odobritev in inventar porabnikov; ne aktivirajo se na že obstoječem deploymentu.
2. [Ekipa](https://vercel.com/ju-tan-studio) → Settings → Security → **Separate Production Secret Values / Require Separate Values**: zabeleži trenutno stanje. Pričakovano je uveljavljeno ločevanje za relevantne ključe. Če je izključeno, pripravi predlog spremembe; ne vklapljaj ga za celotno ekipo brez odobritve. Vercel Secret vrednosti se po shranitvi ne berejo nazaj; ne znižuj njihovega tipa zaradi izvoza ([dokumentacija](https://vercel.com/docs/environment-variables/sensitive-environment-variables)). Primerjalnik v repozitoriju uporabi samo z že obstoječima zasebnima izvornima konfiguracijama, nikoli z vrednostmi v chatu/CI.
3. [Neon konzola](https://console.neon.tech) → projekt `wandering-meadow-52429930` / `ju-tan-contact-prod` → Connect: potrdi predvideni branch/database in **isti omejeni runtime role**, ki ga uporablja deployment. V varnem lokalnem procesu uporabi obstoječi credential iz lastnikovega secret managerja, `CONTACT_EXPECTED_DB_HOST` in `CONTACT_EXPECTED_DB_NAME`; zaženi `node --require ./tests/server-only.cjs --import tsx scripts/contact-runtime-readonly.ts`. SQL izvaja BEGIN READ ONLY/ROLLBACK. Pričakovano: TLS, pravilna tabela/pogled, SELECT/INSERT dovoljeno, UPDATE/DELETE/TRUNCATE/CREATE/ownership/admin membership odsotno; duplicate_intents0. Primerjaj agregat z receipt/daily evidenco brez novih produkcijskih oddaj. Če runtime credential ni na voljo, ostane BLOCKED; ne rotiraj ga samo za ta pregled.
4. [Projekt](https://vercel.com/ju-tan-studio/ju-tan-web) → Settings → Cron Jobs: preveri `/api/cron/contact-worker`, `*/5 * * * *`, **Disable Cron Jobs** ni vključeno, zadnji statusi uspešni. Ne klikaj Run in ne spreminjaj Office crona. [Healthchecks](https://healthchecks.io/checks/) → obstoječi kontaktni check → Schedule: Period300s, Grace300s, aktivna obstoječa email integracija; Account/Billing potrdi dejanski paket brez nadgradnje. Vercel204 ne dokazuje nastavitev period/grace/paket Healthchecks.
5. [Rollback cilj](https://vercel.com/ju-tan-studio/ju-tan-web/7d3WZaxbUeX3BSFB59JRqx9SmqZp) → primerjaj z aktualnim deploymentom: isti kontaktni DB/private Blob/encryption/receipts, worker/cron/monitor ključi, durable flag, mail sender/recipient in heartbeat. Dokaz pridobi iz lastnikove zgodovine konfiguracije; današnji env seznam ne zadošča. OWNER pravica je potrjena; v Project Overview → Instant Rollback lahko pregledaš izbor in **zapreš brez Confirm Rollback**. [Vercel opozarja](https://vercel.com/docs/instant-rollback), da rollback uporabi staro konfiguracijo in cron definicije; današnje env spremembe se ne prenesejo. Ohrani Neon projekcijo in tombstone; stare PII kopije ne obnavljaj. Sprejeti je treba tudi izgubo novih Preview/health varovalk in SEO sprememb po cilju.
6. [Ekipa](https://vercel.com/ju-tan-studio) → Settings → Billing / Spend Management in Usage: preveri Pro, dejanski billing cycle, seats, add-ons, usage kredit, opozorila in morebitni pause threshold. Pričakovano: lastnik pozna zgornjo mejo/alarme in noben nov strošek ni aktiviran. Samodejnega ustavljanja cele ekipe ne spreminjaj v tej nalogi.

**VERCEL NO-GO:** potrjeni so Pro/OWNER, oba projekta, trenutni deployment, redno izvajanje crona ter rollback pravica/kandidat. Odprti ostajajo popolna izolacija (znani skupni obsegi), runtime Neon/pravice/projekcija, zgodovinska rollback env združljivost in lastnikov pregled spend nastavitev. Novi programski varovalki še nista deployed.

**GLOBAL PRODUCTION NO-GO:** poleg navedenega ostajajo Healthchecks account period/grace/paket, GA4 ročne nastavitve in operativna aktivacija retencije z odgovorno osebo ter obravnavo poštnih/backup kopij iz spodnjega poročila. Brez končne odobritve ni mergea ali deploya.

---

# Predhodno poročilo — retencija PR96, 29. 11. 2026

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




