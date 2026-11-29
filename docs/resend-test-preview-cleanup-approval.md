# Izvedeno — vseh pet odobrenih testnih Preview objav odstranjenih

29. 11. 2026: lastnik je ob prikazanem spodnjem seznamu naročil »ostrani ce ne rabimo«. Preverjeno: brez rollback kandidatov, lastnih domen ali CI odvisnosti; stare PR93 testne objave niso potrebne za trenutni PR96. Odstranjenih natanko pet spodnjih ID-jev, pri vsakem je Vercel prikazal 1 dan Recently Deleted recovery. Brez purge.

API potrdi samo še en ohranjen CANCELED Production zapis v testnem projektu. Vseh pet URL-jev in branch alias: HTTP404. Produkcija, 48 rollback kandidatov, v2, testni ključi in shrambe ostajajo ohranjeni. [Dokaz izvedbe](evidence/resend-test-preview-cleanup-executed-2026-11-29.json). Starih Preview ne obnovi brez pregleda izolacije. Spodnji predlog je zgodovinski zapis pred odobritvijo in izvedbo.

---

# Preostale testne Preview objave — seznam za ločeno odobritev

Datum: 2026-11-29 08:32:25 UTC. Isti PR #96; projekt `ju-tan-web-p0-test` (`prj_tcWXcm9JnJSdMuNLe14spPH9JlqA`).

Prvotni seznam 230 objav glavnega projekta je izvršen in preverjen. Spodnjih pet objav je bilo iz njega izrecno izključenih in **ni odstranjenih**. Vercel vrne njihove metapodatke, ne zgodovinske vrednosti `RESEND_API_KEY`; sensitive trenutnih zapisov ni mogoče dešifrirati. Različni ID-ji env zapisov ali ime testnega ključa sami ne dokazujejo vsebine starih snapshotov. Ne trdimo, da vsebujejo produkcijski ključ; njegova odsotnost ni dokazana.

## Konkretno dejanje za odobritev

Odobritev odstranitve **samo spodnjih petih READY Preview deploymentov** prek Vercelovega običajnega Delete Deployment, ob preverjeni možnosti Recently Deleted recovery. Brez purge, novega deploymenta, brisanja projekta, podatkovnih shramb ali rotacije kateregakoli ključa. S tem prenehajo delovati stari testni URL-ji; zgodovinske vrednosti se ne prepisujejo. To ni odobritev spremembe Production scope testnega projekta.

| Deployment | SHA | Nastanek UTC | URL |
|---|---|---|---|
| [dpl_EruCGXiT3KHfevarddKnWMvzSCET](https://vercel.com/ju-tan-studio/ju-tan-web-p0-test/EruCGXiT3KHfevarddKnWMvzSCET) | `09b527f7e7065d7c380b3212726aaa7f6ac0699c` | 2026-11-27T19:48:20.211Z | [testni naslov](https://ju-tan-web-p0-test-75erv2jqb-ju-tan-studio.vercel.app) |
| [dpl_3NtzHqE6nQD9P3JQvnGS48hdTpqv](https://vercel.com/ju-tan-studio/ju-tan-web-p0-test/3NtzHqE6nQD9P3JQvnGS48hdTpqv) | `09b527f7e7065d7c380b3212726aaa7f6ac0699c` | 2026-11-27T19:39:41.005Z | [testni naslov](https://ju-tan-web-p0-test-n1wnyo7zk-ju-tan-studio.vercel.app) |
| [dpl_7BAovkMkaXPcdEDHgLhK465dcyap](https://vercel.com/ju-tan-studio/ju-tan-web-p0-test/7BAovkMkaXPcdEDHgLhK465dcyap) | `09b527f7e7065d7c380b3212726aaa7f6ac0699c` | 2026-11-27T19:34:25.590Z | [testni naslov](https://ju-tan-web-p0-test-3rn9hkf3d-ju-tan-studio.vercel.app) |
| [dpl_1qMaZYSzW7L8CLH2nmJ8rC4abms5](https://vercel.com/ju-tan-studio/ju-tan-web-p0-test/1qMaZYSzW7L8CLH2nmJ8rC4abms5) | `09b527f7e7065d7c380b3212726aaa7f6ac0699c` | 2026-11-27T19:20:51.947Z | [testni naslov](https://ju-tan-web-p0-test-7duf9jdu5-ju-tan-studio.vercel.app) |
| [dpl_73r5dk2gGPJRjcvtoHuMGtxauHe5](https://vercel.com/ju-tan-studio/ju-tan-web-p0-test/73r5dk2gGPJRjcvtoHuMGtxauHe5) | `b686b3100af8513d305e2060d560d3508fbffdc0` | 2026-11-27T17:42:45.878Z | [testni naslov](https://ju-tan-web-p0-test-5slwxutqp-ju-tan-studio.vercel.app) |

Ohrani preklicano/neobjavljeno Production objavo `dpl_7A1EVCpxTnrmWQMeECoTNDrHvHkh` (CANCELED), vseh 54 Production glavnega projekta in vseh 48 rollback kandidatov. Ohrani novi `ju-tan-pr96-preview-v2`, produkcijske ključe, Office, Neon/Blob in vse ostale projekte.

Lastnikov odgovor za ta točen obseg: **»Odobravam odstranitev petih testnih Preview objav s seznama docs/resend-test-preview-cleanup-approval.md.«**

Po odobritvi: osveži inventar in primerjaj pet ID-jev, Preview ter odsotnost rollback zastavice; pri vsakem preveri potrditveno okno in recovery; odstrani samo ujemajoče se objave; preveri odsotnost vseh petih v API, HTTP 404/410 in ohranitev vseh izključitev. Če ni obnovitve, se pred nepovratnim purge ustavi. Noben nov testni deployment ni odobren. Alternativa odstranitvi je verodostojen zasebni dokaz, da vsi snapshoti uporabljajo izključno testno poverilnico, brez razkrivanja vrednosti v poročilu.
