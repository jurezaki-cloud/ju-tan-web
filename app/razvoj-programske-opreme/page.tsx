import Image from "next/image";
import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Link from "next/link";
import Footer from "@/components/layout/Footer";
import SoftwareDevPage from "@/components/software-dev-page/SoftwareDevPage";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  createPageMetadata,
  serializeJsonLd,
  serviceAreas,
} from "@/lib/seo";
import { siteConfig } from "@/lib/config";

const path = "/razvoj-programske-opreme";
const pageTitle = "Razvoj in implementacija programske opreme | JU-TAN";
const pageDescription =
  "Povežite naročila, delovne naloge in zalogo. Preverite, kako poteka implementacija programske opreme v proizvodnji ali veleprodaji, in opišite svoj proces.";

const baseMetadata = createPageMetadata({
  title: "Razvoj programske opreme po meri",
  description: pageDescription,
  path,
});

export const metadata: Metadata = {
  ...baseMetadata,
  title: { absolute: pageTitle },
  openGraph: {
    ...baseMetadata.openGraph,
    title: pageTitle,
  },
  twitter: {
    ...baseMetadata.twitter,
    title: pageTitle,
  },
};

export default function RazvojProgramskeOpremePage() {
  const origin = siteConfig.url.replace(/\/$/, "");
  const pageUrl = absoluteUrl(path);
  const organizationId = `${origin}/#organization`;
  const websiteId = `${origin}/#website`;
  const webpageId = `${origin}/razvoj-programske-opreme#webpage`;
  const serviceId = `${origin}/razvoj-programske-opreme#service`;
  const breadcrumbId = "breadcrumb-software-dev";

  return (
    <>
      <Header />
      <main id="main">
        <SoftwareDevPage />
        <section aria-labelledby="poslovna-programska-oprema" className="bg-[#050816] px-6 py-16 text-white light:bg-slate-50 light:text-slate-900">
          <div className="mx-auto max-w-5xl">
            <h2 id="poslovna-programska-oprema" className="font-heading text-3xl font-semibold">
              Kaj pridobi vaše podjetje s programsko opremo po meri?
            </h2>
            <p className="mt-5 max-w-3xl leading-8 text-slate-300 light:text-slate-700">
              Ko ekipa iste podatke prepisuje med tabelami, e-pošto in različnimi programi,
              izgublja čas in težje spremlja delo. Najprej preverimo obstoječe rešitve,
              nato predlagamo prilagoditev, povezavo sistemov ali razvoj po meri — glede
              na dejanske potrebe in tehnične možnosti.
            </p>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-white/10 p-5 light:border-slate-200">
                <h3 className="font-semibold">Manj podvajanja podatkov</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300 light:text-slate-700">
                  Povezan potek od stranke in ponudbe do naročila ali računa zmanjša potrebo po ročnem prepisovanju.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 p-5 light:border-slate-200">
                <h3 className="font-semibold">Preglednejše delo ekipe</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300 light:text-slate-700">
                  Jasni statusi, odgovornosti in podatki na enem mestu olajšajo spremljanje odprtih nalog.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 p-5 light:border-slate-200">
                <h3 className="font-semibold">Rešitev, ki lahko raste</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300 light:text-slate-700">
                  Funkcije in integracije načrtujemo tako, da jih je mogoče po potrebi preverljivo nadgrajevati.
                </p>
              </div>
            </div>
            <div className="mt-10">
              <h3 className="font-heading text-xl font-semibold">
                Implementacija programske opreme v proizvodnji in veleprodaji
              </h3>
              <p className="mt-3 max-w-3xl leading-7 text-slate-300 light:text-slate-700">
                V proizvodnji lahko iz naročila nastane delovni nalog s seznamom materiala. V veleprodaji lahko prodajnik ob potrditvi naročila preveri razpoložljivo zalogo. Pred uvedbo na vzorčnem naročilu preizkusimo tudi spremembo količine in preklic. Z ekipo primerjamo stanje zaloge pred spremembo in po njej.
              </p>
              <h3 className="mt-7 font-heading text-xl font-semibold">Kaj pripraviti za oceno stroška implementacije?</h3>
              <p className="mt-3 max-w-3xl leading-7 text-slate-300 light:text-slate-700">
                Opišite en primer dela od naročila do računa. Navedite programe,
                med katerimi prepisujete podatke, število uporabnikov in približno
                število naročil na mesec. Za prvi pogovor zadošča izmišljen primer
                brez imen strank, pogodb ali dostopnih podatkov.
              </p>
              <h3 className="mt-7 font-heading text-xl font-semibold">Ali moramo ob uvedbi zamenjati obstoječe programe?</h3>
              <p className="mt-3 max-w-3xl leading-7 text-slate-300 light:text-slate-700">
                Ne nujno. Najprej ugotovimo, kje so podatki in ali jih je mogoče zanesljivo izvoziti ali izmenjati. Če je povezava izvedljiva, najprej z uporabniki preizkusimo en dogovorjen postopek. Po preizkusu določimo, kaj ohraniti in kaj razširiti.
              </p>
            </div>
            <nav aria-label="Povezane storitve, reference in kontakt" className="mt-10">
              <h3 className="font-heading text-xl font-semibold">Oglejte si ustrezno rešitev</h3>
              <p className="mt-3 max-w-3xl leading-7 text-slate-300 light:text-slate-700">
                V primeru{" "}
                <Link href="/reference/ju-tan-office" className="font-semibold underline underline-offset-4">lastnega razvoja JU-TAN Office</Link>{" "}
                pokažemo, kako smo v namiznem programu povezali stranke, račune, ponudbe in zalogo.
                Funkcije in možnosti prenosa najdete na{" "}
                <Link href="/ju-tan-office" className="font-semibold underline underline-offset-4">strani poslovnega programa JU-TAN Office</Link>.
              </p>
              <figure className="mt-6 max-w-3xl">
                <Image src="/products/office/office-dashboard.webp" alt="Nadzorna plošča poslovnega programa JU-TAN Office" width={1896} height={1001} sizes="(max-width: 800px) 94vw, 768px" className="h-auto w-full rounded-xl border border-white/10 light:border-slate-200" />
                <figcaption className="mt-2 text-sm text-slate-400 light:text-slate-600">Pregled poslovanja v našem namiznem programu JU-TAN Office.</figcaption>
              </figure>
              <p className="mt-4 max-w-3xl leading-7 text-slate-300 light:text-slate-700">
                Za spletne portale preverite{" "}
                <Link href="/spletne-strani-in-ui-ux" className="font-semibold underline underline-offset-4">izdelavo spletnih strani in aplikacij</Link>{" "}
                ali si oglejte{" "}
                <Link href="/reference" className="font-semibold underline underline-offset-4">druge reference JU-TAN Studio</Link>.
              </p>
              <p className="mt-4 max-w-3xl leading-7 text-slate-300 light:text-slate-700">
                <Link href="/kontakt?service=software" className="font-semibold underline underline-offset-4">Pošljite povpraševanje za razvoj ali uvedbo</Link>{" "}
                in navedite, kateri korak želite poenostaviti ter katere programe že uporabljate.
              </p>
            </nav>
          </div>
        </section>
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd({
            "@context": "https://schema.org",
            "@graph": [
              breadcrumbJsonLd(
                [
                  { name: "Domov", path: "/" },
                  { name: "Razvoj programske opreme", path },
                ],
                breadcrumbId,
              ),
              {
                "@type": "WebPage",
                "@id": webpageId,
                url: pageUrl,
                name: pageTitle,
                description: pageDescription,
                inLanguage: "sl",
                isPartOf: { "@id": websiteId },
                about: { "@id": serviceId },
                breadcrumb: { "@id": `${origin}/#${breadcrumbId}` },
              },
              {
                "@type": "Service",
                "@id": serviceId,
                name: "Razvoj programske opreme po meri",
                description: pageDescription,
                provider: { "@id": organizationId },
                url: pageUrl,
                areaServed: serviceAreas,
              },
            ],
          }),
        }}
      />
      <Footer />
    </>
  );
}
