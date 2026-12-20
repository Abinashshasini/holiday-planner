import {
  CAR_RATES,
  FAQS,
  type CarRate,
  type Faq,
} from "@/components/site/data";
import { sanityClient } from "./client";
import { reviewCount } from "@/components/site/text";

export type GoogleRating = { value: number; count?: number; url?: string };
export type SiteContent = {
  carRates: CarRate[];
  faqs: Faq[];
  rating: GoogleRating;
};

type Raw = {
  carRates?: {
    name?: string;
    seats?: number;
    day8?: number;
    day12?: number;
    extraKm?: number;
    extraHr?: number;
    night?: number;
  }[];
  faqs?: { q?: string; a?: string }[];
  googleRating?: { value?: number; count?: number; url?: string };
};

const QUERY = `*[_type == "siteContent" && _id == "siteContent"][0]{ carRates, faqs, googleRating }`;
const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** The built-in text, used when Sanity is unreachable or a list is empty. */
export const DEFAULT_CONTENT: SiteContent = {
  carRates: CAR_RATES,
  faqs: FAQS,
  rating: { value: 4.9, count: 100 },
};

/** Turns the Sanity document into what the pages use, keeping the built-in text for anything missing. */
export function toSiteContent(raw: Raw | null): SiteContent {
  if (!raw) return DEFAULT_CONTENT;
  const rates = (raw.carRates ?? [])
    .filter(
      (r) =>
        r.name &&
        r.seats != null &&
        r.day8 != null &&
        r.day12 != null &&
        r.extraKm != null &&
        r.extraHr != null &&
        r.night != null,
    )
    .map((r) => ({
      name: r.name!,
      seats: String(r.seats),
      day8: rupees(r.day8!),
      day12: rupees(r.day12!),
      extraKm: rupees(r.extraKm!),
      extraHr: rupees(r.extraHr!),
      night: rupees(r.night!),
    }));
  const faqs = (raw.faqs ?? [])
    .filter((f) => f.q && f.a)
    .map((f) => ({ q: f.q!, a: f.a! }));
  const g = raw.googleRating;
  return {
    carRates: rates.length ? rates : CAR_RATES,
    faqs: faqs.length ? faqs : FAQS,
    rating: {
      value: g?.value ?? 4.9,
      count: g?.count ?? (g?.value == null ? 100 : undefined),
      url: g?.url ?? undefined,
    },
  };
}

export async function getSiteContent(): Promise<SiteContent> {
  if (!sanityClient) return DEFAULT_CONTENT;
  try {
    return toSiteContent(
      await sanityClient.fetch<Raw | null>(
        QUERY,
        {},
        { next: { tags: ["sanity", "siteContent"] } },
      ),
    );
  } catch {
    return DEFAULT_CONTENT;
  }
}

/** "★ 4.8 on Google · 126 reviews" */
export function ratingLabel(r: GoogleRating): string {
  return `★ ${r.value.toFixed(1)} on Google${r.count ? ` · ${reviewCount(r.count)} reviews` : ""}`;
}
