import type { Metadata } from "next";
import dynamic from "next/dynamic";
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
