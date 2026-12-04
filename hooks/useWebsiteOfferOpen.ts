"use client";

import { useSyncExternalStore } from "react";
import { isWebsiteOfferOpen, websiteOfferEnds } from "@/lib/website-offer";

function subscribeToOffer(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const schedule = () => {
    const remaining = websiteOfferEnds - Date.now();
    if (remaining <= 0) return onChange();
    timer = setTimeout(schedule, Math.min(remaining, 2_147_483_647));
  };
  if (isWebsiteOfferOpen()) schedule();
  return () => clearTimeout(timer);
}

export function useWebsiteOfferOpen(initialOpen: boolean) {
  return useSyncExternalStore(subscribeToOffer, isWebsiteOfferOpen, () => initialOpen);
}
