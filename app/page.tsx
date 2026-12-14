import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import WebsiteOfferBanner from "@/components/common/WebsiteOfferBanner";
import { isWebsiteOfferOpen } from "@/lib/website-offer";
import Header from "@/components/layout/Header";
import Hero from "@/components/hero/Hero";
import Services from "@/components/sections/Services";
import Footer from "@/components/layout/Footer";
import {
  createPageMetadata,
  homepageJsonLdGraph,
  serializeJsonLd,
} from "@/lib/seo";

const JuTanOffice = dynamic(() => import("@/components/sections/JuTanOffice"));
const References = dynamic(() => import("@/components/sections/References"));
const Process = dynamic(() => import("@/components/sections/Process"));
const Trust = dynamic(() => import("@/components/sections/Trust"));
const CreativeProduction = dynamic(
  () => import("@/components/sections/CreativeProduction"),
);
const Booking = dynamic(() => import("@/components/sections/Booking"));

const tools = [
  ["/free/pdf-master", "Urejanje dokumentov PDF"],
  ["/free/image-magic", "Prilagoditev fotografij"],
  ["/free/qr-studio", "Izdelava QR kode"],
  ["/free/website-doctor", "Pregled kode HTML"],
  ["/free/kviz-slovenija", "Kviz o Sloveniji"],
  ["/magic", "Digitalne voščilnice"],
  ["/free-apk-za-podjetja", "Aplikacije za Android"],
  ["/free", "Vsa orodja FREE LAB"],
] as const;

export const revalidate = 300;

export const metadata: Metadata = createPageMetadata({ path: "/" });

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <WebsiteOfferBanner initialOpen={isWebsiteOfferOpen()} />
        <Hero />
        <Services />
        <JuTanOffice />
        <References />
        <Process />
        <Trust />
        <CreativeProduction />
        <nav className="container py-12 md:py-16" aria-labelledby="tools-heading">
          <h2 id="tools-heading" className="font-heading text-2xl font-semibold md:text-3xl">
            Brezplačna orodja za vsakdan
          </h2>
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 xl:grid-cols-4">
            {tools.map(([href, label]) => (
              <li key={href} className="border-b border-slate-400/25">
                <Link
                  href={href}
                  prefetch={false}
                  className="flex items-center justify-between gap-2 py-4 text-sm font-medium hover:underline underline-offset-4"
                >
                  {label}
                  <ArrowUpRight aria-hidden="true" size={16} className="shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Booking variant="homepage" />
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(homepageJsonLdGraph()),
        }}
      />
      <Footer />
    </>
  );
}
