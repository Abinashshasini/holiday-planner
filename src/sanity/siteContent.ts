import { CAR_RATES, FAQS, REVIEWS, type CarRate, type Faq, type Review } from "@/components/site/data";
import { sanityClient } from "./client";

export type GoogleRating = { value: number; count?: number; url?: string };
export type SiteContent = { carRates: CarRate[]; reviews: Review[]; faqs: Faq[]; rating: GoogleRating };

type Raw = {
  carRates?: { name?: string; seats?: number; day8?: number; day12?: number; extraKm?: number; extraHr?: number; night?: number }[];
  reviews?: { name?: string; trip?: string; text?: string }[];
  faqs?: { q?: string; a?: string }[];
  googleRating?: { value?: number; count?: number; url?: string };
};

const QUERY = `*[_type == "siteContent" && _id == "siteContent"][0]{ carRates, reviews, faqs, googleRating }`;
const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** The built-in text, used when Sanity is unreachable or a list is empty. */
export const DEFAULT_CONTENT: SiteContent = { carRates: CAR_RATES, reviews: REVIEWS, faqs: FAQS, rating: { value: 4.8 } };

/** Turns the Sanity document into what the pages use, keeping the built-in text for anything missing. */
export function toSiteContent(raw: Raw | null): SiteContent {
  if (!raw) return DEFAULT_CONTENT;
  const rates = (raw.carRates ?? [])
    .filter((r) => r.name && r.seats != null && r.day8 != null && r.day12 != null && r.extraKm != null && r.extraHr != null && r.night != null)
    .map((r) => ({
      name: r.name!,
      seats: String(r.seats),
      day8: rupees(r.day8!),
      day12: rupees(r.day12!),
      extraKm: rupees(r.extraKm!),
      extraHr: rupees(r.extraHr!),
      night: rupees(r.night!),
    }));
  const reviews = (raw.reviews ?? []).filter((r) => r.name && r.text).map((r) => ({ name: r.name!, trip: r.trip ?? "", text: r.text! }));
  const faqs = (raw.faqs ?? []).filter((f) => f.q && f.a).map((f) => ({ q: f.q!, a: f.a! }));
  const g = raw.googleRating;
  return {
    carRates: rates.length ? rates : CAR_RATES,
    reviews: reviews.length ? reviews : REVIEWS,
    faqs: faqs.length ? faqs : FAQS,
    rating: { value: g?.value ?? 4.8, count: g?.count ?? undefined, url: g?.url ?? undefined },
  };
}

export async function getSiteContent(): Promise<SiteContent> {
  if (!sanityClient) return DEFAULT_CONTENT;
  try {
    return toSiteContent(await sanityClient.fetch<Raw | null>(QUERY, {}, { next: { tags: ["sanity", "siteContent"] } }));
  } catch {
    return DEFAULT_CONTENT;
  }
}

/** "★ 4.8 on Google · 126 reviews" */
export function ratingLabel(r: GoogleRating): string {
  return `★ ${r.value.toFixed(1)} on Google${r.count ? ` · ${r.count} reviews` : ""}`;
}
