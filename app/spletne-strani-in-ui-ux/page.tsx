import type { Metadata } from "next";
import Link from "next/link";
import WebsiteOfferBanner from "@/components/common/WebsiteOfferBanner";
import { isWebsiteOfferOpen } from "@/lib/website-offer";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WebUiPage from "@/components/web-ui-page/WebUiPage";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  createPageMetadata,
  serializeJsonLd,
  serviceAreas,
} from "@/lib/seo";
import { siteConfig } from "@/lib/config";

const path = "/spletne-strani-in-ui-ux";
const pageTitle = "Izdelava spletnih strani za podjetja | JU-TAN Cerknica";
const pageDescription =
  "Potrebujete novo spletno stran ali prenovo? Oglejte si primere za podjetja in obrtnike. Pripravimo mobilno stran s kontaktnim obrazcem in osnovnim SEO.";

const baseMetadata = createPageMetadata({
  title: "Spletne strani in UI/UX",
  description: pageDescription,
  path,
});

export const revalidate = 300;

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

export default function SpletneStraniInUiUxPage() {
  const origin = siteConfig.url.replace(/\/$/, "");
  const pageUrl = absoluteUrl(path);
  const organizationId = `${origin}/#organization`;
  const websiteId = `${origin}/#website`;
  const webpageId = `${origin}/spletne-strani-in-ui-ux#webpage`;
  const serviceId = `${origin}/spletne-strani-in-ui-ux#service`;
  const breadcrumbId = "breadcrumb-web-ui";

  return (
    <>
      <Header />
      <main id="main">
        <WebsiteOfferBanner initialOpen={isWebsiteOfferOpen()} />
        <WebUiPage />
        <section aria-labelledby="prenova-ux" className="bg-[#050816] px-6 py-16 text-white light:bg-slate-50 light:text-slate-900">
          <div className="mx-auto max-w-[56rem]">
            <h2 id="prenova-ux" className="font-heading text-3xl font-semibold">Izdelava spletne strani za lokalno podjetje</h2>
            <p className="mt-5 max-w-3xl leading-8 text-slate-300 light:text-slate-700">
              Če denimo montirate klimatske naprave, bo stranko najprej zanimalo,
              ali opravite montažo v njenem kraju. Zato ob opisu storitve pokažemo
              območje dela, fotografije izvedb in možnost klica ali povpraševanja.
            </p>
            <h3 className="mt-7 font-heading text-xl font-semibold">Kaj pri prenovi izboljšamo za obiskovalca?</h3>
            <p className="mt-5 max-w-3xl leading-8 text-slate-300 light:text-slate-700">
              Na telefonu preverimo, ali obiskovalec najde pravo storitev, razume ponudbo in lahko pošlje povpraševanje. Pri projektu{" "}
              <Link href="/reference/instalacije-the-end" className="font-semibold underline underline-offset-4">Inštalacije THE END</Link>{" "}
              smo storitve razporedili pregledno in jasno označili pot do povpraševanja.
            </p>
            <h3 className="mt-7 font-heading text-xl font-semibold">Ali moramo ob prenovi zamenjati domeno in vse vsebine?</h3>
            <p className="mt-3 max-w-3xl leading-7 text-slate-300 light:text-slate-700">
              Ne nujno. Najprej pregledamo obstoječe strani in povezave. Uporabne vsebine in naslove strani ohranimo, kjer je mogoče. Če se mora naslov posamezne strani spremeniti, vnaprej določimo, kam naj vodi stara povezava.
            </p>
            <p className="mt-5 max-w-3xl leading-7 text-slate-300 light:text-slate-700">
              <Link href="/kontakt?service=web" className="font-semibold underline underline-offset-4">Pošljite povpraševanje za izdelavo ali prenovo</Link>{" "}
              in dodajte povezavo do obstoječe strani, če jo imate. Za prvi pregled lahko s pomočjo{" "}
              <Link href="/free/website-doctor" prefetch={false} className="font-semibold underline underline-offset-4">brezplačnega pregleda HTML</Link>{" "}
              preverite naslove, opise in nastavitve za mobilne naprave.
            </p>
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
                  { name: "Spletne strani in UI/UX", path },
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
                name: "Izdelava spletnih strani za podjetja in UI/UX",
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
