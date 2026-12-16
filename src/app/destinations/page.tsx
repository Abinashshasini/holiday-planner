import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { popularCitiesData } from "@/utils";
import { Band } from "@/components/site/Band";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import { ContactBand } from "@/components/home/HomeSections";
import { SITE_URL, PAGE_IMAGES, ogImages } from "@/components/site/data";
import { firstSentence } from "@/components/site/text";

export const metadata: Metadata = {
  title: "Places to Visit in Odisha — Travel Guides",
  description:
    "Travel guides to Bhubaneswar, Puri, Konark, Chilika, Daringbadi, Bhitarkanika, Cuttack and Sambalpur: what to see, when to go, what to eat, and local tips.",
  alternates: { canonical: "/destinations" },
  openGraph: { url: `${SITE_URL}/destinations`, title: "Places to Visit in Odisha | Holiday Planner", images: ogImages(PAGE_IMAGES.destinations, "Places to visit in Odisha") },
};

export default function DestinationsPage() {
  const listJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Places to visit in Odisha",
    itemListElement: popularCitiesData.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/destinations/${c.slug}`, name: c.name })),
  };

  return (
    <>
      <JsonLd data={listJsonLd} />
      <PageIntro
        next="cream"
        marquee={["Puri", "Konark", "Chilika", "Bhubaneswar", "Daringbadi", "Bhitarkanika"]}
        crumbs={[{ name: "Destinations", href: "/destinations" }]}
        eyebrow={`${popularCitiesData.length} places · local guides`}
        title="Places to visit in Odisha"
        image={PAGE_IMAGES.destinations}
        lead={<p>Temples, beaches, lagoons, hills and mangrove forests. Each guide tells you what to see, the best time to go, what to eat, and tips from people who live here.</p>}
      />
      <Band tone="cream" next="ink" shape="wave" aria-label="All destinations">
        <div className="mx-auto max-w-[1200px] px-5 pt-4 pb-14 md:px-6">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {popularCitiesData.map((c) => (
            <li key={c.slug} className="flex">
              <article className="hp-lift relative flex w-full flex-col overflow-hidden rounded-[20px] border border-line bg-white">
                <div className="hp-zoom relative aspect-[3/2] overflow-hidden bg-paper">
                  <Image src={c.image} alt="" fill sizes="(min-width: 1200px) 384px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-[22px]">
                  <p className="text-[13px] text-soft">Best time: {c.bestTimeToVisit}</p>
                  <h2 className="text-xl font-semibold">
                    <Link href={`/destinations/${c.slug}`} className="after:absolute after:inset-0 after:content-['']">
                      {c.name}
                    </Link>
                  </h2>
                  <p className="text-sm text-soft">{firstSentence(c.history)}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
        </div>
      </Band>
      <ContactBand />
    </>
  );
}
