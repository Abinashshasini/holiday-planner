import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { popularCitiesData } from "@/utils";
import { guideFor } from "@/utils/destination-guides";
import { Band } from "@/components/site/Band";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import { FaqItem } from "@/components/home/HomeSections";
import { SITE_URL, PAGE_IMAGES, ogImages, whatsappLink } from "@/components/site/data";
import { ChatIcon } from "@/components/site/icons";
import { firstSentence } from "@/components/site/text";
import { ArrowUpRight, CalendarRange, CircleHelp, Clock, Map as MapIcon, MapPin, Route, Table2 } from "lucide-react";
import { btn, SectionHead, Stepper } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Places to Visit in Odisha — Travel Guides, Routes & Best Time",
  description:
    "Travel guides to Bhubaneswar, Puri, Konark, Chilika, Daringbadi, Bhitarkanika, Cuttack and Sambalpur: what to see, how far, how many days, the best time to go and a first-trip route.",
  alternates: { canonical: "/destinations" },
  openGraph: { url: `${SITE_URL}/destinations`, title: "Places to Visit in Odisha | Holiday Planner", images: ogImages(PAGE_IMAGES.destinations, "Places to visit in Odisha") },
};

const ROUTE = [
  { title: "Bhubaneswar", text: "Land here. Old town temples, Udayagiri caves and Dhauli at sunset." },
  { title: "Puri", text: "Early darshan at the Jagannath Temple, then evening on the beach. 1.5 hours away." },
  { title: "Konark", text: "The Sun Temple and Chandrabhaga beach, along the coast road from Puri." },
  { title: "Chilika", text: "A boat from Satapada to see dolphins and the sea mouth, then back to Bhubaneswar." },
];

const FAQS = [
  {
    q: "What are the best places to visit in Odisha?",
    a: "For a first trip: Bhubaneswar for its temples, Puri for the Jagannath Temple and the beach, Konark for the Sun Temple, and Chilika Lake for dolphins and birds. With more time, add Bhitarkanika for crocodiles and mangroves, Daringbadi for the hills, or Sambalpur for Hirakud Dam and weaving villages.",
  },
  {
    q: "How many days do I need for Odisha?",
    a: "Four to five days covers Bhubaneswar, Puri, Konark and Chilika at an easy pace. Seven to nine days lets you add Bhitarkanika, Daringbadi or the tribal south.",
  },
  {
    q: "What is the best time to visit Odisha?",
    a: "October to March, when it is cool and dry. April to June is hot. The monsoon, July to September, is green and quiet but wet. Bhitarkanika is closed from 1 May to 31 July.",
  },
  {
    q: "How do I get around Odisha?",
    a: "By car with a driver. Trains link the big towns, but temples, beaches and the lake are spread out, and a car lets you stop where you like. We send a car and driver for the whole trip.",
  },
];

export default function DestinationsPage() {
  const places = popularCitiesData.map((c) => ({ c, g: guideFor(c.slug) }));

  const listJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Places to visit in Odisha",
    itemListElement: popularCitiesData.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/destinations/${c.slug}`, name: c.name })),
  };
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <JsonLd data={listJsonLd} />
      <JsonLd data={faqJsonLd} />
      <PageIntro
        next="cream"
        marquee={["Puri", "Konark", "Chilika", "Bhubaneswar", "Daringbadi", "Bhitarkanika"]}
        crumbs={[{ name: "Destinations", href: "/destinations" }]}
        eyebrow={`${popularCitiesData.length} places · local guides`}
        title="Places to visit in Odisha"
        image={PAGE_IMAGES.destinations}
        lead={<p>Temples, beaches, lagoons, hills and mangrove forests. Each guide tells you what to see, how to get there, how many days you need, the best time to go and what to eat.</p>}
      />

      <Band tone="cream" aria-label="All destinations">
        <div className="wrap pt-6 pb-16 md:pb-24">
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {places.map(({ c, g }) => (
              <li key={c.slug} className="flex">
                <article className="hp-lift group relative flex w-full flex-col overflow-hidden rounded-[24px] bg-white shadow-soft ring-1 ring-line">
                  <div className="hp-zoom relative aspect-[4/3] overflow-hidden bg-paper">
                    <Image src={c.image} alt="" fill sizes="(min-width: 1360px) 420px, (min-width: 1024px) 31vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                    {g ? <span className="absolute top-4 left-4 rounded-full bg-white/95 px-3 py-1.5 text-[13px] font-semibold text-ink shadow-sm">{g.kind}</span> : null}
                    <span aria-hidden="true" className="absolute right-4 bottom-4 grid size-11 place-items-center rounded-full bg-white text-ink shadow-md transition-transform duration-300 group-hover:-rotate-45">
                      <ArrowUpRight className="size-5 rotate-45" />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-2.5 p-6">
                    <h2 className="text-[22px] font-semibold tracking-[-0.015em]">
                      <Link href={`/destinations/${c.slug}`} className="after:absolute after:inset-0 after:content-['']">
                        {c.name}
                      </Link>
                    </h2>
                    <p className="line-clamp-3 text-[15px] text-soft">{g?.tagline ?? firstSentence(c.history)}</p>
                    <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-1.5 border-t border-line pt-4 text-[13px] font-medium text-body">
                      <li className="inline-flex items-center gap-1.5">
                        <CalendarRange aria-hidden="true" className="size-4 text-saffron-deep" strokeWidth={2} />
                        {c.bestTimeToVisit.split(/[.(]/)[0].trim()}
                      </li>
                      {g?.fromBhubaneswar ? (
                        <li className="inline-flex items-center gap-1.5">
                          <MapPin aria-hidden="true" className="size-4 text-saffron-deep" strokeWidth={2} />
                          {g.fromBhubaneswar.km} km from Bhubaneswar
                        </li>
                      ) : null}
                      {g ? (
                        <li className="inline-flex items-center gap-1.5">
                          <Clock aria-hidden="true" className="size-4 text-saffron-deep" strokeWidth={2} />
                          {g.stay}
                        </li>
                      ) : null}
                    </ul>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      {/* A first trip: the classic four-stop route. */}
      <Band tone="wash" aria-labelledby="first-trip">
        <div className="wrap flex flex-col gap-12 py-16 md:py-24">
          <SectionHead
            id="first-trip"
            eyebrow="First time in Odisha?"
            icon={Route}
            title="The classic route, in 4–5 days"
            lead="Most first trips follow this loop. Every stop is within two hours of the last, and we change the days to your pace."
            action={
              <a href={whatsappLink("Hi Holiday Planner, I'd like a quote for Bhubaneswar, Puri, Konark and Chilika. My dates: ")} data-service="package" data-package-name="Route: Bhubaneswar–Puri–Konark–Chilika" className={btn.dark}>
                <ChatIcon /> Get a quote for this route
              </a>
            }
          />
          <Stepper cols={4} steps={ROUTE} label="The classic Odisha route" />
        </div>
      </Band>

      {/* At a glance: every place in one table. */}
      <Band tone="cream" aria-labelledby="compare">
        <div className="wrap flex flex-col gap-10 py-16 md:py-24">
          <SectionHead id="compare" eyebrow="At a glance" icon={Table2} title="Which places suit your trip" lead="Distances are by road from Bhubaneswar, where most trips start." />
          <div className="min-w-0 overflow-x-auto" tabIndex={0} role="region" aria-label="Odisha places compared">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-ink text-[13px] text-soft">
                  <th scope="col" className="py-3 pr-4 font-medium">Place</th>
                  <th scope="col" className="px-3 py-3 font-medium">Best for</th>
                  <th scope="col" className="px-3 py-3 font-medium">From Bhubaneswar</th>
                  <th scope="col" className="px-3 py-3 font-medium">Days</th>
                  <th scope="col" className="py-3 pl-3 font-medium">Best time</th>
                </tr>
              </thead>
              <tbody>
                {places.map(({ c, g }) => (
                  <tr key={c.slug} className="group border-b border-line-strong">
                    <th scope="row" className="py-5 pr-4">
                      <Link href={`/destinations/${c.slug}`} className="flex flex-col gap-0.5">
                        <span className="text-[18px] font-semibold tracking-[-0.01em] group-hover:text-saffron-deep">{c.name}</span>
                        {g ? <span className="text-[13px] font-normal text-soft">{g.kind}</span> : null}
                      </Link>
                    </th>
                    <td className="px-3 py-5 text-[15px] text-body">{g?.bestFor.slice(0, 2).join(", ")}</td>
                    <td className="px-3 py-5 text-[15px] text-body">{g ? (g.fromBhubaneswar ? `${g.fromBhubaneswar.km} km · ${g.fromBhubaneswar.drive.replace(/^about /, "")}` : "Start here") : ""}</td>
                    <td className="px-3 py-5 text-[15px] whitespace-nowrap text-body">{g?.stay}</td>
                    <td className="py-5 pl-3 text-[15px] text-body">{c.bestTimeToVisit.split(/[.(]/)[0].trim()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Band>

      <Band tone="cream" aria-labelledby="dest-faq">
        <div className="wrap grid gap-10 pb-16 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)] md:gap-20 md:pb-24">
          <div className="flex flex-col gap-6 md:sticky md:top-28 md:self-start">
            <SectionHead id="dest-faq" eyebrow="Planning" icon={CircleHelp} title="Odisha travel questions" />
            <p className="inline-flex items-start gap-2.5 text-[17px] text-body">
              <MapIcon aria-hidden="true" className="mt-1 size-5 shrink-0 text-saffron-deep" strokeWidth={1.8} />
              Not sure which places fit your days? Tell us and we send a route with one clear price.
            </p>
          </div>
          <div className="border-t-2 border-ink">
            {FAQS.map((f, i) => (
              <FaqItem key={f.q} q={f.q} a={f.a} open={i === 0} name="dest-faq" n={i + 1} />
            ))}
          </div>
        </div>
      </Band>
    </>
  );
}
