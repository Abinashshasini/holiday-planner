import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { popularCitiesData } from "@/utils";
import { guideFor, type Season } from "@/utils/destination-guides";
import { getBookablePackages } from "@/sanity/queries";
import { Band } from "@/components/site/Band";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import PackageCard from "@/components/site/PackageCard";
import { FaqItem } from "@/components/home/HomeSections";
import { PlanTripButton } from "@/components/site/PlanTrip";
import { HOURS, SITE_URL, whatsappLink } from "@/components/site/data";
import { ChatIcon } from "@/components/site/icons";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CalendarRange,
  CarFront,
  Clock,
  Compass,
  Landmark,
  MapPin,
  Plane,
  Route,
  Sparkles,
  TrainFront,
  UtensilsCrossed,
} from "lucide-react";
import { btn, CheckList, SectionHead } from "@/components/site/ui";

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
  const full = `${c.name} travel guide: ${top}, how to reach, the best time to visit, a day plan, local food and tips from a Bhubaneswar travel team.`;
  const description = full.length > 158 ? `${full.slice(0, 157).replace(/[\s,]+\S*$/, "")}…` : full;
  return {
    title: `${c.name} Travel Guide: Places to See, How to Reach & Best Time`,
    description,
    alternates: { canonical: `/destinations/${c.slug}` },
    openGraph: { url: `${SITE_URL}/destinations/${c.slug}`, title: `${c.name} travel guide | Holiday Planner`, description, images: [{ url: c.image, alt: c.name }] },
  };
}

const SEASON_TONE: Record<Season["label"], string> = {
  Best: "bg-ink text-white",
  Good: "bg-saffron-wash text-saffron-deep ring-1 ring-[#ebc89c]",
  Hot: "bg-[#fde3cf] text-[#8a3b0c]",
  Wet: "bg-[#e3ecef] text-[#2f4b57]",
  Closed: "bg-[#f3dcdc] text-[#7a2323]",
};

const H2 = "h-section font-serif tracking-[-0.03em]";

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const c = findCity(city);
  if (!c) notFound();
  const g = guideFor(c.slug);

  // Packages that visit this place (matched on the place name in the package's places or title).
  const key = c.name.split(" ")[0].toLowerCase();
  const packages = (await getBookablePackages().catch(() => [])).filter((p) => `${p.location} ${p.title}`.toLowerCase().includes(key)).slice(0, 3);
  const ask = whatsappLink(`Hi Holiday Planner, I'd like a quote for a trip to ${c.name}. My dates: `);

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
  const faqJsonLd = g?.faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: g.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }
    : null;

  const facts = [
    { icon: Landmark, label: "Type of place", value: g?.kind },
    { icon: MapPin, label: "From Bhubaneswar", value: g ? (g.fromBhubaneswar ? `${g.fromBhubaneswar.km} km · ${g.fromBhubaneswar.drive}` : "You start here") : undefined },
    { icon: Clock, label: "Time you need", value: g?.stay },
    { icon: CalendarRange, label: "Best time", value: c.bestTimeToVisit.split(/[.(]/)[0].trim() },
  ].filter((f): f is typeof f & { value: string } => Boolean(f.value));

  return (
    <>
      <JsonLd data={placeJsonLd} />
      {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}
      <PageIntro
        next="cream"
        marquee={c.attractions.map((a) => a.name)}
        crumbs={[
          { name: "Destinations", href: "/destinations" },
          { name: c.name, href: `/destinations/${c.slug}` },
        ]}
        eyebrow={g?.kind ?? "Odisha, India"}
        title={`${c.name} travel guide`}
        image={c.image}
        lead={<p>{g?.tagline ?? `Best time to visit: ${c.bestTimeToVisit}`}</p>}
        actions={
          <a href={ask} data-service="package" data-package-name={`Destination: ${c.name}`} className={btn.saffron}>
            <ChatIcon /> Get a quote for {c.name}
          </a>
        }
      />

      <Band tone="cream" aria-label={`${c.name} guide`}>
        {/* At a glance: a strip of facts between hairlines. */}
        <div className="wrap pt-10">
          <dl className="grid grid-cols-2 border-y-2 border-ink lg:grid-cols-4">
            {facts.map((f, i) => (
              <div key={f.label} className={`flex flex-col gap-2 py-6 pr-4 ${i % 2 ? "border-l border-line-strong pl-5" : ""} lg:border-l lg:pl-8 lg:first:border-l-0 lg:first:pl-0 ${i > 1 ? "border-t border-line-strong lg:border-t-0" : ""}`}>
                <dt className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.14em] text-saffron-deep uppercase">
                  <f.icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={2} />
                  {f.label}
                </dt>
                <dd className="text-[19px] leading-snug font-semibold tracking-[-0.015em] md:text-[22px]">{f.value}</dd>
              </div>
            ))}
          </dl>
          {g?.bestFor.length ? (
            <ul aria-label="Best for" className="flex flex-wrap items-center gap-2 pt-5">
              <li className="mr-1 text-sm text-soft">Best for</li>
              {g.bestFor.map((b) => (
                <li key={b} className="rounded-full bg-white px-3.5 py-1.5 text-sm font-medium ring-1 ring-line">
                  {b}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="wrap grid items-start gap-14 pt-14 pb-16 md:pb-24 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
          <div className="flex min-w-0 flex-col gap-16">
            <section aria-labelledby="about-place" className="flex flex-col gap-5">
              <h2 id="about-place" className={H2}>
                About {c.name}
              </h2>
              <div className="hp-prose max-w-[44em]">
                <p>{c.history}</p>
              </div>
            </section>

            <section aria-labelledby="see" className="flex flex-col gap-6">
              <h2 id="see" className={H2}>
                What to see
              </h2>
              <ol className="border-t-2 border-ink">
                {c.attractions.map((a, i) => (
                  <li key={a.name} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 border-b border-line-strong py-6 md:grid-cols-[4.5rem_minmax(0,1fr)]">
                    <span aria-hidden="true" className="font-serif text-[clamp(2rem,3.2vw,2.75rem)] leading-[0.9] tracking-[-0.05em] text-saffron">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="flex flex-col gap-1.5">
                      <h3 className="text-[20px] leading-snug font-semibold tracking-[-0.015em]">{a.name}</h3>
                      <p className="text-[16px] leading-relaxed text-body">{a.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {g?.plan.length ? (
              <section aria-labelledby="plan" className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <h2 id="plan" className={H2}>
                    {g.plan.length > 1 ? `${c.name} in ${g.plan.length} days` : `A day in ${c.name}`}
                  </h2>
                  <p className="text-[17px] text-body">A relaxed plan we often use. We change it to your dates, pace and hotel.</p>
                </div>
                <ol className="flex flex-col">
                  {g.plan.map((d, i) => (
                    <li key={d.title} className="relative grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-5 pb-10 last:pb-0">
                      {i < g.plan.length - 1 ? <span aria-hidden="true" className="absolute top-14 bottom-0 left-7 border-l-2 border-dashed border-[#e0bd8f]" /> : null}
                      <span className="grid size-14 place-items-center rounded-full bg-ink text-center leading-none text-saffron-light">
                        <span className="flex flex-col gap-0.5">
                          <span className="text-[10px] font-semibold tracking-[0.12em] uppercase">Day</span>
                          <span className="font-serif text-xl">{i + 1}</span>
                        </span>
                      </span>
                      <div className="flex flex-col gap-3 pt-2.5">
                        <h3 className="text-[21px] leading-snug font-semibold tracking-[-0.015em]">{d.title}</h3>
                        <ul className="flex flex-col gap-2">
                          {d.items.map((it) => (
                            <li key={it} className="flex gap-3 text-[16px] leading-relaxed text-body">
                              <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-saffron" />
                              {it}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            {g ? (
              <section aria-labelledby="reach" className="flex flex-col gap-6">
                <h2 id="reach" className={H2}>
                  How to reach {c.name}
                </h2>
                <dl className="border-t-2 border-ink">
                  {[
                    { icon: Plane, label: "By air", text: g.reach.air },
                    { icon: TrainFront, label: "By train", text: g.reach.rail },
                    { icon: CarFront, label: "By road", text: g.reach.road },
                  ].map((r) => (
                    <div key={r.label} className="grid gap-x-8 gap-y-2 border-b border-line-strong py-5 sm:grid-cols-[9rem_minmax(0,1fr)]">
                      <dt className="inline-flex items-center gap-2.5 font-semibold">
                        <r.icon aria-hidden="true" className="size-5 text-saffron-deep" strokeWidth={1.8} />
                        {r.label}
                      </dt>
                      <dd className="text-[16px] leading-relaxed text-body">{r.text}</dd>
                    </div>
                  ))}
                </dl>
                <p className="text-[15px] text-soft">
                  We pick you up from the airport or station with a car and driver.{" "}
                  <Link href="/car-booking" className="font-semibold text-ink underline decoration-saffron-light decoration-2 underline-offset-4">
                    See car rates
                  </Link>
                </p>
              </section>
            ) : null}

            {g?.seasons.length ? (
              <section aria-labelledby="when" className="flex flex-col gap-6">
                <h2 id="when" className={H2}>
                  When to go
                </h2>
                <ul className={`grid gap-px overflow-hidden rounded-[24px] bg-line-strong ring-1 ring-line-strong ${g.seasons.length > 3 ? "sm:grid-cols-2" : "md:grid-cols-3"}`}>
                  {g.seasons.map((s) => (
                    <li key={s.months} className="flex flex-col gap-3 bg-cream p-6">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-serif text-[24px] tracking-[-0.03em]">{s.months}</span>
                        <span className={`rounded-full px-3 py-1 text-[12px] font-bold tracking-wide uppercase ${SEASON_TONE[s.label]}`}>{s.label}</span>
                      </div>
                      <p className="text-[15px] leading-relaxed text-body">{s.text}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {g?.festivals.length ? (
              <section aria-labelledby="festivals" className="flex flex-col gap-6">
                <h2 id="festivals" className={H2}>
                  Festivals and events
                </h2>
                <ul className="grid gap-x-10 sm:grid-cols-2">
                  {g.festivals.map((f) => (
                    <li key={f.name} className="flex flex-col gap-2 border-t border-line-strong py-6">
                      <span className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.14em] text-saffron-deep uppercase">
                        <CalendarDays aria-hidden="true" className="size-4" strokeWidth={2} />
                        {f.when}
                      </span>
                      <h3 className="text-[19px] font-semibold tracking-[-0.015em]">{f.name}</h3>
                      <p className="text-[15px] leading-relaxed text-body">{f.text}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section aria-labelledby="tips" className="flex flex-col gap-5">
              <h2 id="tips" className={H2}>
                Tips before you go
              </h2>
              <CheckList items={c.travelTips} className="mt-1" />
            </section>

            {g?.faqs.length ? (
              <section aria-labelledby="place-faq" className="flex flex-col gap-6">
                <h2 id="place-faq" className={H2}>
                  {c.name}: questions people ask
                </h2>
                <div className="border-t-2 border-ink">
                  {g.faqs.map((f, i) => (
                    <FaqItem key={f.q} q={f.q} a={f.a} open={i === 0} name={`${c.slug}-faq`} n={i + 1} />
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          <aside aria-label={`Plan a ${c.name} trip`} className="flex flex-col gap-6 lg:sticky lg:top-28">
            <div className="flex flex-col gap-5 rounded-[28px] bg-ink p-7 text-cream">
              <p className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-saffron-light uppercase">
                <Sparkles aria-hidden="true" className="size-4" strokeWidth={2} /> Free quote
              </p>
              <p className="font-serif text-[28px] leading-tight tracking-[-0.03em] text-white">Visit {c.name} with a car, hotel and a local plan</p>
              <p className="text-[15px] text-[#CFC8BC]">Tell us your dates and who is coming. One clear price on WhatsApp, usually within an hour ({HOURS}).</p>
              <a href={ask} data-service="package" data-package-name={`Destination: ${c.name}`} className={btn.saffron}>
                <ChatIcon /> Get a quote
              </a>
              <PlanTripButton className={btn.outlineOnDark}>Fill a short form</PlanTripButton>
            </div>
            <div className="flex flex-col gap-4 rounded-[24px] bg-white p-7 ring-1 ring-line">
              <h2 className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-saffron-deep uppercase">
                <UtensilsCrossed aria-hidden="true" className="size-4" strokeWidth={2} /> Food to try
              </h2>
              <ul className="flex flex-wrap gap-2">
                {c.localFood.map((f) => (
                  <li key={f} className="rounded-full border border-line bg-cream px-3 py-1.5 text-sm">
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </Band>

      {packages.length ? (
        <Band tone="paper" aria-labelledby="pk">
          <div className="wrap flex flex-col gap-10 py-16 md:py-24">
            <SectionHead
              id="pk"
              eyebrow="Tour packages"
              icon={Compass}
              title={`Packages that visit ${c.name}`}
              action={
                <Link href="/packages" className={btn.outline}>
                  All packages <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              }
            />
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {packages.map((p) => (
                <li key={p._id} className="flex">
                  <PackageCard pkg={p} />
                </li>
              ))}
            </ul>
          </div>
        </Band>
      ) : null}

      {g?.nearby.length ? (
        <Band tone="cream" aria-labelledby="nearby">
          <div className="wrap flex flex-col gap-8 py-16 md:py-20">
            <SectionHead id="nearby" eyebrow="Add to your trip" icon={Route} title={`Near ${c.name}`} />
            <ul className="grid border-t-2 border-ink sm:grid-cols-2 lg:grid-cols-3 sm:gap-x-10">
              {g.nearby.map((n) => {
                const inner = (
                  <>
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="text-[19px] font-semibold tracking-[-0.015em]">{n.name}</span>
                      <span className="text-[15px] text-soft">{n.note}</span>
                    </span>
                    {n.slug ? (
                      <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full border border-line-strong transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                        <ArrowUpRight className="size-4" />
                      </span>
                    ) : null}
                  </>
                );
                return (
                  <li key={n.name} className="border-b border-line-strong">
                    {n.slug ? (
                      <Link href={`/destinations/${n.slug}`} className="group flex items-center justify-between gap-4 py-5">
                        {inner}
                      </Link>
                    ) : (
                      <div className="flex items-center justify-between gap-4 py-5">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </Band>
      ) : null}
    </>
  );
}
