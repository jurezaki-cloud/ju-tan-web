# PR96 — odobreni seznam 230 starih Preview objav, izvedeno

Datum: 29. 11. 2026 (Europe/Ljubljana). **IZVEDENO: vseh 230 objav odstranjenih in HTTP404 potrjen.** [Končni dokaz](evidence/resend-preview-cleanup-executed-2026-11-29.json). Spodnji prvotni predlog je zgodovinski zapis točnega odobrenega obsega; ne zahteva ponovne odobritve teh 230 ID-jev. Vseh 54 Production, 48 rollback kandidatov in 6 izključenih testnih objav je ohranjenih.

Obseg: ekipa ju-tan-studio, projekt ju-tan-web (`prj_x1kQsWKu7jQAh3fouKiXue0hsJJN`). Celoten inventar: 284 objav v treh straneh; ločen testni projekt: 6 objav. Spodaj je vseh **230** kandidatov (213 READY, 17 ERROR), ne samo vzorec. Vseh 230 ima target=null (Preview), rollback=false in nastanek pred odstranitvijo skupnega Preview obsega produkcijskega Resenda. Pregled aliasov vseh kandidatov je uspel: skupaj 37 aliasov, samo *.vercel.app; brez lastnih domen. Noben kandidat ni z veje PR94 (`feature/seo-growth-20261128`).

**To je konservativen seznam potencialno izpostavljenih snapshotov.** API podrobnosti ne vrača zgodovinskih vrednosti okolja; prisotnost istega produkcijskega ključa v vsakem snapshotu ni neposredno dokazana. ERROR ni dokaz aktivne pošiljajoče aplikacije. Odstranitev je predlagana za vse stare Preview artefakte zaradi negotovosti stare konfiguracije. [Vercel potrjuje, da spremembe okolja ne posodobijo prejšnjih objav](https://vercel.com/docs/environment-variables/managing-environment-variables).

## Ohranjeno in izključeno

Vseh **54 Production** objav glavnega projekta, od tega **48 rollback kandidatov**, ter vseh **6** objav ločenega ju-tan-web-p0-test. Celoten seznam ohranjenih ID-jev je v [JSON dokazilu](evidence/resend-preview-cleanup-2026-11-29.json). Živa produkcija `dpl_87vC3NBdYSCCYMxJJUDJUGT4zsox` in rollback `dpl_7d3WZaxbUeX3BSFB59JRqx9SmqZp` ostaneta nedotaknjena. Office storitve, baze, Blob, SMTP, ključi in drugi projekti niso cilji odstranitve. Stare testne objave ohranimo; njihova zgodovinska različnost ključev ni dokazana z metapodatki. Novi ključ v2 ostane shranjen v Preview. Noben produkcijski ključ se ne prekliče.

## Izvedba šele po potrditvi tega seznama

1. Lastnik pregleda točen seznam spodaj in izrecno odobri teh 230 ID-jev. Pred odobritvijo ni DELETE klicev. Izbrišejo se celotni zgodovinski Preview artefakti in njihove Preview poti; vsebina teh testnih povezav ne bo več na voljo. Produkcijski Office ostane ohranjen.
2. Tik pred vsako odstranitvijo ponovno preberi podrobnosti, target, projekt, rollback zastavico in aliase. Ustavi ob spremembi ID-ja/projekta/targeta, rollback statusa, produkcijski ali lastni domeni, veji PR94 ali če ni mogoče zanesljivo potrditi vseh varovalk. Nikoli ne briši po samem imenu veje ali wildcardu. Ne uporabljaj project pause, globalne retention politike ali team nastavitev.
3. Uporabi posamezni Deployment → ⋯ → Delete v [ju-tan-web Deployments](https://vercel.com/ju-tan-studio/ju-tan-web/deployments) oziroma Vercel delete-deployment API z natančnim odobrenim ID-jem in teamId. Brez redeploy/promote/rollback. [Upravljanje objav](https://vercel.com/docs/deployments/managing-deployments).
4. Po vsakem dejanju potrdi odsotnost prek API; po sklopu ponovno paginiraj oba projekta. Preveri ohranjene ID-je, živi alias ju-tan.com, 48 rollback kandidatov, v2 in Production-only obsega. Zabeleži vsako uspešno/nespelo odstranitev; ob odstopanju ustavi. Ne kliči kontaktnih POST/worker poti.
5. Brisanje zapre stare artefakte; samo po sebi ne dokazuje zgodovinske izolacije ohranjenega testnega projekta ali hosted dostave nove kode. Njegove stare Preview snapshot-e je treba ločeno varno potrditi ali predložiti dodaten točen predlog; trenutna odobritev jih ne zajema.

Začasna zaščita z avtentikacijo omeji dostop, ne odstrani produkcijskega ključa iz snapshotov. Odstranitev samo aliasa tudi ne zapre unikatnega deployment URL-ja. Zato takih ukrepov ne označujemo kot dokončano izolacijo.

## Točen seznam za odobritev

| # | Deployment ID / URL | Stanje | Veja | SHA | Aliasi |
|---|---|---|---|---|---|
| 1 | [dpl_4fdhdZu9zQ86iyJUZX6wkvkxgSDH](https://ju-tan-fxl0lun69-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 2e0697b79cc25982f65aa7ae85dc1c029eb74159 | ju-tan-web-git-fix-pr93-readiness-security-test-ju-tan-studio.vercel.app |
| 2 | [dpl_EBCGqo4ZBSi2qBxnxes43hDYPfy2](https://ju-tan-riqz3ru9e-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 318306a67f9b7a2fa3cc703990bb1f7f52e8be7b | — |
| 3 | [dpl_GiYZ9WGqZRHDs6bXku1JJCBswWZi](https://ju-tan-1d3z4dhi5-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 0c7599d4bd1440f0789b0b9290b82fd1b349f8f5 | — |
| 4 | [dpl_6L3yraET7QdG4S5tm1qVtdNxYFXX](https://ju-tan-2d4wy981k-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | b8ac7470b1e31298755734f4dec2bf7c8f1f7cf7 | — |
| 5 | [dpl_FzjS6hGGE949chtKbh7S1PSthoms](https://ju-tan-2i9meey4s-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 1418c12d21221427e65315c49c0a6f1e8e6ccd1b | — |
| 6 | [dpl_DJWkym7a7puwaYWtirSBRCH3JvQY](https://ju-tan-ibf0pdbtz-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 6583cdd2d461b7ed9fc703bf68d3ffc53d9afd21 | — |
| 7 | [dpl_FvwZ5yyVFRCzJxnNK92pWmsWez6b](https://ju-tan-cgl7r6y5z-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | f4b0072b6ac11a5ab1a45105402937bf1c7330fd | — |
| 8 | [dpl_3GnZbiMJBe5oUCFrfnxGVwqtAV9w](https://ju-tan-8feodm78e-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 1fd90001fc3cf32d0b01d6941853868c1be9d1a8 | — |
| 9 | [dpl_617py1PrAg94ntxCtebXJ9gbP8DA](https://ju-tan-cmlqw9841-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | f6f164ac8f3b35514af80131847bb955c1ebdeb4 | — |
| 10 | [dpl_73cBMpHTJx5gS5m98Hdq9oJnYosF](https://ju-tan-codebd8fk-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 8ee2f869ac13120bf699f81c2615fc85d62a84df | — |
| 11 | [dpl_9WTA5Dfi4FHGRSXuExa5NN8KMNWe](https://ju-tan-98lk4x0qs-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | f03e8b5a5509805c222eade0d685caa6adb22f7e | — |
| 12 | [dpl_8AkLZ198A1n4pF6aZUstx9ZBMmjF](https://ju-tan-770qa6wr8-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 9b3939cd0b9152fb41da096c8dc360d8171f7bc8 | — |
| 13 | [dpl_9ptnpj9uCvA6zD39EQ493UaY7bYa](https://ju-tan-51jteifwp-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 24f626ec99fc15f4ed54744608398cde19f80bee | — |
| 14 | [dpl_YCBNfPivVpfTgSnBo7piK4pRWqfZ](https://ju-tan-mkzbmnrwx-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 8d83f42a5389a551a31d7b5614a67421b30883a3 | — |
| 15 | [dpl_3tg1ZXAYDJEzzwmMTzXWh6Zn4Z8E](https://ju-tan-mcpt09lz2-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 27cf32fa3eca63f1967c2f164ed9ca34520b31e8 | — |
| 16 | [dpl_FRRkE72vRegVWmBfq5T1Ls9ryWba](https://ju-tan-qaadzza99-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 53f91d761b9e6ce04db203a9525c5b966dc236a3 | — |
| 17 | [dpl_43gTfCw6CK838gcNGutr5dq7qBKp](https://ju-tan-ot5txy5yi-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | ee3cdc4dcae6ce8099eed22c50454aa7410abf39 | — |
| 18 | [dpl_FPNWPvAcJnYWenDbMmYiVRbQmDKa](https://ju-tan-p4a4idzkj-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 5d19ae7b07cd5ea49ad895be149355757a015952 | — |
| 19 | [dpl_28hwavpubQdStZmpsDPmZSXKXkPa](https://ju-tan-r9m66887p-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | bfd54f03f6db8fe8c0f616eba5af0c9de57ce09b | — |
| 20 | [dpl_9yqnvH6r2LbrFepzqqWuLmeCvcTk](https://ju-tan-3bd8xb5s5-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | d0cdbd2f1ba13a0b466b456277812f672bb12fb0 | — |
| 21 | [dpl_H23t4RDyz8v3G1UnKvbdvuxs2jJV](https://ju-tan-cnfscs2nm-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | dfabacdff952e7c280ada835350f311965c14f27 | — |
| 22 | [dpl_8NJKwVJFQquJJ9DZngUYNRwXY8a7](https://ju-tan-ijrqs3r9t-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 17157795b6c0c6dd42c0e262c3516990231c7a8b | — |
| 23 | [dpl_5dNd7eEBUKqkJ2jMR6ZK93PvM8KC](https://ju-tan-qfkgsiyst-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 9a250443683ea8519927736aca9b0672d6c96c0a | — |
| 24 | [dpl_9c59T85gYHoCBkXMZBctcUuJGD9Y](https://ju-tan-40o7c153q-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | e7e745751e93aa8e36cb06cc7d2711cf09399b44 | — |
| 25 | [dpl_CVzqqwQ4nZnPEx87sgyu9vUijqKN](https://ju-tan-2egidlizv-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | 2cc06693eaf60b71567226fe0f94e62e455d0562 | — |
| 26 | [dpl_4wcBXZGMhwqKryerkrVSspUPonr2](https://ju-tan-6hazzswwf-ju-tan-studio.vercel.app) | READY | fix/pr93-readiness-security-test | eb4af540f0c1ca6a1e83bef32beaf738c2c788ce | — |
| 27 | [dpl_5DgovTbFqJbaJw4Re7ZLcNn8cVSk](https://ju-tan-91fpgadth-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | 2e889bb729f03ca092572a982f5f3eaff4519855 | ju-tan-web-git-fix-google-ads-conversion-t-19cb07-ju-tan-studio.vercel.app |
| 28 | [dpl_43YcsWUEdX6vdjN8s91DB2NH8u52](https://ju-tan-nfvplgzd9-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | f2acfdae949c3c66f24ffac6a35c7f4aa795851e | — |
| 29 | [dpl_HDkwK5hNjJxBJesP3iFApvBwgdE4](https://ju-tan-coj42r19a-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | d3d583ce5b0f2c4b615b45c58a9b3dda0176e0a7 | — |
| 30 | [dpl_6rXTTcVtdSUaAvDLtXo2Dsg9uAwf](https://ju-tan-jf2tmbugr-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | c661bfcfde0a1f0c74b63a66d9b464f25ac5d981 | — |
| 31 | [dpl_5YZ8NY723CLat64MMsxUvZsYNAcv](https://ju-tan-67z38cy4e-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | d517b3a85e7347560c9778293cf56052ccb38cb2 | — |
| 32 | [dpl_8BqGWjvAikx9u7DkQyHaTr322Twu](https://ju-tan-3bgv48229-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | 8ea382507e8a8b506e7e0f3362bd95d91882693f | — |
| 33 | [dpl_E1yCXAcUgENr1ai1G12FkH1p13hb](https://ju-tan-7z54y0zcn-ju-tan-studio.vercel.app) | ERROR | fix/google-ads-conversion-tracking-p0 | 2269fb07bd68962f1432091396451372cd6d4ad6 | — |
| 34 | [dpl_4ZEkRbz3UGzpVVP3ffk25StPKFe5](https://ju-tan-ln9ia4ewo-ju-tan-studio.vercel.app) | ERROR | fix/google-ads-conversion-tracking-p0 | f9e533d4f61fa1d16400784e6f5e977c111f9907 | — |
| 35 | [dpl_4MX5ETLNfJPbeEHaQjPRxsYo4vsJ](https://ju-tan-q54io7t9q-ju-tan-studio.vercel.app) | ERROR | fix/google-ads-conversion-tracking-p0 | 9679c30b73bdf098e4cc4ceacaa74ac958779e92 | — |
| 36 | [dpl_EY1RPQGV5kxHjXjQvLkxrh67t27q](https://ju-tan-cu6ybdkag-ju-tan-studio.vercel.app) | ERROR | fix/google-ads-conversion-tracking-p0 | 3e4d409d5b9b7cd73c19ec43fd6608b4f65ec335 | — |
| 37 | [dpl_58fNysytjipVGCM3dXGDfmBzn8ud](https://ju-tan-930lrqmhm-ju-tan-studio.vercel.app) | ERROR | fix/google-ads-conversion-tracking-p0 | dfe2b4aa4c32a5ccd3afdffcdc4e8950a6770d44 | — |
| 38 | [dpl_5wVJbZPyc5sCgSSeYsrb3AZ1J6hC](https://ju-tan-dmba46ae1-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | 849efd25451f6d6bfa0216c3c440b3e492d9cb74 | — |
| 39 | [dpl_Bs8d2zi8EkNTxQtdM7khL6ut13cN](https://ju-tan-50jevzsfy-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | 934f419275cca198774b41fbd0fdc7ae87282f99 | — |
| 40 | [dpl_BgrM31g7tL4NoSPTBu4ibNY3UkMz](https://ju-tan-fzucqzowb-ju-tan-studio.vercel.app) | ERROR | fix/google-ads-conversion-tracking-p0 | 55d21a478d4708d714537ec331f3d772393bdbd3 | — |
| 41 | [dpl_FbhVhu1zYRMeYK8Wrg1qaJ9XTWbD](https://ju-tan-r8eadi9vo-ju-tan-studio.vercel.app) | ERROR | fix/google-ads-conversion-tracking-p0 | 31ad83a8cc1b9ec68bc345dc491b839ca9d3668e | — |
| 42 | [dpl_AJy4sHVFLNUmK1hc5CxJtVKMDmaH](https://ju-tan-yr17dpzb1-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | 0c5ac0c5a6d1cffcf6f1e1b8fb0b5225703f5acf | — |
| 43 | [dpl_2BNVh3peWdx4GpDtSvmGGrPe22US](https://ju-tan-5wwear0g4-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | 61ebdb3e8e982e6871544a9c60601a559da3c120 | — |
| 44 | [dpl_BREBNudc4faXbJYj4Yk4nSPzqFRr](https://ju-tan-4kwq5i1qf-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | 9c17cbaf4e51270a3eb24339e19742c3aef9ce64 | — |
| 45 | [dpl_7DGAXmv3d2f9PPXXnj9zS8pbgqgB](https://ju-tan-6kyprttfv-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | df3be04b8c36fb11db430130de29e122cf1bdbe3 | — |
| 46 | [dpl_CA3fzKFSrvoXGzj21dgCnRRcDnmg](https://ju-tan-ox03ljtdu-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | c505e8f50c9e6d4b4ac0b0f21f241aacd64ba7e4 | — |
| 47 | [dpl_Xm1dMG8mX3eXKoEf26qa5id9LUsS](https://ju-tan-dwn39ara8-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | 5c5686a80262fc5b5bd04f62c941e9ee021f7bb4 | — |
| 48 | [dpl_BfUNc9DPqd4ZCcyLqpcjRMuD5zLN](https://ju-tan-m7kzd5wcq-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | 91eaaccbccc2cac8dac46d62af115529a3d16910 | — |
| 49 | [dpl_HJtn3vefHMXxkW3LaEUQMVSenS6e](https://ju-tan-hmsnc7ooi-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | 8f066bfe09c75c3f5f67c1b040646ff0f5389782 | — |
| 50 | [dpl_7wK13Jv9dT3eBjf6B3uiGEN7mcYB](https://ju-tan-6ufnv9rht-ju-tan-studio.vercel.app) | ERROR | fix/google-ads-conversion-tracking-p0 | 113f7e9d66a8466615ef32858310917b6764650f | — |
| 51 | [dpl_2gxm3LGPPDKjqdSUUUnbMYEagHGr](https://ju-tan-nncccutsn-ju-tan-studio.vercel.app) | ERROR | fix/google-ads-conversion-tracking-p0 | 9362253f7f7bcf34c1c5d9737aed977a57d984bb | — |
| 52 | [dpl_APTGktaQm8qtkCwS5WeyV34RrgYy](https://ju-tan-japptik3h-ju-tan-studio.vercel.app) | READY | fix/google-ads-conversion-tracking-p0 | e7814fe6bd7c0499831c607e9afde181ced83b99 | — |
| 53 | [dpl_DtNFkpKAFAnjp5FojCvRALBPRqBQ](https://ju-tan-dqvxqr3sb-ju-tan-studio.vercel.app) | READY | perf/mobile-lighthouse-20261120 | 59ec838411db472f694f340cb61786e46123c2e1 | ju-tan-web-git-perf-mobile-lighthouse-20261120-ju-tan-studio.vercel.app |
| 54 | [dpl_FhkRGh37MBfgviQf1Cc11jKwGGvE](https://ju-tan-32hi8r2vf-ju-tan-studio.vercel.app) | READY | perf/mobile-lighthouse-20261120 | 1371f5d06638e0f1e971097657e7c87076db345c | — |
| 55 | [dpl_buch1joyqxrihxk9YCgvpsRDY7ub](https://ju-tan-9jg8d6jd1-ju-tan-studio.vercel.app) | READY | experiment/mobile-references-content-visibility-20261120 | f7341ebe851f8f87dc0eca97bf85e89e99d97af8 | ju-tan-web-git-experiment-mobile-reference-b765ec-ju-tan-studio.vercel.app |
| 56 | [dpl_477d7PPW4aLjp3Eoz9KeT4qTWDhP](https://ju-tan-edl54e85k-ju-tan-studio.vercel.app) | READY | experiment/mobile-split-admin-css-20261120 | 4da157514fa235239bad49cc10b0abbceb3f90bb | ju-tan-web-git-experiment-mobile-split-adm-1718ea-ju-tan-studio.vercel.app |
| 57 | [dpl_HAjChRxogqogzhd866sKf7HAreZU](https://ju-tan-hn5twy53x-ju-tan-studio.vercel.app) | READY | experiment/mobile-split-admin-css-20261120 | db29da9389e2957e0e42cb7c29b255172e65f8fc | — |
| 58 | [dpl_4bKN7fKRQjrKB6MHL5HDaFnHDb96](https://ju-tan-corauiam5-ju-tan-studio.vercel.app) | READY | experiment/mobile-split-admin-css-20261120 | d75b32c55a7b5d7ce1e7a4d87f76d706999cd7d9 | — |
| 59 | [dpl_9cJBKC4fTbCaSAsKJUbjij9eTaEh](https://ju-tan-1dhnb2o2y-ju-tan-studio.vercel.app) | READY | experiment/mobile-remove-unused-shadcn-css-20261120 | 5ee42d81d6fbf605c87b77aca3eb370ec583514a | ju-tan-web-git-experiment-mobile-remove-un-8a46f0-ju-tan-studio.vercel.app |
| 60 | [dpl_EPjjV2CKzrvx5n4u4czro41u1xbG](https://ju-tan-ipzvvz5jt-ju-tan-studio.vercel.app) | READY | experiment/mobile-font-preload-20261120 | ae10681977635d20d7d1c3cf08565b03d89f83b9 | ju-tan-web-git-experiment-mobile-font-prel-d119e3-ju-tan-studio.vercel.app |
| 61 | [dpl_AuAp72YKuQgh4w3UR9reF7EGjvXh](https://ju-tan-p30k7f8o8-ju-tan-studio.vercel.app) | READY | experiment/mobile-prefetch-20261120 | 0d23e438e3db0a55245ea241e3f5b0c2d9207a4d | ju-tan-web-git-experiment-mobile-prefetch-f9efe7-ju-tan-studio.vercel.app |
| 62 | [dpl_63dXd5rWZ7sJMmmRD18oZj1wsYKP](https://ju-tan-g88eztjs2-ju-tan-studio.vercel.app) | READY | experiment/css-source-scope-20261120 | d764251cd2dbf4ab752928f0125487dd537fe833 | ju-tan-web-git-experiment-css-source-scope-050a96-ju-tan-studio.vercel.app |
| 63 | [dpl_BUVb1Wvp76EchDY3AXeaJAEv7bAF](https://ju-tan-c1kejiau3-ju-tan-studio.vercel.app) | READY | experiment/mobile-inline-css-20261120 | f812208d50de86860779de80857c336501ae1252 | ju-tan-web-git-experiment-mobile-inline-cs-d99649-ju-tan-studio.vercel.app |
| 64 | [dpl_5UDKSRzeogc7Q6rwrHWkpxkdhubs](https://ju-tan-4qmpuede7-ju-tan-studio.vercel.app) | READY | perf/mobile-lighthouse-20261120 | 300b413e4c761bd84e27cd476d262e0a7c574e3c | — |
| 65 | [dpl_2pckRbGb7deYDHQk66cPbctvcfBy](https://ju-tan-nzmgd2svq-ju-tan-studio.vercel.app) | READY | perf/mobile-lighthouse-20261120 | e7543ab45f694bcf5c739765b58974741e730bb4 | — |
| 66 | [dpl_J5XWzBjQno6sHAky4fbNWtRRQMAt](https://ju-tan-jsahs5yss-ju-tan-studio.vercel.app) | READY | perf/mobile-lighthouse-20261120 | baeafe226a0f95319fa5e3f9e8fa5411055e6e60 | — |
| 67 | [dpl_8ss1UmTRiAdVb4u55qK2gmJWaBxJ](https://ju-tan-bv501udmt-ju-tan-studio.vercel.app) | READY | perf/mobile-lighthouse-20261120 | cf8f22ba16971588598902346063e19619669434 | — |
| 68 | [dpl_Dv3QmPcGSjjeHEVYkomxsRS4o1Ji](https://ju-tan-b0o2xtbnx-ju-tan-studio.vercel.app) | READY | perf/mobile-lighthouse-20261120 | 12b99ffac68c442c02df644f483a774cbce1580f | — |
| 69 | [dpl_9au9mHud66hL2EVjQSwPSk77gnEq](https://ju-tan-o53i552fo-ju-tan-studio.vercel.app) | READY | perf/mobile-lighthouse-20261120 | a13b00647850b09fd60df49fcf258e0091ea9b3b | — |
| 70 | [dpl_9Fsvffk5zaF5b6rDKpB8RG1pgUqj](https://ju-tan-4u7tbwfwp-ju-tan-studio.vercel.app) | ERROR | perf/mobile-lighthouse-20261120 | 137f3de919e7677010477c8996926af2cd7ac44d | — |
| 71 | [dpl_EfxX8cUUL1tcXP7kVJ8U2vJtcpZf](https://ju-tan-m67z386wb-ju-tan-studio.vercel.app) | READY | audit/gsc-indexing-performance-safe-20261120 | 906c46f088a9fa9580859f339789926055caf2b9 | ju-tan-web-git-audit-gsc-indexing-performa-6976a7-ju-tan-studio.vercel.app |
| 72 | [dpl_C74XVq76fwABJNvoCGeYKx2u9FNT](https://ju-tan-ok995vl93-ju-tan-studio.vercel.app) | READY | audit/gsc-indexing-performance-safe-20261120 | 7973dbaf35b967d77705155d3c976f16de8e2c44 | — |
| 73 | [dpl_BqEWY1BB7YrxC4hgBKbYBz9WAFCP](https://ju-tan-6i4fkrgd6-ju-tan-studio.vercel.app) | READY | perf/ads-landing-mobile-20261120 | 8b4ec38aab9ff5fbc32a6f953ed8ab040e35e593 | ju-tan-web-git-perf-ads-landing-mobile-20261120-ju-tan-studio.vercel.app |
| 74 | [dpl_G8V5XMdjXV1LzUDFKoT1og5527CH](https://ju-tan-oza31ds0o-ju-tan-studio.vercel.app) | READY | perf/ads-landing-mobile-20261120 | 63b1c34e8218e4976ca9730145da30ebae7e180a | — |
| 75 | [dpl_7vXCyzHS44cFvEkbcmcVgTHx9p6n](https://ju-tan-ndrv8zx6b-ju-tan-studio.vercel.app) | READY | perf/ads-landing-mobile-20261120 | dce00f61d66c06bb47ab370d1034225de1eca30c | — |
| 76 | [dpl_EASkWgq2m8UVUrLLgtRkJ9ALkZYZ](https://ju-tan-hca5n21lj-ju-tan-studio.vercel.app) | ERROR | perf/ads-landing-mobile-20261120 | a8d969f7ab6252a5a81b28830e3cbaa194b4351e | — |
| 77 | [dpl_94jzLRjcix2ZKizxdCDpQwv4kPja](https://ju-tan-8vj5ywt8l-ju-tan-studio.vercel.app) | READY | perf/ads-landing-mobile-20261120 | e405ac20e8fbbf9cd98b990566e069d4fefc2260 | — |
| 78 | [dpl_6NEuYquc77wN6dacHX7WbT2rxuDX](https://ju-tan-5k3oxc7ze-ju-tan-studio.vercel.app) | READY | perf/ads-landing-mobile-20261120 | 914b9c775f39474c1bc3516e1648a55263678c63 | — |
| 79 | [dpl_3qHrYbdTSwrXg6UZB6vh1c7Xuy8S](https://ju-tan-gkrhoq9rh-ju-tan-studio.vercel.app) | READY | perf/ads-landing-mobile-20261120 | 58ec861cab95d110daeec39e2c9e9bec558b73ee | — |
| 80 | [dpl_DDJo7uTDtn15UsmSroK8toSfHaDL](https://ju-tan-3x2vlslb1-ju-tan-studio.vercel.app) | READY | perf/ads-landing-mobile-20261120 | acc98a3c8adb5b5f765adb1abce4455d22a4209f | — |
| 81 | [dpl_42ou5ErBocnrLq8D94Mvcj1QRqR3](https://ju-tan-6ms83ibpq-ju-tan-studio.vercel.app) | READY | perf/ads-landing-mobile-20261120 | 2f52d3398f99b68041c68cec44e5a49f097ab965 | — |
| 82 | [dpl_B1iD7rjGyrkFTXxA4RyvRkusQU5e](https://ju-tan-4y20zz9n2-ju-tan-studio.vercel.app) | READY | perf/ads-landing-mobile-20261120 | eead3aea7ae23581e08fbdd03bc575538b186c57 | — |
| 83 | [dpl_HPqbrRzq85sLwVrWPadSW1A5Qeao](https://ju-tan-8x5lt65fc-ju-tan-studio.vercel.app) | READY | perf/ads-landing-mobile-20261120 | ab2810c3cbae0da0f6ab1d8ef553f4b710653fdb | — |
| 84 | [dpl_Morz1cRsdMRsFspys1u4rDvj2Ynv](https://ju-tan-5zc2i8bqy-ju-tan-studio.vercel.app) | READY | perf/ads-landing-mobile-20261120 | 7671e944a7b87227f401019aa639177fe317bd26 | — |
| 85 | [dpl_GkezCB2coAD2wdQXpceV1Y3kYi7i](https://ju-tan-17qnwdc2r-ju-tan-studio.vercel.app) | READY | perf/ads-landing-mobile-20261120 | 696100e93d81e193f9a497b27617888f1818c933 | — |
| 86 | [dpl_Eevc2dACE75HUYtcK1GrphWoXxBY](https://ju-tan-p3thh8lgt-ju-tan-studio.vercel.app) | READY | perf/ads-landing-mobile-20261120 | 27e05416783f2ce6365d777c3827be90efe38175 | — |
| 87 | [dpl_FommEoEYKSJibTtAbuQxvMNxXMMH](https://ju-tan-4if295znl-ju-tan-studio.vercel.app) | READY | perf/ads-landing-mobile-20261120 | 83f13e335c38013b72fa6c4aeb46da59e8a1ed01 | — |
| 88 | [dpl_De9oJKTk6Rb7xDx7WyUTBwnEhkRh](https://ju-tan-3jvsfas1z-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 4a24957f066b21d5fca6a61895966940e987abad | ju-tan-web-git-seo-web-services-gsc-20261119-ju-tan-studio.vercel.app |
| 89 | [dpl_AnShFeBRwCr9jreinNoWnicC9Se8](https://ju-tan-kc2e6iw1p-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | bf647f056fe4af065934c7e094168bcc3c16eb0d | — |
| 90 | [dpl_Fck9NwePmSX6qSsg5B7MQNT1bV74](https://ju-tan-r6kypjb0e-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 4832a0f565daa6d3142fbafcce3063c48c02ed7f | — |
| 91 | [dpl_4QyCqdJBvMmEYPqxSRqTbbaFLJeu](https://ju-tan-rh6nfz471-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | afbc702d4d2464c0cf207bb6de8b582b46c6fa06 | — |
| 92 | [dpl_678YZjiZMn5omKg8ZzRc6c3QJAkn](https://ju-tan-butkxj41j-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 0873a2eda91d831000a091aa864a21acabfbf4cc | — |
| 93 | [dpl_DGH6D5jwQkdcbYaAmMSa56paJbfb](https://ju-tan-6sk8q6aya-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 3bf0d159341f0652fa9bd21a112dadd4fa39ad38 | — |
| 94 | [dpl_7avx9NcL362Psqykh5MDdJUW1VDU](https://ju-tan-1409lv3l0-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | b9ffdeb78109c633a0e63e4a2dea954a00f3474d | — |
| 95 | [dpl_aH9XmJbnNC3rHidJveLp8qcreZBj](https://ju-tan-pc8tg0sgx-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 8cd072573365fa67f211b697ddb8a13c152e6bf0 | — |
| 96 | [dpl_CikGySuYXbEeSaJFRdkpEAeYsKuC](https://ju-tan-87gcajxdk-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 5b840d52cf559de75791eb5f77e3db1ec78f6310 | — |
| 97 | [dpl_8sxqPpDw41jbRoHmPFs5RFDxnJZK](https://ju-tan-4zcgesi6y-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 0b35c5f80ae02dbf821da0829c8dac139a5960c7 | — |
| 98 | [dpl_BTUYqgUqW6p4cCjWFn9Ng14wTCqE](https://ju-tan-ngkj28o3p-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 203d9a55718a4a331be7a58a50f11d0047a23b6a | — |
| 99 | [dpl_B3pkVBoQH96GdT8wQgBgzeaseYLs](https://ju-tan-a2hu1r3nr-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | d449f9c095a8471097a45fe6d9f8e38d162a5659 | — |
| 100 | [dpl_327bj59pdmx7ZkbUoxpwbWmYGBgb](https://ju-tan-i2k9dd18i-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | c03e59b84eced404b4cedaea345a809c0b6147d9 | — |
| 101 | [dpl_AfudFU5TtGchpqtPcBnesxYX735R](https://ju-tan-e5uz59ozx-ju-tan-studio.vercel.app) | ERROR | seo/web-services-gsc-20261119 | c870d38773788bc24258cea1b81481c89939c751 | — |
| 102 | [dpl_GQP18R9tQSgyRuMrdRFED433NbAk](https://ju-tan-74s77qmzk-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 4d0a0b94933c43956e4c87bb394e8b90752f5483 | — |
| 103 | [dpl_9pRS39tdziQkC4HS1vW8czJhRCLR](https://ju-tan-874c4hsn0-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 4e1fd2b1e2ff29a5325af0ed84053c4a54ea22fb | — |
| 104 | [dpl_DgV5S951zErNwXyLNDf6u1PcbGEy](https://ju-tan-g78jblgiq-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 12e90ae0aadb27c7ae218794a3a7c3ee418d54e2 | — |
| 105 | [dpl_DdJDwE4gbTw83f8LLsqZ26Bv4GXk](https://ju-tan-ie2dnudng-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 3d7ab68befb44f65c5069a54414df782d8de3e79 | — |
| 106 | [dpl_ABuRrH4rU2W9dhTGUBCtYTEgfNYd](https://ju-tan-djcveptwy-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 28c37062818e6f7cc8f94d7dd4ac6f159c3ae4af | — |
| 107 | [dpl_BiJNrKX9dLsnB5QUiuNRbrqWFNfL](https://ju-tan-chils9r3c-ju-tan-studio.vercel.app) | ERROR | seo/web-services-gsc-20261119 | c943484e5cb04b89e7ec34126cf9f2fd5da3794b | — |
| 108 | [dpl_FamkPdVLQ7BXPCzaS3RBM4kooqeP](https://ju-tan-jo7exv5h4-ju-tan-studio.vercel.app) | ERROR | seo/web-services-gsc-20261119 | 2e48777e25855b5f50d9918061046b039b12b4f0 | — |
| 109 | [dpl_JBUENTk3Qc2veChbuwsNxSfKcN8v](https://ju-tan-htr4mct3e-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 92c831417711fd9d00da4d76de6c02cfa6af8fa8 | — |
| 110 | [dpl_Hai7q69F3sZ944qbyxmW5eNu3AJm](https://ju-tan-nfq9zyozf-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 43bb3982747cd1042cad2ead5f9c535c83cfdd77 | — |
| 111 | [dpl_FmV23tgmsQGGmHwpafDDDK7Mz9gp](https://ju-tan-q12ricmd4-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | a8467c52706072850a372bfb8ab5c64f509bba1e | — |
| 112 | [dpl_GHn2DLzkp6mnQRfWjwn3UdKkTdSP](https://ju-tan-nwqbevem4-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 80f49cbab1e9f06e652cfc58aa7094d0dabac94d | — |
| 113 | [dpl_HHUayAyAAhi4sZyZrqhcWVCk4Lzj](https://ju-tan-o1b2cvryg-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 857f51aef552023493bfa9b7e759ad8c2417675e | — |
| 114 | [dpl_AN49QxXpJJVfr2j8Mjn4frrr66Rs](https://ju-tan-eapk9pa0k-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 4901c30ba3919d4464c904c4c0d2fc4a6a76b524 | — |
| 115 | [dpl_6rdVfaJoosBBJ2hQmTfKj3659YTk](https://ju-tan-poz0panbb-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | f5c93588a2ed1bf44450448d36dd591035dcd05c | — |
| 116 | [dpl_E1YY3XGs1vz3sZzoss7KPfQvmiKy](https://ju-tan-lzaexxczp-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | a0d3f3729c2e8593a6e98fd863fda074bf81da60 | — |
| 117 | [dpl_7uKaTvQbp4XSzreGj6MmTMA2WS1o](https://ju-tan-9kuzmfwb6-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 1602cd3cd78cd7121c138fc2342fb5cdb09ffcf7 | — |
| 118 | [dpl_HeMQnuLk6TuSC9uNwbgcfupc3AqY](https://ju-tan-ix3ne63st-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 8a9b266d68dcfa601ab541dbea8b072265b16fd7 | — |
| 119 | [dpl_H5pW12rzthPLkkYjwQzn8qyiaaoq](https://ju-tan-ewc2ad1hb-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 80b958c37325e67bc750da18d72563ce1edf95c2 | — |
| 120 | [dpl_2Yyv52hvdfgqRj3FQgiGoDrY36iQ](https://ju-tan-q3dfwre81-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | ba0edd4372e433b9647e329caa1afbad5fb3d960 | — |
| 121 | [dpl_NqhzRU62uV43TZw2PsHD21AGspVT](https://ju-tan-rzznwgnvr-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 6df6f7c084e525830590c2a17e60b2eee33836e7 | — |
| 122 | [dpl_3pEnd1X7UP3gEh2oeh94UjPpCmRJ](https://ju-tan-joa2k1flv-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 6200c19805c165122f2707c351fb8c5805ed0331 | — |
| 123 | [dpl_BsjMrEf3z1JoPirjjFMoKZWkpK23](https://ju-tan-rsuarxig6-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 2b83163dfdeb2fca59879e9a4f76b90c15a6260b | — |
| 124 | [dpl_F3AvUMXn4LozbRPEHz4gEN4NEkV6](https://ju-tan-4ofuprel1-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | fd5aab2d46fb46952e26b82384455b22ea5c19b6 | — |
| 125 | [dpl_HrqXzG9Dxdj4vhHNFvYDKri6VBK4](https://ju-tan-rb8fz4s51-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 9ea2c0c3198eea7cc006c900603c52f098022f24 | — |
| 126 | [dpl_AkeoS5bLnoue5yfWtdpNsCwAe9QU](https://ju-tan-6e9ukxubf-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 4f1b0aa8b03a8b5b06e42907cb0a6f300b6393f9 | — |
| 127 | [dpl_E2y7UdXZpndAjCPNQPAVku8fBKHi](https://ju-tan-213hkg357-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 923830809eb6a7efaa81e516e088a15652d76ad7 | — |
| 128 | [dpl_3zQ31KLcRU3Z1NhQKBpgho4fDsEd](https://ju-tan-3fk6of14d-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 1ba152fae96579ba3a41020c3d105ee24c934ec1 | — |
| 129 | [dpl_9krmj3gp8nCDjBDQTx4mwN9NSMij](https://ju-tan-pbyiq4kff-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | cb804c70ab34522fc57bb31ce471497b39d03df2 | — |
| 130 | [dpl_CWuJxSxCPmxZHnnRwx3jPbjQV5ZH](https://ju-tan-hd3loegqd-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 5edfa971f32fb6575f1870ca347d446bce4cf51f | — |
| 131 | [dpl_9Hu3VMGNxBNFoAiGKWAzLy2fmoLo](https://ju-tan-lsr4gu0iw-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | b1af9be8ff144f7c5fbc5e1d4effc302d643b2ac | — |
| 132 | [dpl_3hsKSV6GwzD6owo1HDCHBQM6om6Q](https://ju-tan-5ojykoe8w-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 986e397a9d88620bf9d930cf3cf7c4f00fdf5961 | — |
| 133 | [dpl_AGF6bEtMxPfi6DaNhazei1AzhhYm](https://ju-tan-20nmxdxen-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 5f70e732799aa222385177132a024b1e1d83326f | — |
| 134 | [dpl_7Rr5kDA8ZxWwKgNXY2xr4rXKfBfc](https://ju-tan-4ypcafy2w-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | fd3167ae8ea26ee3c1119d18079b0c7314ae3645 | — |
| 135 | [dpl_G24JE4QQ28UoRbghbDeP588gm2oZ](https://ju-tan-ld49ml7pk-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 7e85cf49a223391e6784d435af4570c1e2383fa7 | — |
| 136 | [dpl_CQRHGy28zjoMUXgt8VdHyc4BKNr2](https://ju-tan-cagoyte9l-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 7719cc378890231a73c81fa9e3281da336976e8d | — |
| 137 | [dpl_7dSaPX7Z4tWqTBLFw6wXS4uTX9H1](https://ju-tan-b4uy9gm6w-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 219c8229594c3b95a271e91b7e50fb61c57f13f4 | — |
| 138 | [dpl_E3mXNefRZEsCbQjNYxQxKsBDSuji](https://ju-tan-5xn38uvpe-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | e4a2bee3dcc05b7ddd02d749839c2d2a47f99bbd | — |
| 139 | [dpl_DiTkDAQ5nKjqC4eTvbA8TfHTL6Lu](https://ju-tan-ok2yc3nqe-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 78b1b268dca9823be2d7901c64f223d32be3ea42 | — |
| 140 | [dpl_GsJbZaBuuNCrpd8DEBhvU81wrobh](https://ju-tan-hpnagw3q9-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 953506815e4f0b6a87b3691c0e65c7d976b9aa88 | — |
| 141 | [dpl_D4JLyFdjG7uCsYFNb8MGUbPuEu5d](https://ju-tan-hze36ug7e-ju-tan-studio.vercel.app) | ERROR | seo/web-services-gsc-20261119 | dcc494a9fd5d27addebd2f698832cbd3a283e5e3 | — |
| 142 | [dpl_CHqgr8tWWTKdnEwkD4cmFSVYTsfv](https://ju-tan-ffvesobkm-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 6c2a8040c57e50e2bab37d83dd057565543aa849 | — |
| 143 | [dpl_9tYS99BT89E2uMhRJiCaezhK9gDr](https://ju-tan-nt4dr582v-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | f4b0b795e817e6d2822aa047dc507f1b86b0302d | — |
| 144 | [dpl_5LzTeeiZGHAfrxrZ7YFXqvxk1sNS](https://ju-tan-amlvkjpyi-ju-tan-studio.vercel.app) | READY | audit/gsc-seo-review-20261119 | 9f24a8f09823f74a5f1e9ef789440353cdca6b06 | ju-tan-web-git-audit-gsc-seo-review-20261119-ju-tan-studio.vercel.app |
| 145 | [dpl_AcDj5i8N3RoUQa2q8eCRmpmZwvHf](https://ju-tan-mykyqn691-ju-tan-studio.vercel.app) | READY | audit/gsc-seo-review-20261119 | b7bc8ab4086f04ae14fef21fcb59107a4564879b | — |
| 146 | [dpl_CGaQyTi5t4Ucai3Mj6gHpXpxNrsJ](https://ju-tan-e3ekmr64d-ju-tan-studio.vercel.app) | READY | audit/gsc-seo-review-20261119 | 942dc86234c61df12b6ed79172c7850f5f2de1ac | — |
| 147 | [dpl_BAbXjSBg8DrQhySANKiwDGitga3q](https://ju-tan-9mt438kev-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | 22437fd58b7e709c4a0bcf0a33e07f3bf2d37119 | ju-tan-web-git-fix-seo-meta-descriptions-20261119-ju-tan-studio.vercel.app |
| 148 | [dpl_7xPRt4sMuhUyx5uP8YCJuLg6MW9c](https://ju-tan-jdlgi9kpu-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | a81a316d8b2c187bc5485345afea2b8e3bce5037 | — |
| 149 | [dpl_HdP6b8krAYqbasxi8pdWJNhduDiK](https://ju-tan-gx3n1r4it-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | b2e8a968305f8ac76fed643a57e40c0b6b2629bb | — |
| 150 | [dpl_A6eWN6zeAHgDnUuehnzWwUmNEr7r](https://ju-tan-6mrx6z19k-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | 127fddb60b68f43dafd4c3aa2ace2cd76750d34f | — |
| 151 | [dpl_AbqxWugDccWnG3tMJHt96fuaLGLt](https://ju-tan-kv1cm86j5-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | 7ec20463e9016b63dd4115a072255b08ab2b0874 | — |
| 152 | [dpl_6abxsM4rffPgAWfYBwwKjHHeBFuf](https://ju-tan-b484ugk8a-ju-tan-studio.vercel.app) | ERROR | fix/seo-meta-descriptions-20261119 | 6c19482be078b0b034a943afc5027ebf646c8a9e | — |
| 153 | [dpl_6DrW7rS2Dfj8QcZpaCDaVLf9mxLV](https://ju-tan-kkfm2c3cg-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | a55a6751156c740aecb740e7d764d31b407a800e | — |
| 154 | [dpl_9pATu5pW8ATRixjEpTkXFzaMLvcq](https://ju-tan-r55xyd9ov-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | c782532d8a4baa723e3625797a74876e073656fb | — |
| 155 | [dpl_EEHtrmRRudarJoayDcBpFjd1CQTY](https://ju-tan-fw3pmah29-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | 95012ddcb006f85c2f7a1f2ca63028c39f2f99c0 | — |
| 156 | [dpl_6wTd4cMLtCZmzdpcZMt1RUBm1Fw1](https://ju-tan-mfb1dd8io-ju-tan-studio.vercel.app) | READY | audit/gsc-seo-review-20261119 | 68534cbd9cfdb258159a885153729b30072aac38 | — |
| 157 | [dpl_2QjuYWss5NCmzWPftQw16RT6QaSh](https://ju-tan-2iizq0yni-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | cf38ef190c0c14c0d93d0ced00c8772410953139 | — |
| 158 | [dpl_7ZYpc6nmaWjFHVunPXJBKGPUqMdt](https://ju-tan-ny56vt2et-ju-tan-studio.vercel.app) | READY | audit/gsc-seo-review-20261119 | ac596b5f2d1a128775eccfc9e11fa57548144986 | — |
| 159 | [dpl_B4TK74ZyuhKEAGQHypJk2Ky431sh](https://ju-tan-on7ewy599-ju-tan-studio.vercel.app) | READY | audit/gsc-seo-review-20261119 | 3cc8a930de743783b65d4211889b1727998fb1dc | — |
| 160 | [dpl_HuXnCdfkYdZSdzRHTzZzYdnxyQmq](https://ju-tan-nlygdgkyr-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | 4e5f319c21383ba395ed7baf1d305f24828377d1 | — |
| 161 | [dpl_8CMs64oGwi5oEDXe1Fao9iLueyaw](https://ju-tan-ptmhmsmnw-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | db7ee41166af3b529b06fc923cbd7dd99c4071b4 | — |
| 162 | [dpl_EQK2cSqnFbcWNnJeZCQgeboP5hQ3](https://ju-tan-l69cilv29-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | 6aa4b8bed53038248479d36e9aa3c98116c15068 | — |
| 163 | [dpl_GSM5Pj71qeSWPX7KYepZkL2YaXG2](https://ju-tan-gqzns74wo-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | 164676ef6bee18a94df3a6de12f2a6032c543337 | — |
| 164 | [dpl_5k7czgTQthcqjhvRE7UFXZgCkMah](https://ju-tan-i2qb8gebs-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | d8606c5407a922bc6a340ad0eb7071830357f71c | — |
| 165 | [dpl_4c9ppvyxFBztQPBTUbufpFD5PmJB](https://ju-tan-2rs1qdaj9-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | 40bfb4495473a5d2d11a37e48c3b54fed27049f3 | — |
| 166 | [dpl_DgrjEopabDsJ6MQWjDWxbT81y7Mu](https://ju-tan-mpllgulnq-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | 3117728f0662adc262486defcb5108742641e40c | — |
| 167 | [dpl_A7DGcnoP8KZXz4L5La1vkMkYd9sf](https://ju-tan-o0wd1027z-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | 6c493e387ea8286905fa6ef5d7dac7c62c5acbec | — |
| 168 | [dpl_5b7Neyn5Wxc8PXQgH2kHprHrpJ7g](https://ju-tan-37qye42ix-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | ff02cfb9e8d6fc6c6aec6c950f06b4086d9e116b | — |
| 169 | [dpl_9qr75xurRvkdf1jMXqfa3pmWx7rS](https://ju-tan-eipte6ocs-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | d1d63c3cf8830fa4f7d5e722aabb7fb9f3a24499 | — |
| 170 | [dpl_74b1x3nReYXnRLzMYaAfK6NTZwQd](https://ju-tan-5r9b487ve-ju-tan-studio.vercel.app) | READY | audit/gsc-seo-review-20261119 | 701202e8754cf1fb8f4e30232787d5bb56a5d7b2 | — |
| 171 | [dpl_2NsYdwJRSVz4wH4ApyXmufSrhKNM](https://ju-tan-gv96drrar-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | 6d54dd9c6535b05400555f8dd89515384a289db4 | — |
| 172 | [dpl_D1YDDBKd1yhUN21fPNjGDViWFMbt](https://ju-tan-amaql99s5-ju-tan-studio.vercel.app) | ERROR | fix/seo-meta-descriptions-20261119 | f2ee4b7c8b752f1b87168493d3403426cf15001c | — |
| 173 | [dpl_72uX6B9sGDL9z3yjJAbnZnVxADh9](https://ju-tan-abs2vw10r-ju-tan-studio.vercel.app) | READY | audit/gsc-seo-review-20261119 | cb35f12ee201c623b5b1d762da30ad875ad39aad | — |
| 174 | [dpl_FvvW3KwCoNp74TjoY1QgEMRt7wKF](https://ju-tan-mmybe703z-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | 8e43863cf8e6f76dee0b2e147e6002107ce58e3c | — |
| 175 | [dpl_F2giX6yC8TzQPC2rptQZXrNMjoJw](https://ju-tan-dgah9j4u4-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | e4b7951f195ef09d5d52c01e4142106fa632309c | — |
| 176 | [dpl_9PX5cm24hoAYyaGzSVKjuD3omp9t](https://ju-tan-49gk3k6jf-ju-tan-studio.vercel.app) | READY | fix/seo-meta-descriptions-20261119 | 54583fb11ad02ce3fa92eb681594936bba32555b | — |
| 177 | [dpl_5azc662o4VMKAtzNjGqCf6wmZirD](https://ju-tan-1u9cexlpe-ju-tan-studio.vercel.app) | READY | audit/gsc-seo-review-20261119 | fc40f954fc2a469ddac7e100c29af6e1d6f2ca5b | — |
| 178 | [dpl_7DLZEdxTgAEeBksfjGP1tvN364xb](https://ju-tan-d0v0txdf3-ju-tan-studio.vercel.app) | READY | audit/gsc-seo-review-20261119 | 533954ec1e29845df947f25b6896ed18d2d4c7f2 | — |
| 179 | [dpl_5tEGGqTCxWDFVxauSqaNGFfn3Hrb](https://ju-tan-kkq3w632l-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 3181cf5aab8544f5a27e3d3f8070cc7374b4aa88 | — |
| 180 | [dpl_5aYfBcrPNBPhLLQ3gdEkE3aAiY3R](https://ju-tan-myhckkqhr-ju-tan-studio.vercel.app) | READY | seo/web-services-gsc-20261119 | 9d590ba011e67024187ded80025b49c1e1410ca0 | — |
| 181 | [dpl_GJavKjWBnUSEHhgwY3f6roxGRao5](https://ju-tan-1m21cjd0q-ju-tan-studio.vercel.app) | READY | audit/contact-rate-limit-tests-20261119 | a4313a9e0b481fac605f46a2bbd106a7ab69f534 | ju-tan-web-git-audit-contact-rate-limit-te-32ed66-ju-tan-studio.vercel.app |
| 182 | [dpl_2rMnARd1yDnSZipY729HwzSa93PZ](https://ju-tan-nkiidx4ef-ju-tan-studio.vercel.app) | READY | audit/contact-rate-limit-tests-20261119 | 88c9f5f0b548b8d545901bde5bcaf10e2dbca9bf | — |
| 183 | [dpl_ERJQBi8dmGTJ9quVTjRrzwSFQLog](https://ju-tan-1bjgaf2vn-ju-tan-studio.vercel.app) | READY | audit/contact-rate-limit-tests-20261119 | 5db7267f08ebe7233a488e4f2c48253fc569a577 | — |
| 184 | [dpl_9j94HVhkQ5PDkvH9rTaRvzhNYHmK](https://ju-tan-qio7xvd94-ju-tan-studio.vercel.app) | READY | audit/sitewide-seo-integrity-20261119 | cdad4679816504a7f313762a2c60e78aca05aca2 | ju-tan-web-git-audit-sitewide-seo-integrit-c71d73-ju-tan-studio.vercel.app |
| 185 | [dpl_3SGTwD8dgqQCgRKju5C9nRkEs54a](https://ju-tan-duk860i8h-ju-tan-studio.vercel.app) | READY | audit/sitewide-seo-integrity-20261119 | 06833c49b2ee0c89edcbb5a28ebdae707c6b6406 | — |
| 186 | [dpl_8JsMVvCkopD8hasbXxtD5dAaNL9o](https://ju-tan-lvcq7xi7f-ju-tan-studio.vercel.app) | READY | audit/sitewide-seo-integrity-20261119 | 4906a3e0adbb8484e4172441d64386411ee1adfc | — |
| 187 | [dpl_BW3NCM8aeSECLmGukidrqCRrZPHM](https://ju-tan-25kefkexu-ju-tan-studio.vercel.app) | READY | audit/sitewide-seo-integrity-20261119 | c2a70706df20ca4e1860c24dd429ad5449661665 | — |
| 188 | [dpl_3GVfjMV62jeg2sjEaWh9tSuHgLAf](https://ju-tan-cklhdy21f-ju-tan-studio.vercel.app) | READY | audit/sitewide-seo-integrity-20261119 | d3acb8d87e7fb5315e24fef0ff890d81f764b5da | — |
| 189 | [dpl_8c4nXYqQSmgYb5ALGPYJqNhP7Lks](https://ju-tan-bw60bdy0u-ju-tan-studio.vercel.app) | READY | audit/sitewide-seo-integrity-20261119 | 6d178ef859bcd0dbcb5382bdb4b44681d5bb7741 | — |
| 190 | [dpl_FSZVc3BXqvweH56Q7gpycnvzzn86](https://ju-tan-apsu6tb5m-ju-tan-studio.vercel.app) | READY | audit/sitewide-seo-integrity-20261119 | 4cecacea34d8a35596917af3ff7984f834b96117 | — |
| 191 | [dpl_5ewsS9ZNkqLDtPWtzxGUVnPGhU6B](https://ju-tan-pe2su7i6d-ju-tan-studio.vercel.app) | READY | audit/sitewide-seo-integrity-20261119 | 496b2e53bf3464ffb7d57a2cf5df3b55aee59d24 | — |
| 192 | [dpl_6aQa7mkrhqovqRxnSMtxLkmPwPub](https://ju-tan-ppbdzci1h-ju-tan-studio.vercel.app) | READY | audit/sitewide-seo-integrity-20261119 | 69852756c28dd73a2be47a5cea78a270458b51cd | — |
| 193 | [dpl_EDgxH5mvK2aidmCcrtA1bJJd9A5P](https://ju-tan-myy0rk89g-ju-tan-studio.vercel.app) | READY | audit/sitewide-seo-integrity-20261119 | 5d9c7bd0782705c3eba4ca95299a3073cb799d55 | — |
| 194 | [dpl_9vqqk5PoRLL7teCcpMz6yGRoBYTk](https://ju-tan-2ok1mqwkn-ju-tan-studio.vercel.app) | READY | audit/sitewide-seo-integrity-20261119 | f79d5c24ac5bfd5116d5a8a580ee7316826784e4 | — |
| 195 | [dpl_6hRttVH2kXf15ceQQF1BW8NeyHJu](https://ju-tan-56v4acw3s-ju-tan-studio.vercel.app) | READY | audit/sitewide-seo-integrity-20261119 | dffe2b5d82b75e7c60d33f6f4d03914b6ae98851 | — |
| 196 | [dpl_FXE1rtVsD4VHnatNJ1jyy8NauJXg](https://ju-tan-jp5t5ub4w-ju-tan-studio.vercel.app) | READY | audit/sitewide-seo-integrity-20261119 | d6864ab085acb8b782bf889c009ab11326eb44d2 | — |
| 197 | [dpl_8Vd5HMUEgiT5RNTBgFio9cK5kSQ5](https://ju-tan-emz1cdamx-ju-tan-studio.vercel.app) | READY | audit/sitewide-seo-integrity-20261119 | 4a59ad3d1251ecc0ec2857e2f9caaca1a73a941b | — |
| 198 | [dpl_AS3zsU6ua5pXB8567ggyaVbbFRWm](https://ju-tan-98pa8oobc-ju-tan-studio.vercel.app) | READY | audit/sitewide-seo-integrity-20261119 | a93a3e6ed39233a54365a4f0827f00b4b3899171 | — |
| 199 | [dpl_BQE9iLpZUS4DpjQqgG36nCwuPSfq](https://ju-tan-co182nvs1-ju-tan-studio.vercel.app) | READY | seo/software-implementation-clarity-20261119 | 56fdfc1df2ec1d5424f827d2feb0c26f56a4f464 | ju-tan-web-git-seo-software-implementation-dd6ca7-ju-tan-studio.vercel.app |
| 200 | [dpl_GRkqrvg47LWNM1FkHhQ66JgWwsJQ](https://ju-tan-cu4s6145c-ju-tan-studio.vercel.app) | READY | seo/software-implementation-clarity-20261119 | c5cf0f2a5c25eac5af6e63f8f634f800c64df074 | — |
| 201 | [dpl_EC5TeK6UAMNxxaCnFBrLTXbJbVzM](https://ju-tan-l11bvjass-ju-tan-studio.vercel.app) | READY | fix/google-ads-landing-copy | ae9ca1d277f54f98273def717909278dd4b38952 | ju-tan-web-git-fix-google-ads-landing-copy-ju-tan-studio.vercel.app |
| 202 | [dpl_CGgyPXbXqcXPLyWyr82LY44M44nW](https://ju-tan-cfiyjjg25-ju-tan-studio.vercel.app) | READY | fix/google-ads-contact-conversion | 9b75b94df8cb11007b4d3192d350b018d8c83fee | ju-tan-web-git-fix-google-ads-contact-conversion-ju-tan-studio.vercel.app |
| 203 | [dpl_EkrtAqvoyMWNGivmdMJLRd483CBk](https://ju-tan-6gnu27n5c-ju-tan-studio.vercel.app) | READY | feature/falling-snow-2026 | 546fa1ee6231175641f9d397ad60249302e25dc0 | ju-tan-web-git-feature-falling-snow-2026-ju-tan-studio.vercel.app |
| 204 | [dpl_Cj3xcPgQwCpWneedeHYpmBRPPQyt](https://ju-tan-8u56gxdxo-ju-tan-studio.vercel.app) | READY | feature/christmas-decorations-2026 | 043fdb9d1634ca3858d603c5d4125d0402d5aaf1 | ju-tan-web-git-feature-christmas-decorations-2026-ju-tan-studio.vercel.app |
| 205 | [dpl_DhNqihengzJs4u7SKRC6dNDjKRnP](https://ju-tan-e7ukur4r7-ju-tan-studio.vercel.app) | READY | feature/christmas-header-2026 | 6a0ff22da95ceb3f196ec0bf13dde3ab458c1bd1 | ju-tan-web-git-feature-christmas-header-2026-ju-tan-studio.vercel.app |
| 206 | [dpl_8Bkv4upE3rtZyHD3MzapBHNtvmxT](https://ju-tan-mufm3en9o-ju-tan-studio.vercel.app) | READY | feature/holiday-homepage-2026 | 9992efa0f626335d5a256138657147df539aa35d | ju-tan-web-git-feature-holiday-homepage-2026-ju-tan-studio.vercel.app |
| 207 | [dpl_JEENy69Kcd9Kx6gcSN6hrzGDou4b](https://ju-tan-esonkgnv8-ju-tan-studio.vercel.app) | READY | fix/software-hero-lcp | a43ffe648f62ff6e89228a090d49283fe235fd0f | ju-tan-web-git-fix-software-hero-lcp-ju-tan-studio.vercel.app |
| 208 | [dpl_2TF3EQT8GskrFfdRGfTUZv4rW2dS](https://ju-tan-rcav2pj6h-ju-tan-studio.vercel.app) | READY | fix/software-seo-use-cases | 42ff455f266d8ab42c70bb6e849d1c22de430059 | ju-tan-web-git-fix-software-seo-use-cases-ju-tan-studio.vercel.app |
| 209 | [dpl_XvLv4qY3t5Ep5gHyL3icKvd8AVbN](https://ju-tan-5vspwjxdo-ju-tan-studio.vercel.app) | READY | feat/free-apk-podjetja | 5b49b7f6f7ceb29729f7584ba1a6aef6e4f5270a | ju-tan-web-git-feat-free-apk-podjetja-ju-tan-studio.vercel.app |
| 210 | [dpl_4nW7cioNWHZ1zaY2szbQAFy3hRbk](https://ju-tan-qtbry83qy-ju-tan-studio.vercel.app) | READY | fix/magic-surprise-free-lab | 8ef116b4ad267b220ed4f02583eb8ba4907c9315 | ju-tan-web-git-fix-magic-surprise-free-lab-ju-tan-studio.vercel.app |
| 211 | [dpl_H4tFwxUaTunzaQvZDp8chD5hxMwC](https://ju-tan-e2g3orvud-ju-tan-studio.vercel.app) | READY | fix/magic-surprise-free-lab | 83ac2bbe8c3f778e9526330eca4d9aa41cad4c87 | — |
| 212 | [dpl_3daxvWSw5AjWSxdaFyrGZKAPkfdB](https://ju-tan-kcnru0wj6-ju-tan-studio.vercel.app) | READY | feature/ju-tan-free-lab | d2ff123c13d86254bd54eab37526e757a30c8e36 | ju-tan-web-git-feature-ju-tan-free-lab-ju-tan-studio.vercel.app |
| 213 | [dpl_4h3LzrURJLNajskoLPv12krx84fu](https://ju-tan-6m0q0rqvc-ju-tan-studio.vercel.app) | READY | feature/ju-tan-free-lab | 119ce21b5e0f1c0ff12e670bcd9366e2535dc3af | — |
| 214 | [dpl_Akdq4vWdk7D72S1XpTS28GhiUooV](https://ju-tan-hvgl6e5pr-ju-tan-studio.vercel.app) | READY | feature/ju-tan-free-lab | fb05a5779fd9bb884f14e04812b6618714ac98b0 | — |
| 215 | [dpl_Gs2G3ZrSfHSFPZnxc6Uuavw5Bbfg](https://ju-tan-sq6k8y3o5-ju-tan-studio.vercel.app) | READY | feature/ju-tan-free-lab | d7cfa753fb30092d529322198e870f048b687f58 | — |
| 216 | [dpl_D7bDBD7MK51DXSstr6hpS51fNnzu](https://ju-tan-3urm60h5w-ju-tan-studio.vercel.app) | READY | feature/ju-tan-free-lab | bc123f52e46a8f2d7e4199f9335c4fa199e88eca | — |
| 217 | [dpl_F8y8Chkpmne15eAn5zmMb9iPkpNW](https://ju-tan-nzm4quyns-ju-tan-studio.vercel.app) | READY | feature/ju-tan-free-lab | 749e5d7118d98b23971c7adfc4414030a1db0d4a | — |
| 218 | [dpl_9mWXS7B9pr63e6KffwZCQvSkJskd](https://ju-tan-5vv24iu3u-ju-tan-studio.vercel.app) | READY | feature/ju-tan-free-lab | 58934843cddff3a70aed59b6687938962d57076d | — |
| 219 | [dpl_E7CBzGkXgB9NgMfZLEYRzEbdiPr4](https://ju-tan-i180p3y0n-ju-tan-studio.vercel.app) | READY | feature/ju-tan-free-lab | 110c1ef2ba97889bfb863b1f35bc98bcce45acb2 | — |
| 220 | [dpl_5abBsKjhdvpK6cQcsfMFwgenjBf3](https://ju-tan-4x1283w46-ju-tan-studio.vercel.app) | READY | feature/ju-tan-free-lab | 89812dd80c76431d110616ad7c43c887f6da9128 | — |
| 221 | [dpl_87eGwPKCK6TUnxp3eYNVpBtvtAL5](https://ju-tan-f3llxbhpj-ju-tan-studio.vercel.app) | READY | feature/potni-nalogi-android-20261102 | 0dbf55f1275049b23478a7db9a1e56d88d60d15e | ju-tan-web-git-feature-potni-nalogi-androi-b514ad-ju-tan-studio.vercel.app |
| 222 | [dpl_3RwGxJX5McmcQjJN3dvqGaEtPxxY](https://ju-tan-7gn5hswsq-ju-tan-studio.vercel.app) | READY | feature/potni-nalogi-android-20261102 | fbe45c0138182f54dd9cbde60058fa5d0849123e | — |
| 223 | [dpl_CyCL2VZZccFD4nZ4UMNj4GmDXKeb](https://ju-tan-82kppgxnc-ju-tan-studio.vercel.app) | READY | seo/software-content-links-20261102 | b2e66612dfdb190e01f817796f374560b58e2dd1 | ju-tan-web-git-seo-software-content-links-d87307-ju-tan-studio.vercel.app |
| 224 | [dpl_AFZS2bfusxjLFjH57idMQTtHVvDX](https://ju-tan-gsmf8dr3o-ju-tan-studio.vercel.app) | READY | seo/prejeti-racuni-content-20261101 | b82be72a43b77181ae5dee75249248be6bceefbe | ju-tan-web-git-seo-prejeti-racuni-content-ad4fc3-ju-tan-studio.vercel.app |
| 225 | [dpl_Aqd4WCMD4aMbKxXJAjtvGB9zVXpu](https://ju-tan-58ok0ni6n-ju-tan-studio.vercel.app) | READY | chore/seo-regression-guards-20261101 | 2461849c8b36fc870a89ee71e34d4439e0656eb8 | ju-tan-web-git-chore-seo-regression-guards-8634cd-ju-tan-studio.vercel.app |
| 226 | [dpl_7qRqvSdizg3sdQVNyseWdeYzW5CQ](https://ju-tan-o7m4u3cd0-ju-tan-studio.vercel.app) | READY | chore/seo-regression-guards-20261101 | 41bccdfe309870214094b2b5226f9fcbeaadf3ab | — |
| 227 | [dpl_6TWgUF9RnSokM41akXqwjhwBuzzp](https://ju-tan-lpf49yz1o-ju-tan-studio.vercel.app) | READY | seo/implementation-business-flows-20261101 | a41145eeae1735827abd87856ca934ba06a07265 | ju-tan-web-git-seo-implementation-business-84c205-ju-tan-studio.vercel.app |
| 228 | [dpl_Ft861DJNQDQRJWu9M36o92k3VE9x](https://ju-tan-8e8pecnig-ju-tan-studio.vercel.app) | READY | seo/software-development-gsc-20261101 | f99fb125e97691843b1f2364d6156cded438da03 | ju-tan-web-git-seo-software-development-gs-ab573f-ju-tan-studio.vercel.app |
| 229 | [dpl_5j6zbvnzo4q2Q8zLLrxNM85nN56B](https://ju-tan-lna7e0c83-ju-tan-studio.vercel.app) | READY | feature/ju-tan-premium-2-0 | 09feb30353da8861e08eae4c722a043b3f174ca5 | ju-tan-web-git-feature-ju-tan-premium-2-0-ju-tan-studio.vercel.app |
| 230 | [dpl_6dGQUHrNrNuzPqL8eRX8Pg7TM8Zb](https://ju-tan-39r19xqxh-ju-tan-studio.vercel.app) | READY | fix/license-admin-auth-hardening | 7c12708a84013d50e11122b83cc01e1119af293c | ju-tan-web-git-fix-license-admin-auth-hardening-ju-tan-studio.vercel.app |

# Izvedeno 29. 11. 2026

Lastnik je po pregledu tega točnega seznama odobril izvedbo. **Vseh spodnjih 230 ID-jev je odstranjenih** z Vercel Delete Deployment in možnostjo Recently Deleted recovery, brez purge. API potrdi 0 preostalih Preview glavnega projekta in ohranitev vseh 54 Production / 48 rollback kandidatov ter vseh šestih testnih objav. Vseh 230 URL-jev vrne HTTP404. [Končni izvedbeni dokaz](evidence/resend-preview-cleanup-executed-2026-11-29.json). Spodnji predlog je ohranjen kot zgodovinski zapis odobrenega obsega; ni nova zahteva za odobritev teh istih 230 objav.
