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

  // A short buyer's guide with real numbers from the packages, as visible FAQs (and FAQ schema).
  const perPerson = packages.filter((p) => p.priceUnit !== "per car" && p.priceUnit !== "per group" && p.currentPrice);
  const prices = perPerson.map((p) => p.currentPrice!).sort((a, b) => a - b);
  const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
  const guideFaqs = [
    {
      q: "How much does an Odisha tour package cost?",
      a: prices.length
        ? `Our Odisha packages cost ${inr(prices[0])} to ${inr(prices[prices.length - 1])} per person, with two people sharing a room. The price includes the hotel, an AC car with driver and help at the temples; each package lists exactly what is included.`
        : "Prices depend on the days, hotels and car. Message us your dates and group size for one clear price.",
    },
    {
      q: "What is the best time to visit Odisha?",
      a: "October to March, when it is cool and dry. Rath Yatra in Puri falls in June or July (5 July in 2027), and the monsoon from July to September is green and quiet, with lower hotel prices.",
    },
    {
      q: "How many days do I need for Odisha?",
      a: "Four days covers Bhubaneswar, Puri, Konark and Chilika at a comfortable pace. Add a day or two for the beaches, wildlife at Satkosia or the tribal areas of south Odisha.",
    },
    {
      q: "Can I change a package?",
      a: "Yes. Every plan can be changed: the days, the hotels, the car or the places. Tell us what you want and we send a new plan and price on WhatsApp.",
    },
    {
      q: "How do I book an Odisha tour?",
      a: "Call or WhatsApp us with your dates and how many people are coming. We reply with a day-by-day plan and one price. Pay 10% to confirm, and we send your tour and hotel vouchers on WhatsApp.",
    },
  ];
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guideFaqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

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
      <JsonLd data={faqJsonLd} />
      <PageIntro
        next="cream"
        marquee={["Puri", "Konark", "Gangasagar", "Chilika", "Bhubaneswar", "Daringbadi"]}
        crumbs={[{ name: "Tour packages", href: "/packages" }]}
        eyebrow={packages.length ? `${packages.length} packages · every plan can be changed` : "Every plan can be changed"}
        title="Odisha tour packages"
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

        <section aria-labelledby="odisha-guide" className="mt-16 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] md:gap-12">
          <div className="flex flex-col gap-3">
            <h2 id="odisha-guide" className="font-serif text-[clamp(1.75rem,3.5vw,2.5rem)] leading-tight font-medium">
              Planning an Odisha tour
            </h2>
            <p className="text-body">
              Most Odisha tours start in Bhubaneswar and cover Puri, Konark and Chilika in 3 to 6 days. We are a Bhubaneswar team, so the car, driver and hotels are
              ours to arrange directly, and every plan can be changed.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            {guideFaqs.map((f, i) => (
              <details key={f.q} name="packages-faq" open={i === 0} className="hp-acc group rounded-2xl border border-[#d6c8b2] bg-white transition-colors open:border-ink hover:border-[#b9a88e]">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full border border-[#d6c8b2] text-lg leading-none transition-[transform,background-color,color] duration-300 group-open:rotate-45 group-open:border-ink group-open:bg-ink group-open:text-white">+</span>
                </summary>
                <p className="px-5 pb-5 text-body">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
        </div>
      </Band>

      <ContactBand />
    </>
  );
}
