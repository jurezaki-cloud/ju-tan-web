"use client";

import CtaLink from "@/components/navbar/CtaLink";
import { trackWebOfferClick } from "@/lib/google-ads";

export default function OfferLink() {
  return (
    <CtaLink href="/kontakt?service=web" variant="primary" onClick={trackWebOfferClick}>
      Pridobite ponudbo
    </CtaLink>
  );
}
