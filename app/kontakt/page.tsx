import type { Metadata } from "next";
import Link from "next/link";
import { company } from "@/lib/data/company";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Contact from "@/components/sections/Contact";
import {
  createPageMetadata,
  breadcrumbJsonLd,
  serializeJsonLd,
  absoluteUrl,
} from "@/lib/seo";
import { siteConfig } from "@/lib/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  title: "Kontakt in povpraševanje za storitve v Cerknici",
  description:
    "Kontaktirajte JU-TAN Studio v Cerknici za izdelavo spletnih strani, grafično oblikovanje, logotipe in razvoj programske opreme po meri.",
  path: "/kontakt",
});

export default function KontaktPage() {
  const origin = siteConfig.url.replace(/\/$/, "");
  return (
    <>
      <Header />
      <main id="main">
        <Contact />
        <section
          className="mx-auto max-w-5xl px-6 pb-16"
          aria-labelledby="company-contact-title"
        >
          <h2
            id="company-contact-title"
            className="font-heading text-2xl font-semibold"
          >
            JU-TAN Studio v Cerknici
          </h2>
          <p className="mt-4 leading-7">
            Naš sedež je v Cerknici. Sodelujemo s podjetji iz Postojne, Logatca,
            Ribnice, Kočevja in drugih krajev po Sloveniji. Če želite spletno
            stran za lokalno storitev, v povpraševanju navedite tudi kraje, kjer
            delate. Tako bodo obiskovalci hitro izvedeli, ali pridete tudi v njihov kraj.
          </p>
          <address className="mt-6 space-y-2 not-italic">
            <p>
              <span className="block text-sm text-slate-400 light:text-slate-600">
                Uradno ime podjetja
              </span>
              <strong className="font-semibold">{company.legalName}</strong>
            </p>
            <p>
              {company.contact.address.street}, {company.contact.address.postal}
              , {company.contact.address.country}
            </p>
            <p>
              <a href={company.contact.phoneTel}>{company.contact.phone}</a> ·{" "}
              {company.contact.phoneLabel}
            </p>
            <p>
              <a href={company.contact.phoneSecondaryTel}>
                {company.contact.phoneSecondary}
              </a>{" "}
              · {company.contact.phoneSecondaryLabel}
            </p>
            <p>
              <a href={`mailto:${company.contact.email}`}>
                {company.contact.email}
              </a>
            </p>
            <p>Delovni čas: {company.contact.hours}</p>
          </address>
          <nav
            aria-label="Storitve JU-TAN"
            className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-emerald-500"
          >
            <Link href="/spletne-strani-in-ui-ux">
              Izdelava spletnih strani
            </Link>
            <Link href="/graficno-oblikovanje">Grafično oblikovanje</Link>
            <Link href="/izdelava-logotipa">Izdelava logotipa</Link>
            <Link href="/razvoj-programske-opreme">
              Programska oprema po meri
            </Link>
            <Link href="/reference">Reference projektov</Link>
          </nav>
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
                  { name: "Kontakt", path: "/kontakt" },
                ],
                "breadcrumb-contact",
              ),
              {
                "@type": "ContactPage",
                "@id": `${origin}/kontakt#contactpage`,
                url: absoluteUrl("/kontakt"),
                name: "Kontakt",
                description:
                  "Kontaktirajte JU-TAN Studio v Cerknici za izdelavo spletnih strani, grafično oblikovanje, logotipe in razvoj programske opreme po meri.",
                inLanguage: "sl",
                isPartOf: { "@id": `${origin}/#website` },
                about: { "@id": `${origin}/#organization` },
                mainEntity: { "@id": `${origin}/#professional` },
                breadcrumb: { "@id": `${origin}/#breadcrumb-contact` },
              },
            ],
          }),
        }}
      />
      <Footer />
    </>
  );
}
