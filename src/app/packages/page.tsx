import type { Metadata } from "next";
import { getBookablePackages } from "@/sanity/queries";
import { Band } from "@/components/site/Band";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import PackageCard from "@/components/site/PackageCard";
import PackageFilters, { type FilterChip } from "@/components/site/PackageFilters";

const SEASON_TAGS: Record<string, string> = {
  winter: "Winter",
  summer: "Summer",
  monsoon: "Monsoon",
  festival: "Festivals",
  pilgrimage: "Pilgrimage",
  weekend: "Weekend getaways",
};

const tagKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
import { ContactBand } from "@/components/home/HomeSections";
import { PHONE_DISPLAY, SITE_URL, telLink, PAGE_IMAGES, ogImages } from "@/components/site/data";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const packages = await getBookablePackages().catch(() => []);
  const prices = packages.map((p) => p.discountedPrice ?? p.originalPrice).filter((n): n is number => n != null);
  const from = prices.length ? `from ₹${Math.min(...prices).toLocaleString("en-IN")}` : "";
  const description = `${packages.length || "Our"} Odisha and Gangasagar tour packages${from ? ` ${from}` : ""}: Puri, Konark, Chilika, Satkosia and more. Hotel, car and darshan help included. Every plan can be changed.`.replace(/\s+/g, " ");
  return {
    title: "Odisha & Gangasagar Tour Packages with Prices",
    description,
    alternates: { canonical: "/packages" },
    openGraph: { url: `${SITE_URL}/packages`, title: "Odisha & Gangasagar Tour Packages | Holiday Planner", description, images: ogImages(PAGE_IMAGES.tours, "Odisha tour packages") },
  };
}

export default async function PackagesPage() {
  const packages = await getBookablePackages().catch(() => []);

  // Filter chips: season tags first, then "good for" groups, each only if a package uses it.
  const tagsOf = (p: (typeof packages)[number]) => [...(p.seasonTags ?? []), ...(p.goodFor ?? []).map(tagKey)];
  const count = (key: string) => packages.filter((p) => tagsOf(p).includes(key)).length;
  const goodFor = [...new Set(packages.flatMap((p) => p.goodFor ?? []))];
  const chips: FilterChip[] = [
    ...Object.entries(SEASON_TAGS).map(([value, label]) => ({ value, label, count: count(value) })),
    ...goodFor.map((g) => ({ value: tagKey(g), label: g, count: count(tagKey(g)) })),
  ].filter((c) => c.count > 0);

  const listJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Odisha and Gangasagar tour packages",
    url: `${SITE_URL}/packages`,
    numberOfItems: packages.length,
    itemListElement: packages.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/packages/${p.slug.current}`, name: p.title })),
  };

  return (
    <>
      <JsonLd data={listJsonLd} />
      <PageIntro
        next="cream"
        marquee={["Puri", "Konark", "Gangasagar", "Chilika", "Bhubaneswar", "Daringbadi"]}
        crumbs={[{ name: "Tour packages", href: "/packages" }]}
        eyebrow={packages.length ? `${packages.length} packages · every plan can be changed` : "Every plan can be changed"}
        title="Tour packages"
        image={PAGE_IMAGES.tours}
        lead={<p>Prices are per person with two sharing a room, unless a package says per car. Hotel, car with driver and darshan help are included; each package lists exactly what is and isn&rsquo;t.</p>}
      />

      <Band tone="cream" next="ink" shape="hills" aria-label="All packages">
        <div className="mx-auto max-w-[1200px] px-5 pt-4 pb-14 md:px-6">
        {packages.length ? (
          <PackageFilters chips={chips} total={packages.length}>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((p) => (
                <li key={p._id} className="flex" data-tags={tagsOf(p).join(" ")}>
                  <PackageCard pkg={p} headingLevel={2} />
                </li>
              ))}
            </ul>
          </PackageFilters>
        ) : (
          <p className="rounded-2xl bg-paper p-6">Packages are loading slowly right now. Call {PHONE_DISPLAY} and we&rsquo;ll tell you about them.</p>
        )}
        <p className="mt-8 rounded-2xl bg-paper px-[22px] py-[18px] text-[#3F3B35]">
          Want different days, hotels or places?{" "}
          <a href={telLink} className="font-semibold underline underline-offset-4">
            Call {PHONE_DISPLAY}
          </a>{" "}
          and we&rsquo;ll build a plan for your dates and budget.
        </p>
        </div>
      </Band>

      <ContactBand />
    </>
  );
}
