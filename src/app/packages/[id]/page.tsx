import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAllPackages, getPackageBySlug, type SanityPackage } from "@/sanity/queries";
import { getPackageReviews } from "@/sanity/reviews";
import ReviewCards from "@/components/reviews/ReviewCards";
import PackageCard from "@/components/site/PackageCard";
import { HOURS, PHONE_DISPLAY, SITE_NAME, SITE_URL, telLink, whatsappLink } from "@/components/site/data";
import { ChatIcon, PhoneIcon } from "@/components/site/icons";
import { RiseLine } from "@/components/motion";
import {
  BedDouble,
  CalendarRange,
  CarFront,
  Check,
  ChevronRight,
  Clock,
  Gauge,
  House,
  IndianRupee,
  MapPin,
  Navigation,
  ScrollText,
  Users,
  Utensils,
  X,
  type LucideIcon,
} from "lucide-react";
import { btn, CheckList } from "@/components/site/ui";
import { FaqItem } from "@/components/home/HomeSections";
import { ParallaxImage } from "@/components/motion/Cinematic";
import { fullMonth, monthRange } from "@/lib/package-season";

const MEALS: Record<string, string> = {
  none: "No meals included",
  breakfast: "Breakfast every day",
  "breakfast-dinner": "Breakfast and dinner",
  all: "All meals",
};
const PACE: Record<string, string> = {
  relaxed: "Relaxed: short drives, free time",
  moderate: "Moderate: some long days",
  packed: "Packed: lots in a short time",
};

function groupSize(min?: number, max?: number): string | null {
  if (min && max) return min === max ? `${min} people` : `${min}–${max} people`;
  if (max) return `Up to ${max} people`;
  if (min) return `${min}+ people`;
  return null;
}

// Pages are built ahead of time for every package and refreshed when Sanity publishes.
export const revalidate = 3600;

export async function generateStaticParams() {
  const packages = await getAllPackages().catch(() => []);
  return packages.map((pkg) => ({ id: pkg.slug.current }));
}

const getPackage = (slug: string) => getPackageBySlug(slug).catch(() => null);

/** A share-sized version of a Sanity photo (1200×630, cropped). */
function shareImage(url?: string) {
  return url ? `${url}?w=1200&h=630&fit=crop&auto=format` : undefined;
}

/** Meta description, at most ~155 characters, never cut mid-word. */
function describe(pkg: SanityPackage): string {
  const tail = ` ${pkg.duration}. Free quote on WhatsApp.`;
  let lead = pkg.overview?.split(/(?<=\.)\s/)[0] ?? `${pkg.duration} tour of ${pkg.location}.`;
  const room = 155 - tail.length;
  if (lead.length > room) lead = lead.slice(0, room - 1).replace(/[\s,;:]+\S*$/, "") + "…";
  return lead + tail;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const pkg = await getPackage(id);
  if (!pkg) return { title: "Package not found", robots: { index: false } };
  const title = `${pkg.title} — ${pkg.duration}`;
  const description = describe(pkg);
  const image = shareImage(pkg.coverImage ?? pkg.image);
  return {
    // Long names skip the "| Holiday Planner" suffix so search results don't cut them off.
    title: title.length > 50 ? { absolute: title } : title,
    description,
    alternates: { canonical: `/packages/${pkg.slug.current}` },
    openGraph: {
      type: "website",
      url: `${SITE_URL}/packages/${pkg.slug.current}`,
      title,
      description,
      ...(image ? { images: [{ url: image, width: 1200, height: 630, alt: pkg.title }] } : {}),
    },
    twitter: { card: "summary_large_image", title, description, ...(image ? { images: [image] } : {}) },
  };
}

export default async function PackagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [pkg, all, reviews] = await Promise.all([getPackage(id), getAllPackages().catch(() => []), getPackageReviews(id)]);
  if (!pkg) notFound();

  const url = `${SITE_URL}/packages/${pkg.slug.current}`;
  const photo = pkg.coverImage ?? pkg.image;
  const askPrice = whatsappLink(`Hi Holiday Planner, I'd like a quote for "${pkg.title}". My dates: `);
  const related = all
    .filter((p) => p.slug.current !== pkg.slug.current && (p.category === pkg.category || p.location === pkg.location))
    .concat(all.filter((p) => p.slug.current !== pkg.slug.current))
    .filter((p, i, arr) => arr.findIndex((x) => x._id === p._id) === i)
    .slice(0, 3);

  const tripJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "@id": `${url}#trip`,
    name: pkg.title,
    description: pkg.overview || describe(pkg),
    url,
    ...(photo ? { image: photo } : {}),
    touristType: pkg.category || undefined,
    ...(pkg.itinerary?.length
      ? {
          itinerary: {
            "@type": "ItemList",
            numberOfItems: pkg.itinerary.length,
            itemListElement: pkg.itinerary.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: `Day ${d.day}: ${d.title}`, description: d.description })),
          },
        }
      : {}),
    provider: { "@type": "TravelAgency", "@id": `${SITE_URL}/#business`, name: SITE_NAME },
  };

  const faqJsonLd = pkg.faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: pkg.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }
    : null;

  // Quick facts, shown only when filled in Sanity.
  const facts = [
    { label: "Duration", value: pkg.duration, icon: Clock },
    { label: "Best time to go", value: pkg.bestTime ?? (pkg.availableMonths?.length ? monthRange(pkg.availableMonths) : null), icon: CalendarRange },
    { label: "Group size", value: groupSize(pkg.groupMin, pkg.groupMax), icon: Users },
    { label: "Pace", value: pkg.pace ? PACE[pkg.pace] : null, icon: Gauge },
    { label: "Meals", value: pkg.mealPlan ? MEALS[pkg.mealPlan] : null, icon: Utensils },
    { label: "Car", value: pkg.vehicle, icon: CarFront },
    { label: "Pick-up", value: pkg.pickup, icon: MapPin },
    { label: "Drop", value: pkg.drop ?? (pkg.pickup ? "Same as pick-up" : null), icon: Navigation },
  ].filter((f): f is { label: string; value: string; icon: LucideIcon } => Boolean(f.value));
  const seasonal = (pkg.availableMonths?.length ?? 0) > 0 && (pkg.availableMonths?.length ?? 0) < 12;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Tour packages", item: `${SITE_URL}/packages` },
      { "@type": "ListItem", position: 3, name: pkg.title, item: url },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(tripJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {faqJsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} /> : null}

      <article className="wrap flex flex-col gap-8 pt-6 pb-20 md:pt-10">
        <nav aria-label="Breadcrumb" className="text-sm text-soft">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li className="flex items-center gap-1.5">
              <Link href="/" className="inline-flex items-center gap-1.5 hover:underline">
                <House aria-hidden="true" className="size-3.5" strokeWidth={2} />
                Home
              </Link>
              <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
            </li>
            <li className="flex items-center gap-1.5">
              <Link href="/packages" className="hover:underline">Tour packages</Link>
              <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
            </li>
            <li aria-current="page" className="max-w-[60vw] truncate font-medium text-ink">{pkg.title}</li>
          </ol>
        </nav>

        <header className="flex flex-col gap-4">
          <p className="inline-flex flex-wrap items-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-saffron-deep uppercase">
            <MapPin aria-hidden="true" className="size-4" strokeWidth={2} />
            {pkg.duration}
            {pkg.location ? ` · ${pkg.location}` : ""}
          </p>
          <h1 className="max-w-[22ch] font-serif text-[clamp(2.5rem,5vw,4.25rem)] font-medium tracking-[-0.035em]">
            <RiseLine delay={0.05}>{pkg.title}</RiseLine>
          </h1>
          <a href={askPrice} data-service="package" data-package-name={pkg.title} data-package-slug={pkg.slug.current} className={`${btn.saffron} self-start lg:hidden`}>
            <ChatIcon /> Get a free quote
          </a>
          {!pkg.inSeason && pkg.nextOpen ? (
            <p className="mt-2 rounded-2xl border border-[#ebc89c] bg-saffron-wash px-5 py-4 text-[17px]">
              <strong>This trip runs {pkg.seasonLabel}.</strong> The next one starts in {fullMonth(pkg.nextOpen)}. Message us now to plan ahead and get the best hotels.
            </p>
          ) : seasonal ? (
            <p className="mt-1 self-start rounded-full bg-saffron-wash px-3.5 py-1.5 text-sm font-semibold">In season now · runs {pkg.seasonLabel}</p>
          ) : null}
        </header>

        {photo ? (
          <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] bg-paper shadow-soft md:aspect-[21/9]">
            <ParallaxImage>
              <Image src={photo} alt={pkg.title} fill preload fetchPriority="high" sizes="(min-width: 1200px) 1152px, 100vw" className="object-cover" />
            </ParallaxImage>
          </div>
        ) : null}

        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex min-w-0 flex-col gap-12">
            {facts.length ? (
              <section aria-labelledby="facts" className="flex flex-col gap-4">
                <h2 id="facts" className="sr-only">Trip at a glance</h2>
                <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  {facts.map((f) => (
                    <div key={f.label} className="flex flex-col gap-2 rounded-[20px] bg-white p-4 ring-1 ring-line">
                      <f.icon aria-hidden="true" className="size-5 text-saffron-deep" strokeWidth={1.8} />
                      <dt className="text-[12px] font-semibold tracking-[0.08em] text-soft uppercase">{f.label}</dt>
                      <dd className="text-[15px] leading-snug font-semibold">{f.value}</dd>
                    </div>
                  ))}
                </dl>
                {pkg.goodFor?.length ? (
                  <p className="flex flex-wrap items-center gap-2 text-[15px]">
                    <span className="font-semibold">Good for:</span>
                    {pkg.goodFor.map((g) => (
                      <span key={g} className="rounded-full bg-[#ecf6ee] px-3 py-1 text-sm font-semibold text-[#166534]">{g}</span>
                    ))}
                  </p>
                ) : null}
              </section>
            ) : null}

            {pkg.overview ? (
              <section aria-labelledby="about-trip" className="flex flex-col gap-3">
                <h2 id="about-trip" className="h-section font-serif tracking-[-0.03em]">About this trip</h2>
                <p className="text-[17px] leading-relaxed text-body">{pkg.overview}</p>
                {pkg.highlights?.length ? (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {pkg.highlights.map((h) => (
                      <li key={h} className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm">{h}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ) : null}

            {pkg.gallery?.length ? (
              <section aria-labelledby="photos" className="flex flex-col gap-4">
                <h2 id="photos" className="h-section font-serif tracking-[-0.03em]">Photos from this trip</h2>
                <ul className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:thin] md:mx-0 md:px-0">
                  {pkg.gallery.map((g, i) => (
                    <li key={`${g.url}-${i}`} className="relative aspect-[4/3] w-[78%] shrink-0 snap-start overflow-hidden rounded-2xl bg-paper sm:w-[46%]">
                      <Image src={`${g.url}?w=900&auto=format`} alt={g.alt ?? `${pkg.title}, photo ${i + 1}`} fill sizes="(min-width: 640px) 46vw, 78vw" className="object-cover" />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {pkg.itinerary?.length ? (
              <section aria-labelledby="plan" className="flex flex-col gap-5">
                <h2 id="plan" className="h-section font-serif tracking-[-0.03em]">The plan, day by day</h2>
                <ol className="relative flex flex-col">
                  {pkg.itinerary.map((d, i) => (
                    <li key={d.day} className="relative flex gap-5 pb-8 last:pb-0">
                      {i < pkg.itinerary.length - 1 ? <span aria-hidden="true" className="absolute top-12 bottom-1 left-[23px] w-0.5 bg-line-strong" /> : null}
                      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-center text-[11px] leading-none font-semibold text-white">
                        <span>
                          Day
                          <span className="block font-serif text-lg leading-none text-saffron-light">{d.day}</span>
                        </span>
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5 rounded-[20px] bg-white p-5 ring-1 ring-line">
                        <h3 className="text-lg font-semibold">{d.title}</h3>
                        <p className="text-body">{d.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            {pkg.hotels?.length ? (
              <section aria-labelledby="stay" className="flex flex-col gap-4">
                <h2 id="stay" className="h-section font-serif tracking-[-0.03em]">Where you&rsquo;ll stay</h2>
                <ul className="flex flex-col overflow-hidden rounded-[20px] bg-white ring-1 ring-line">
                  {pkg.hotels.map((h, i) => (
                    <li key={`${h.place}-${i}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[#efe6d8] px-5 py-4 first:border-t-0">
                      <div className="flex items-center gap-4">
                        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-2xl bg-saffron-wash text-saffron-deep">
                          <BedDouble className="size-5" strokeWidth={1.8} />
                        </span>
                        <span className="flex flex-col">
                          <span className="font-semibold">{h.place}{h.hotel ? ` · ${h.hotel}` : ""}</span>
                          {h.nights ? <span className="text-sm text-soft">{h.nights}</span> : null}
                        </span>
                      </div>
                      {h.level ? <span className="rounded-full bg-paper px-3 py-1 text-sm font-semibold">{h.level}</span> : null}
                    </li>
                  ))}
                </ul>
                {pkg.mealPlan ? (
                  <p className="inline-flex items-center gap-2 text-body">
                    <Utensils aria-hidden="true" className="size-4 text-saffron-deep" /> Meals: {MEALS[pkg.mealPlan]}.
                  </p>
                ) : null}
              </section>
            ) : null}

            {pkg.included?.length || pkg.excluded?.length ? (
              <section aria-labelledby="covers" className="flex flex-col gap-6">
                <h2 id="covers" className="h-section font-serif tracking-[-0.03em]">What is included</h2>
                <div className="grid gap-6 sm:grid-cols-2">
                  {pkg.included?.length ? (
                    <div className="flex flex-col gap-4 rounded-[20px] bg-white p-6 ring-1 ring-line">
                      <h3 className="text-lg font-semibold">Included</h3>
                      <ul className="flex flex-col gap-3 text-[#3F3B35]">
                        {pkg.included.map((x) => (
                          <li key={x} className="flex items-start gap-3">
                            <span aria-hidden="true" className="mt-0.5 grid size-[22px] shrink-0 place-items-center rounded-full bg-[#dcf2e3] text-[#15803D]">
                              <Check className="size-3.5" strokeWidth={3} />
                            </span>
                            {x}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {pkg.excluded?.length ? (
                    <div className="flex flex-col gap-4 rounded-[20px] bg-white p-6 ring-1 ring-line">
                      <h3 className="text-lg font-semibold">Not included</h3>
                      <ul className="flex flex-col gap-3 text-[#3F3B35]">
                        {pkg.excluded.map((x) => (
                          <li key={x} className="flex items-start gap-3">
                            <span aria-hidden="true" className="mt-0.5 grid size-[22px] shrink-0 place-items-center rounded-full bg-paper text-soft">
                              <X className="size-3.5" strokeWidth={3} />
                            </span>
                            {x}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </section>
            ) : null}

            {pkg.thingsToCarry?.length ? (
              <section aria-labelledby="carry" className="flex flex-col gap-4">
                <h2 id="carry" className="h-section font-serif tracking-[-0.03em]">What to carry</h2>
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {pkg.thingsToCarry.map((x) => (
                    <li key={x} className="flex items-start gap-3 rounded-2xl bg-white px-4 py-3 text-[#3F3B35] ring-1 ring-line">
                      <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-saffron-deep" strokeWidth={2.5} />
                      {x}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {pkg.faqs?.length ? (
              <section aria-labelledby="trip-faq" className="flex flex-col gap-4">
                <h2 id="trip-faq" className="h-section font-serif tracking-[-0.03em]">Questions about this trip</h2>
                <div className="border-t-2 border-ink">
                  {pkg.faqs.map((f, i) => (
                    <FaqItem key={f.q} q={f.q} a={f.a} open={i === 0} name="trip-faq" n={i + 1} />
                  ))}
                </div>
              </section>
            ) : null}

            <section aria-labelledby="terms" className="grid gap-4 sm:grid-cols-2">
              <h2 id="terms" className="sr-only">Payment and cancellation</h2>
              <div className="flex flex-col gap-2 rounded-[20px] bg-white p-6 ring-1 ring-line">
                <h3 className="inline-flex items-center gap-2 text-lg font-semibold">
                  <IndianRupee aria-hidden="true" className="size-5 text-saffron-deep" strokeWidth={1.8} /> Payment
                </h3>
                <p className="whitespace-pre-line text-body">{pkg.paymentTerms || "Pay 10% to confirm your booking. The rest is paid before the trip starts."}</p>
              </div>
              <div className="flex flex-col gap-2 rounded-[20px] bg-white p-6 ring-1 ring-line">
                <h3 className="inline-flex items-center gap-2 text-lg font-semibold">
                  <ScrollText aria-hidden="true" className="size-5 text-saffron-deep" strokeWidth={1.8} /> Cancellation
                </h3>
                {pkg.cancellationPolicy ? (
                  <p className="whitespace-pre-line text-body">{pkg.cancellationPolicy}</p>
                ) : (
                  <p className="text-body">
                    See our{" "}
                    <Link href="/terms" className="font-semibold underline underline-offset-4">booking terms</Link>{" "}
                    for refunds and changes.
                  </p>
                )}
              </div>
            </section>
          </div>

          <aside aria-label="Get a quote" className="flex flex-col gap-5 rounded-[28px] bg-white p-7 shadow-lift ring-1 ring-line lg:sticky lg:top-28">
            <div className="flex flex-col gap-2">
              <p className="text-[13px] font-semibold tracking-[0.14em] text-saffron-deep uppercase">Free quote</p>
              <p className="font-serif text-[30px] leading-tight tracking-[-0.03em]">Get the price for your group</p>
              <p className="text-[15px] text-soft">Tell us your dates and who is coming. You get one clear price on WhatsApp, usually within an hour.</p>
            </div>
            <a href={askPrice} data-service="package" data-package-name={pkg.title} data-package-slug={pkg.slug.current} className="flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-saffron text-[17px] font-semibold text-white hover:bg-saffron-deep">
              <ChatIcon /> Get a quote on WhatsApp
            </a>
            <a href={telLink} className="flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-line-strong text-[17px] font-semibold">
              <PhoneIcon /> Call {PHONE_DISPLAY}
            </a>
            <div className="border-t border-[#EDE8DF] pt-5">
              <CheckList
                className="text-[15px]"
                items={[`Reply within 1 hour, ${HOURS}`, pkg.paymentTerms ? "Easy payment terms, see below" : "Pay 10% to confirm", "Change hotel, days or places"]}
              />
            </div>
          </aside>
        </div>

        {reviews.length ? (
          <section aria-labelledby="trip-reviews" className="flex flex-col gap-6 pt-6">
            <h2 id="trip-reviews" className="h-section font-serif tracking-[-0.03em]">What travellers said about this trip</h2>
            <ReviewCards reviews={reviews} />
          </section>
        ) : null}

        {related.length ? (
          <section aria-labelledby="more" className="flex flex-col gap-6 pt-6">
            <h2 id="more" className="h-section font-serif tracking-[-0.03em]">You might also like</h2>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <li key={p._id} className="flex">
                  <PackageCard pkg={p} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
    </>
  );
}
