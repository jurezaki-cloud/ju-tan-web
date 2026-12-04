"use client";

import Link from "next/link";
import { useWebsiteOfferOpen } from "@/hooks/useWebsiteOfferOpen";
import { websiteOfferCampaign } from "@/lib/website-offer";

export default function WebsiteOfferBanner({ initialOpen }: { initialOpen: boolean }) {
  const open = useWebsiteOfferOpen(initialOpen);
  if (!open) return null;

  return (
    <aside aria-label="Decembrska ponudba" className="border-b border-emerald-500/25 bg-emerald-950 text-white light:bg-emerald-50 light:text-emerald-950">
      <Link
        href={`/kontakt?utm_campaign=${websiteOfferCampaign}#contact-form`}
        className="container flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 py-3 text-center text-sm focus-visible:outline-2 focus-visible:outline-offset-[-3px] sm:text-base"
      >
        <strong>Predstavitvena spletna stran s 5 podstranmi za 199 €</strong>
        <span>Do 31. 12. 2026</span>
        <span className="font-semibold underline underline-offset-4">Poglejte ponudbo</span>
      </Link>
    </aside>
  );
}
