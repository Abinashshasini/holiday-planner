/**
 * Browser-side tracking helpers: where the visitor came from (first and last ad click),
 * and analytics events for Google Analytics 4 and the Meta Pixel. Safe to call when
 * neither tag is installed, when storage is blocked, or during server rendering.
 */

type Touch = Record<string, string>;
const KEY = "hp_attr";
const PARAMS: Record<string, string> = {
  utm_source: "utmSource",
  utm_medium: "utmMedium",
  utm_campaign: "utmCampaign",
  utm_term: "utmTerm",
  utm_content: "utmContent",
  gclid: "gclid",
  fbclid: "fbclid",
};

function read(): { first?: Touch; last?: Touch } {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

const AD_VISIT_KEY = "hp_ad_visit";

/** True when this browsing session started from (or included) an ad or campaign link. */
export function isAdVisit(): boolean {
  try {
    return sessionStorage.getItem(AD_VISIT_KEY) === "1";
  } catch {
    return false;
  }
}

/** Called once per page view: remembers the first and the latest ad click / campaign link. */
export function captureAttribution() {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  const touch: Touch = {};
  for (const [param, field] of Object.entries(PARAMS)) {
    const v = url.searchParams.get(param);
    if (v) touch[field] = v.slice(0, 300);
  }
  const ref = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer.slice(0, 500) : "";
  if (Object.keys(touch).length) {
    try {
      sessionStorage.setItem(AD_VISIT_KEY, "1"); // this visit came from an ad or campaign link
    } catch {}
  }
  const saved = read();
  if (!Object.keys(touch).length && saved.first) return; // a normal page view on a returning visit
  const now: Touch = { ...touch, landingPage: url.pathname + url.search, ...(ref ? { referrer: ref } : {}), at: new Date().toISOString() };
  try {
    localStorage.setItem(KEY, JSON.stringify({ first: saved.first ?? now, last: Object.keys(touch).length ? now : (saved.last ?? now) }));
  } catch {}
}

function cookie(name: string): string | undefined {
  return document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1];
}

/** The attribution block sent with a lead: latest touch, plus the first touch for reference. */
export function attributionForLead() {
  const { first, last } = read();
  const t = last ?? first ?? {};
  return {
    utmSource: t.utmSource,
    utmMedium: t.utmMedium,
    utmCampaign: t.utmCampaign,
    utmTerm: t.utmTerm,
    utmContent: t.utmContent,
    gclid: t.gclid,
    fbclid: t.fbclid,
    landingPage: t.landingPage,
    referrer: t.referrer,
    fbp: cookie("_fbp"),
    fbc: cookie("_fbc") ?? (t.fbclid ? `fb.1.${Date.parse(t.at ?? "") || Date.now()}.${t.fbclid}` : undefined),
    firstTouch: first,
  };
}

/** Short campaign summary for click counts (no personal data). */
export function campaignSummary(): Record<string, string> {
  const { last, first } = read();
  const t = last ?? first ?? {};
  const out: Record<string, string> = {};
  for (const k of ["utmSource", "utmMedium", "utmCampaign", "gclid", "fbclid"]) if (t[k]) out[k] = t[k].slice(0, 200);
  return out;
}

type W = Window & { gtag?: (...args: unknown[]) => void; fbq?: (...args: unknown[]) => void };

/** Sends an event to GA4 and the Meta Pixel, if they are installed. */
export function trackEvent(gaEvent: string, pixelEvent: string | null, params: Record<string, unknown> = {}, eventId?: string) {
  if (typeof window === "undefined") return;
  const w = window as W;
  try {
    const data = { ...params, ...(eventId ? { event_id: eventId } : {}) };
    w.gtag?.("event", gaEvent, data);
    if (pixelEvent && w.fbq) w.fbq("track", pixelEvent, params, eventId ? { eventID: eventId } : undefined);
  } catch {}
}

export function newEventId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Fire-and-forget POST that survives the page navigating away (e.g. to WhatsApp or the dialer). */
export function beacon(url: string, data: unknown) {
  try {
    const body = JSON.stringify(data);
    if (!navigator.sendBeacon?.(url, new Blob([body], { type: "application/json" }))) {
      void fetch(url, { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } });
    }
  } catch {}
}
