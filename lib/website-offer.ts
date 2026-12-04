export const websiteOfferService = "Akcija 199 € – osnovna predstavitvena spletna stran";
export const websiteOfferCampaign = "spletna_stran_199";
export const websiteOfferEnds = Date.parse("2027-01-01T00:00:00+01:00");

export function isWebsiteOfferOpen(now = Date.now()) {
  return now < websiteOfferEnds;
}
