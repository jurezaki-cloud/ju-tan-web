import { getAdsConsent } from "./ads-consent";
import { getAnalyticsConsentSnapshot } from "./consent";
import { isPrivateToolPath } from "./private-tool-path";

export const ADS_ID = "AW-18531808239";
export const GA4_ID = "G-8Y5Z1S1GMG";
export const ADS_DESTINATION = `${ADS_ID}/YQbkCOaJz7gdEO_n04RF`;
type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
    "ga-disable-G-8Y5Z1S1GMG"?: boolean;
  }
}

let initialized = false;
let adsConfigured = false;
let analyticsConfigured = false;
let lastAnalyticsPath: string | undefined;
let ready = false;
let activeScript: HTMLScriptElement | undefined;
let attempts = 0;
let lastFailure = 0;
const seen = new Set<string>();
const pending = new Set<string>();
const seenLeads = new Set<string>();
const pendingLeads = new Map<string, string>();
let landingReferrer = "";
const denied = {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "denied",
};

/** Fail closed on Preview, custom environments and unknown production hosts. */
export function adsEnvironmentAllowed(hostname: string): boolean {
  const local = hostname === "127.0.0.1" || hostname === "localhost";
  if (local) {
    return process.env.NODE_ENV !== "production" &&
      process.env.NEXT_PUBLIC_GOOGLE_ADS_LOCAL_TEST === "1";
  }
  return process.env.NEXT_PUBLIC_VERCEL_ENV === "production" &&
    (hostname === "ju-tan.com" || hostname === "www.ju-tan.com");
}

function allowed() {
  return typeof window !== "undefined" &&
    adsEnvironmentAllowed(window.location.hostname) &&
    getAdsConsent() === "accepted" &&
    !isPrivateToolPath(window.location.pathname);
}

function emit(id: string) {
  if (!allowed() || seen.has(id) || !window.gtag) return;
  window.gtag("event", "conversion", {
    send_to: ADS_DESTINATION,
    value: 1,
    currency: "EUR",
    transaction_id: id,
  });
  // Queued to gtag, NOT a server acknowledgement. Google's transaction_id
  // deduplication is a separate safeguard, not a delivery guarantee.
  seen.add(id);
}

function analyticsAllowed() {
  return typeof window !== "undefined" &&
    process.env.NEXT_PUBLIC_VERCEL_ENV === "production" &&
    (window.location.hostname === "ju-tan.com" || window.location.hostname === "www.ju-tan.com") &&
    getAnalyticsConsentSnapshot() === "accepted" &&
    !isPrivateToolPath(window.location.pathname);
}

const contactCampaigns = [
  { name: "spletna_stran_199", content: "" },
  { name: "profil", content: "" },
  { name: "instalacije_the_end", content: "referenca" },
  { name: "instalacije_the_end", content: "mobilna_predstavitev" },
  { name: "videoprodukcija", content: "ne_pomezikni" },
];

const searchHosts = new Set([
  "google.si", "google.com", "google.at", "google.de", "google.hr", "google.it",
  "bing.com", "duckduckgo.com", "search.yahoo.com", "ecosia.org",
]);

function hasAdClick(params: URLSearchParams) {
  return Array.from(params.keys()).some(key =>
    /^(gclid|gclsrc|dclid|gbraid|wbraid|msclkid|fbclid|gad_source|gad_campaignid)$/i.test(key));
}

// Only pass an approved origin on the first consented view. Never pass search
// terms, arbitrary referrers, credentials, or landing page URL parameters.
export function searchReferrer(referrer: string, search: string): string {
  if (!referrer) return "";
  try {
    const url = new URL(referrer);
    const query = new URLSearchParams(search);
    if (url.protocol !== "https:" || url.port || url.username || url.password ||
        !searchHosts.has(url.hostname.replace(/^www\./, "")) ||
        !["/", "/search", "/search/"].includes(url.pathname) ||
        hasAdClick(query) || Array.from(query.keys()).some(key => /^utm_/i.test(key))) return "";
    return url.origin + "/";
  } catch {
    return "";
  }
}

function organicContactCampaign(path: string, search: string) {
  if (path !== "/kontakt") return {};
  const query = new URLSearchParams(search);
  const source = query.get("utm_source");
  const medium = query.get("utm_medium");
  const name = query.get("utm_campaign");
  const content = query.get("utm_content") ?? "";
  if (source === "google" && medium === "organic" && name === "spletna_stran_199" && !content && !hasAdClick(query)) {
    return { campaign_source: source, campaign_medium: medium, campaign_name: name };
  }
  if ((source !== "facebook" && source !== "instagram") || medium !== "organic_social") return {};
  if (source === "instagram" && name !== "spletna_stran_199" && name !== "profil") return {};
  const match = contactCampaigns.find(link => link.name === name && link.content === content);
  if (!match) return {};
  // Only studio-defined labels reach GA4. Keep URLs, referrers and form data out.
  return {
    campaign_source: source,
    campaign_medium: "organic_social",
    campaign_name: match.name,
    ...(match.content ? { campaign_content: match.content } : {}),
  };
}

function emitPageView() {
  if (!ready || !analyticsAllowed() || !window.gtag) return;
  const path = window.location.pathname;
  if (lastAnalyticsPath === path) return;
  window.gtag("event", "page_view", {
    send_to: GA4_ID,
    page_location: `https://ju-tan.com${path}`,
    page_referrer: landingReferrer,
    // Do not forward query strings, fragments, form data or dynamic titles.
    page_title: path,
  });
  lastAnalyticsPath = path;
  landingReferrer = "";
}

/** Shared loader; Analytics and Ads retain independent opt-ins (Basic Consent Mode). */
export function syncGoogleAds() {
  if (typeof window === "undefined") return;
  const ads = allowed();
  const analytics = analyticsAllowed();
  window["ga-disable-G-8Y5Z1S1GMG"] = !analytics;
  if (!ads) pending.clear();
  if (!analytics) {
    lastAnalyticsPath = undefined;
    landingReferrer = "";
    pendingLeads.clear();
  }
  const consent = {
    ...denied,
    ad_storage: ads ? "granted" : "denied",
    ad_user_data: ads ? "granted" : "denied",
    analytics_storage: analytics ? "granted" : "denied",
  };
  if (!ads && !analytics) {
    pending.clear();
    if (initialized) window.gtag?.("consent", "update", consent);
    return;
  }
  if (!initialized) {
    window.dataLayer ??= [];
    window.gtag ??= function () {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag("consent", "default", denied);
    window.gtag("set", "ads_data_redaction", true);
    window.gtag("js", new Date());
    initialized = true;
  }
  window.gtag?.("consent", "update", consent);
  if (ads && !adsConfigured) {
    window.gtag?.("config", ADS_ID, {
      send_page_view: false,
      allow_ad_personalization_signals: false,
    });
    adsConfigured = true;
  }
  if (analytics && !analyticsConfigured) {
    landingReferrer = searchReferrer(document.referrer, window.location.search);
    window.gtag?.("config", GA4_ID, {
      send_page_view: false,
      allow_google_signals: false,
      ...organicContactCampaign(window.location.pathname, window.location.search),
      allow_ad_personalization_signals: false,
      page_location: `https://ju-tan.com${window.location.pathname}`,
      page_referrer: landingReferrer,
      page_title: window.location.pathname,
    });
    analyticsConfigured = true;
  }
  emitPageView();
  // One in-flight load; at most 2 attempts per document. Retrying is explicit
  // via sync/another accepted receipt, never a timer or replay on later opt-in.
  if (ready || activeScript || attempts >= 2 ||
      (lastFailure > 0 && Date.now() - lastFailure < 1000)) return;
  attempts++;
  const script = document.createElement("script");
  activeScript = script;
  script.id = "ju-tan-google-ads";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ads ? ADS_ID : GA4_ID}`;
  script.onload = () => {
    if (activeScript !== script) return;
    ready = true;
    activeScript = undefined;
    if (allowed()) {
      pending.forEach((id) => {
        try { emit(id); } catch { /* Never break a confirmed form. */ }
      });
    }
    pending.clear();
    emitPageView();
    pendingLeads.forEach((path, id) => {
      try { emitLead(id, path); } catch { /* Analytics must not block submission. */ }
    });
    pendingLeads.clear();
  };
  script.onerror = () => {
    if (activeScript !== script) return;
    activeScript = undefined;
    ready = false;
    lastFailure = Date.now();
    script.remove();
    // Revocation synchronously clears pending through syncGoogleAds. New
    // opt-ins never enqueue old receipts; no persistent conversion backlog.
    if (!allowed()) pending.clear();
  };
  document.head.appendChild(script);
}

/** Call only on a confirmed API receipt; never on mount, clicks or form-submit. */
export function trackContactConversion(result: unknown): boolean {
  try {
    if (!allowed() || !result || typeof result !== "object" ||
      !("success" in result) || result.success !== true ||
      !("conversionId" in result) || typeof result.conversionId !== "string") return false;
    const id = result.conversionId.trim();
    if (!id || seen.has(id)) return false;
    syncGoogleAds();
    if (pending.has(id)) return false;
    if (ready) emit(id);
    else pending.add(id);
    return true;
  } catch {
    return false;
  }
}

export function trackWebOfferClick() {
  const path = "/spletne-strani-in-ui-ux";
  try {
    if (!analyticsAllowed() || window.location.pathname !== path) return;
    syncGoogleAds();
    window.gtag?.("event", "web_offer_click", {
      send_to: GA4_ID,
      page_location: "https://ju-tan.com" + path,
      page_referrer: "",
      page_title: path,
    });
  } catch { /* Navigation must also work without analytics. */ }
}

function emitLead(id: string, path: string) {
  if (!analyticsAllowed() || seenLeads.has(id) || !window.gtag) return;
  window.gtag("event", "generate_lead", {
    send_to: GA4_ID,
    page_location: `https://ju-tan.com${path}`,
    page_referrer: "",
    page_title: path,
  });
  seenLeads.add(id);
}

// The receipt is only a per-document deduplication key. Never send it to GA4.
export function trackAnalyticsLead(result: unknown): boolean {
  try {
    if (!analyticsAllowed() || !result || typeof result !== "object" ||
        !("success" in result) || result.success !== true ||
        ("queued" in result && result.queued === true) ||
        !("conversionId" in result) || typeof result.conversionId !== "string") return false;
    const id = result.conversionId.trim();
    if (!id || seenLeads.has(id) || pendingLeads.has(id)) return false;
    syncGoogleAds();
    const path = window.location.pathname;
    if (ready) emitLead(id, path);
    else if (activeScript) pendingLeads.set(id, path);
    else return false;
    return true;
  } catch {
    return false;
  }
}
