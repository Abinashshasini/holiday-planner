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
import { FaqItem } from "@/components/home/HomeSections";
import { CircleHelp, Headset } from "lucide-react";
import { btn, IconTile, SectionHead } from "@/components/site/ui";
import { PHONE_DISPLAY, SITE_URL, telLink, PAGE_IMAGES, ogImages } from "@/components/site/data";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const packages = await getBookablePackages().catch(() => []);
  const description = `${packages.length || "Our"} Odisha and Gangasagar tour packages: Puri, Konark, Chilika, Satkosia and more. Hotel, car and darshan help included. Free quote within an hour.`.replace(/\s+/g, " ");
  return {
    title: "Odisha & Gangasagar Tour Packages | Free Quote",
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

  // A short buyer's guide, as visible FAQs (and FAQ schema).
  const guideFaqs = [
    {
      q: "How much does an Odisha tour package cost?",
      a: "It depends on the number of days, the hotel level, the car and the season. Send us your dates and who is coming, and we reply with one clear price for your group, usually within an hour. Hotel, AC car with driver and temple help are included; each package lists exactly what is.",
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
        lead={<p>Tap &ldquo;Get a quote&rdquo; on any trip for one clear price for your group, usually within an hour. Hotel, car with driver and darshan help are included; each package lists exactly what is and isn&rsquo;t.</p>}
      />

      <Band tone="cream" aria-label="All packages">
        <div className="wrap pt-6 pb-16 md:pb-24">
        {packages.length ? (
          <PackageFilters chips={chips} total={packages.length}>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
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
        <div className="mt-10 flex flex-col items-start gap-4 rounded-[24px] bg-paper p-6 sm:flex-row sm:items-center md:p-7">
          <IconTile icon={Headset} tone="ink" />
          <p className="text-[17px] text-[#3F3B35]">
            <span className="font-semibold text-ink">Want different days, hotels or places?</span> We&rsquo;ll build a plan for your dates and budget.
          </p>
          <a href={telLink} className={`${btn.dark} sm:ml-auto`}>
            Call {PHONE_DISPLAY}
          </a>
        </div>

        <section aria-labelledby="odisha-guide" className="mt-20 grid gap-10 md:mt-28 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-16">
          <div className="flex flex-col gap-4 md:sticky md:top-28 md:self-start">
            <SectionHead id="odisha-guide" eyebrow="Buyer’s guide" icon={CircleHelp} title="Planning an Odisha tour" />
            <p className="text-[17px] leading-relaxed text-body">
              Most Odisha tours start in Bhubaneswar and cover Puri, Konark and Chilika in 3 to 6 days. We are a Bhubaneswar team, so the car, driver and hotels are
              ours to arrange directly, and every plan can be changed.
            </p>
          </div>
          <div className="border-t-2 border-ink">
            {guideFaqs.map((f, i) => (
              <FaqItem key={f.q} q={f.q} a={f.a} open={i === 0} name="packages-faq" n={i + 1} />
            ))}
          </div>
        </section>
        </div>
      </Band>

    </>
  );
}
