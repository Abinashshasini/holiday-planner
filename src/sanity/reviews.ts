import { sanityClient } from "./client";

export type ReviewPhoto = { url: string; alt: string; width: number; height: number; lqip?: string };
export type Review = {
  _id: string;
  name: string;
  trip?: string;
  rating: number;
  date: string; // YYYY-MM-DD
  text: string;
  photos: ReviewPhoto[];
  googleUrl?: string;
  packageSlug?: string;
};

const FIELDS = `{
  _id, name, trip, rating, date, text, googleUrl,
  "packageSlug": package->slug.current,
  "photos": coalesce(photos[]{
    "url": asset->url,
    "alt": coalesce(alt, ""),
    "width": asset->metadata.dimensions.width,
    "height": asset->metadata.dimensions.height,
    "lqip": asset->metadata.lqip
  }, [])
}`;

async function fetchReviews(filter: string, params: Record<string, string> = {}, limit = 50): Promise<Review[]> {
  if (!sanityClient) return [];
  try {
    const rows = await sanityClient.fetch<Review[]>(
      `*[_type == "review" && defined(name) && defined(text) ${filter}] | order(date desc) [0...${limit}] ${FIELDS}`,
      params,
      { next: { tags: ["sanity", "reviews"] } },
    );
    return rows.map((r) => ({ ...r, photos: (r.photos ?? []).filter((p) => p.url && p.width && p.height) }));
  } catch {
    return [];
  }
}

/** Homepage: the reviews marked "Show on homepage" (newest first), else the newest 3. */
export async function getHomeReviews(): Promise<Review[]> {
  const featured = await fetchReviews("&& featured == true", {}, 3);
  return featured.length ? featured : fetchReviews("", {}, 3);
}

export const getAllReviews = () => fetchReviews("");

export const getPackageReviews = (slug: string) => fetchReviews("&& package->slug.current == $slug", { slug }, 6);
