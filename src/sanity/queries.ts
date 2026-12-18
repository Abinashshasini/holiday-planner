import { sanityClient } from "./client";
import { inSeasonFirst, indiaMonth, isInSeason, monthRange, nextOpenMonth, seasonalPriceFor, type SeasonalPrice } from "@/lib/package-season";

export type SanityPackage = {
  _id: string;
  title: string;
  slug: { current: string };
  image: string; // resolved to a plain URL by GROQ
  coverImage?: string; // optional hero/banner image
  location: string;
  duration: string;
  /** Formatted display price, e.g. "₹12,999" — computed from discountedPrice in post-processing */
  price: string;
  originalPrice?: number;
  discountedPrice?: number;
  /** "per person" (default) | "per car" | "per group" */
  priceUnit?: string;
  isOnSale?: boolean;
  category: string;
  highlights: string[];
  overview: string;
  included: string[];
  excluded: string[];
  itinerary: { day: number; title: string; description: string }[];
  order?: number;
  _updatedAt?: string;

  // Season (set in Sanity → Season / Price tabs)
  availableMonths?: number[];
  seasonTags?: string[];
  bestTime?: string;
  seasonalPrices?: SeasonalPrice[];
  // Stay & travel
  hotels?: { nights?: string; place: string; hotel?: string; level?: string }[];
  mealPlan?: "none" | "breakfast" | "breakfast-dinner" | "all";
  vehicle?: string;
  pickup?: string;
  drop?: string;
  // Who it suits
  goodFor?: string[];
  groupMin?: number;
  groupMax?: number;
  pace?: "relaxed" | "moderate" | "packed";
  // Photos, FAQs, policies
  gallery?: { url: string; alt?: string }[];
  faqs?: { q: string; a: string }[];
  thingsToCarry?: string[];
  paymentTerms?: string;
  cancellationPolicy?: string;

  // Worked out when fetched (India time, this month)
  /** The price to show now: this month's seasonal price, or the main price. */
  currentPrice?: number;
  /** Name of the seasonal price in use now, e.g. "Peak season". */
  currentPriceLabel?: string;
  /** False when the package is set to other months only. */
  inSeason: boolean;
  /** e.g. "Nov–Jan", or "All year". */
  seasonLabel: string;
  /** Month (1–12) it opens next, when out of season. */
  nextOpen?: number;
};

/** Fetch all packages ordered by `order` field, then by creation date */
const ALL_PACKAGES_QUERY = `
  *[_type == "package"] | order(order asc, _createdAt asc) {
    _id,
    title,
    slug,
    "image": image.asset->url,
    location,
    duration,
    originalPrice,
    discountedPrice,
    priceUnit,
    isOnSale,
    category,
    highlights,
    overview,
    included,
    excluded,
    itinerary[] {
      day,
      title,
      description
    },
    order,
    availableMonths,
    seasonTags,
    bestTime,
    seasonalPrices[] { label, months, price },
    hotels[] { nights, place, hotel, level },
    mealPlan,
    vehicle,
    pickup,
    drop,
    goodFor,
    groupMin,
    groupMax,
    pace,
    _updatedAt
  }
`;

/** Fetch a single package by its slug */
const PACKAGE_BY_SLUG_QUERY = `
  *[_type == "package" && slug.current == $slug][0] {
    _id,
    title,
    slug,
    "image": image.asset->url,
    "coverImage": coverImage.asset->url,
    location,
    duration,
    originalPrice,
    discountedPrice,
    priceUnit,
    isOnSale,
    category,
    highlights,
    overview,
    included,
    excluded,
    itinerary[] {
      day,
      title,
      description
    },
    order,
    availableMonths,
    seasonTags,
    bestTime,
    seasonalPrices[] { label, months, price },
    hotels[] { nights, place, hotel, level },
    mealPlan,
    vehicle,
    pickup,
    drop,
    goodFor,
    groupMin,
    groupMax,
    pace,
    "gallery": gallery[] { "url": asset->url, alt },
    faqs[] { q, a },
    thingsToCarry,
    paymentTerms,
    cancellationPolicy
  }
`;

/** Adds the display price and this month's season facts (India time). */
function withSeason(pkg: SanityPackage, now = new Date()): SanityPackage {
  const month = indiaMonth(now);
  const seasonal = seasonalPriceFor(pkg, month);
  const currentPrice = seasonal?.price ?? pkg.discountedPrice ?? pkg.originalPrice;
  return {
    ...pkg,
    currentPrice,
    currentPriceLabel: seasonal?.label,
    price: currentPrice != null ? "\u20b9" + currentPrice.toLocaleString("en-IN") : (pkg.price ?? "\u2014"),
    inSeason: isInSeason(pkg, month),
    seasonLabel: monthRange(pkg.availableMonths),
    nextOpen: nextOpenMonth(pkg, month) ?? undefined,
  };
}

export async function getAllPackages(): Promise<SanityPackage[]> {
  if (!sanityClient) return [];
  const results = await sanityClient.fetch<SanityPackage[]>(
    ALL_PACKAGES_QUERY,
    {},
    { next: { tags: ["sanity"] } },
  );
  return results.map((p) => withSeason(p));
}

export async function getPackageBySlug(
  slug: string,
): Promise<SanityPackage | null> {
  if (!sanityClient) return null;
  const result = await sanityClient.fetch<SanityPackage | null>(
    PACKAGE_BY_SLUG_QUERY,
    { slug },
    { next: { tags: ["sanity", `package-${slug}`] } },
  );
  return result ? withSeason(result) : null;
}

/**
 * Packages to list on the website this month: out-of-season ones left out, and seasonal
 * specials that are on now shown first. (Pages and the sitemap still use getAllPackages.)
 */
export async function getBookablePackages(): Promise<SanityPackage[]> {
  const all = await getAllPackages();
  return inSeasonFirst(
    all.filter((p) => p.inSeason),
    indiaMonth(),
  );
}
