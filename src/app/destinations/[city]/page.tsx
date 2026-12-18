import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { popularCitiesData } from "@/utils";
import { getBookablePackages } from "@/sanity/queries";
import { Band } from "@/components/site/Band";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import PackageCard from "@/components/site/PackageCard";
import { ContactBand } from "@/components/home/HomeSections";
import { SITE_URL, whatsappLink } from "@/components/site/data";
import { ChatIcon } from "@/components/site/icons";

export const revalidate = 3600;

export function generateStaticParams() {
  return popularCitiesData.map((c) => ({ city: c.slug }));
}

const findCity = (slug: string) => popularCitiesData.find((c) => c.slug === slug);

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const { city } = await params;
  const c = findCity(city);
  if (!c) return { title: "Destination not found", robots: { index: false } };
  const top = c.attractions.slice(0, 3).map((a) => a.name.replace(/\s*\(.*?\)/g, "")).join(", ");
  const full = `${c.name} travel guide: ${top}, the best time to visit, local food and tips from a Bhubaneswar travel team.`;
  const description = full.length > 158 ? `${full.slice(0, 157).replace(/[\s,]+\S*$/, "")}…` : full;
  return {
    title: `${c.name}: Places to See, Best Time & Food`,
    description,
    alternates: { canonical: `/destinations/${c.slug}` },
    openGraph: { url: `${SITE_URL}/destinations/${c.slug}`, title: `${c.name} travel guide | Holiday Planner`, description, images: [{ url: c.image, alt: c.name }] },
  };
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const c = findCity(city);
  if (!c) notFound();

  // Packages that visit this place (matched on the place name in the package's places or title).
  const key = c.name.split(" ")[0].toLowerCase();
  const packages = (await getBookablePackages().catch(() => [])).filter((p) => `${p.location} ${p.title}`.toLowerCase().includes(key)).slice(0, 3);

  const placeJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: c.name,
    url: `${SITE_URL}/destinations/${c.slug}`,
    description: c.history.split(/(?<=\.)\s/)[0],
    image: c.image,
    containedInPlace: { "@type": "State", name: "Odisha" },
    includesAttraction: c.attractions.map((a) => ({ "@type": "TouristAttraction", name: a.name, description: a.desc })),
  };

  return (
    <>
      <JsonLd data={placeJsonLd} />
      <PageIntro
        next="cream"
        marquee={c.attractions.map((a) => a.name)}
        crumbs={[
          { name: "Destinations", href: "/destinations" },
          { name: c.name, href: `/destinations/${c.slug}` },
        ]}
        eyebrow="Odisha, India"
        title={`${c.name} travel guide`}
        image={c.image}
        lead={<p>Best time to visit: {c.bestTimeToVisit}</p>}
      />

      <Band tone="cream" next={packages.length ? "white" : "ink"} shape="curve" aria-label={`${c.name} guide`}>
      <div className="mx-auto grid max-w-[1200px] items-start gap-12 px-5 pt-12 pb-14 md:px-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-14">
          <section aria-labelledby="about-place" className="flex flex-col gap-4">
            <h2 id="about-place" className="font-serif text-[30px] font-medium">About {c.name}</h2>
            <div className="hp-prose">
              <p>{c.history}</p>
            </div>
          </section>

          <section aria-labelledby="see" className="flex flex-col gap-5">
            <h2 id="see" className="font-serif text-[30px] font-medium">What to see</h2>
            <ol className="border-b border-line">
              {c.attractions.map((a, i) => (
                <li key={a.name} className="flex gap-5 border-t border-line py-5">
                  <span aria-hidden="true" className="w-8 shrink-0 font-serif text-2xl leading-none text-saffron-deep">{i + 1}</span>
                  <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="text-lg font-semibold">{a.name}</h3>
                    <p className="text-body">{a.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="tips" className="flex flex-col gap-4">
            <h2 id="tips" className="font-serif text-[30px] font-medium">Tips before you go</h2>
            <div className="hp-prose">
              <ul>
                {c.travelTips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <aside aria-label={`${c.name} at a glance`} className="flex flex-col gap-6 lg:sticky lg:top-6">
          <div className="flex flex-col gap-3 rounded-[20px] border border-line bg-white p-6">
            <h2 className="text-sm font-semibold tracking-wide text-soft uppercase">Best time to visit</h2>
            <p className="font-serif text-2xl">{c.bestTimeToVisit}</p>
          </div>
          <div className="flex flex-col gap-3 rounded-[20px] border border-line bg-white p-6">
            <h2 className="text-sm font-semibold tracking-wide text-soft uppercase">Food to try</h2>
            <ul className="flex flex-wrap gap-2">
              {c.localFood.map((f) => (
                <li key={f} className="rounded-full border border-line bg-cream px-3 py-1.5 text-sm">{f}</li>
              ))}
            </ul>
          </div>
          <a href={whatsappLink(`Hi, I'd like to plan a trip to ${c.name}.`)} className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-ink px-6 text-[17px] font-semibold text-white">
            <ChatIcon /> Plan a {c.name} trip
          </a>
        </aside>
      </div>
      </Band>

      {packages.length ? (
        <Band tone="white" next="ink" shape="hills" aria-labelledby="pk">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-14 md:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="pk" className="font-serif text-[30px] font-medium">Packages that visit {c.name}</h2>
              <Link href="/packages" className="border-b-2 border-saffron-light pb-0.5 font-semibold">All packages</Link>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((p) => (
                <li key={p._id} className="flex">
                  <PackageCard pkg={p} />
                </li>
              ))}
            </ul>
          </div>
        </Band>
      ) : null}

      <ContactBand />
    </>
  );
}
