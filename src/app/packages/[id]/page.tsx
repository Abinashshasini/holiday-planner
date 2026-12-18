import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAllPackages, getPackageBySlug, type SanityPackage } from "@/sanity/queries";
import { getPackageReviews } from "@/sanity/reviews";
import ReviewCards from "@/components/reviews/ReviewCards";
import PackageCard, { packagePrice, priceUnit } from "@/components/site/PackageCard";
import { HOURS, PHONE_DISPLAY, SITE_NAME, SITE_URL, telLink, whatsappLink } from "@/components/site/data";
import { ChatIcon, PhoneIcon } from "@/components/site/icons";
import { RiseLine } from "@/components/motion";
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
  const price = packagePrice(pkg);
  const tail = ` ${pkg.duration}${price ? `, from ${price} ${priceUnit(pkg)}` : ""}.`;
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
  const price = packagePrice(pkg);
  const photo = pkg.coverImage ?? pkg.image;
  const askPrice = whatsappLink(`Hi Holiday Planner, I'm interested in "${pkg.title}". My dates: `);
  const related = all
    .filter((p) => p.inSeason)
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
    ...(pkg.currentPrice
      ? {
          offers: {
            "@type": "Offer",
            price: pkg.currentPrice,
            priceCurrency: "INR",
            url,
            availability: pkg.inSeason ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
            seller: { "@id": `${SITE_URL}/#business` },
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
    { label: "Duration", value: pkg.duration },
    { label: "Best time to go", value: pkg.bestTime ?? (pkg.availableMonths?.length ? monthRange(pkg.availableMonths) : null) },
    { label: "Group size", value: groupSize(pkg.groupMin, pkg.groupMax) },
    { label: "Pace", value: pkg.pace ? PACE[pkg.pace] : null },
    { label: "Meals", value: pkg.mealPlan ? MEALS[pkg.mealPlan] : null },
    { label: "Car", value: pkg.vehicle },
    { label: "Pick-up", value: pkg.pickup },
    { label: "Drop", value: pkg.drop ?? (pkg.pickup ? "Same as pick-up" : null) },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));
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

      <article className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 pt-6 pb-20 md:px-6 md:pt-8">
        <nav aria-label="Breadcrumb" className="text-sm text-soft">
          <ol className="flex flex-wrap gap-1.5">
            <li>
              <Link href="/" className="hover:underline">Home</Link> /
            </li>
            <li>
              <Link href="/packages" className="hover:underline">Tour packages</Link> /
            </li>
            <li aria-current="page" className="text-ink">{pkg.title}</li>
          </ol>
        </nav>

        <header className="flex flex-col gap-2.5">
          <p className="text-sm font-semibold tracking-[0.06em] text-saffron-deep uppercase">
            {pkg.duration}
            {pkg.location ? ` · ${pkg.location}` : ""}
          </p>
          <h1 className="font-serif text-[clamp(2.25rem,4.6vw,3.5rem)] leading-[1.08] font-medium tracking-[-0.02em]">
            <RiseLine delay={0.05}>{pkg.title}</RiseLine>
          </h1>
          {price ? (
            <p className="text-lg lg:hidden">
              From <strong className="text-2xl">{price}</strong> {priceUnit(pkg)}
            </p>
          ) : null}
          {!pkg.inSeason && pkg.nextOpen ? (
            <p className="mt-2 rounded-2xl border border-[#ebc89c] bg-saffron-wash px-5 py-4 text-[17px]">
              <strong>This trip runs {pkg.seasonLabel}.</strong> The next one starts in {fullMonth(pkg.nextOpen)}. Message us now to plan ahead and get the best hotels.
            </p>
          ) : seasonal ? (
            <p className="mt-1 self-start rounded-full bg-saffron-wash px-3.5 py-1.5 text-sm font-semibold">In season now · runs {pkg.seasonLabel}</p>
          ) : null}
        </header>

        {photo ? (
          <div className="relative aspect-[16/9] overflow-hidden rounded-[20px] bg-paper md:aspect-[21/9]">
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
                    <div key={f.label} className="flex flex-col gap-1 rounded-2xl border border-[#e6d8c3] bg-white px-4 py-3.5">
                      <dt className="text-[13px] font-semibold tracking-[0.04em] text-soft uppercase">{f.label}</dt>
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
                <h2 id="about-trip" className="font-serif text-[30px] font-medium">About this trip</h2>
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
                <h2 id="photos" className="font-serif text-[30px] font-medium">Photos from this trip</h2>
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
                <h2 id="plan" className="font-serif text-[30px] font-medium">The plan, day by day</h2>
                <ol className="border-b border-line">
                  {pkg.itinerary.map((d) => (
                    <li key={d.day} className="flex gap-5 border-t border-line py-5">
                      <span className="w-[72px] shrink-0 font-semibold text-saffron-deep">Day {d.day}</span>
                      <div className="flex min-w-0 flex-col gap-1">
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
                <h2 id="stay" className="font-serif text-[30px] font-medium">Where you&rsquo;ll stay</h2>
                <ul className="flex flex-col overflow-hidden rounded-2xl border border-[#e6d8c3] bg-white">
                  {pkg.hotels.map((h, i) => (
                    <li key={`${h.place}-${i}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-[#efe6d8] px-5 py-4 first:border-t-0">
                      <div className="flex flex-col">
                        <span className="font-semibold">{h.place}{h.hotel ? ` · ${h.hotel}` : ""}</span>
                        {h.nights ? <span className="text-sm text-soft">{h.nights}</span> : null}
                      </div>
                      {h.level ? <span className="rounded-full bg-paper px-3 py-1 text-sm font-semibold">{h.level}</span> : null}
                    </li>
                  ))}
                </ul>
                {pkg.mealPlan ? <p className="text-body">Meals: {MEALS[pkg.mealPlan]}.</p> : null}
              </section>
            ) : null}

            {pkg.included?.length || pkg.excluded?.length ? (
              <section aria-labelledby="covers" className="flex flex-col gap-6">
                <h2 id="covers" className="font-serif text-[30px] font-medium">What the price covers</h2>
                <div className="grid gap-6 sm:grid-cols-2">
                  {pkg.included?.length ? (
                    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-[22px]">
                      <h3 className="font-semibold">Included</h3>
                      <ul className="flex flex-col gap-2.5 text-[#3F3B35]">
                        {pkg.included.map((x) => (
                          <li key={x} className="flex gap-2"><span aria-hidden="true" className="text-[#15803D]">✓</span>{x}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {pkg.excluded?.length ? (
                    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-[22px]">
                      <h3 className="font-semibold">Not included</h3>
                      <ul className="flex flex-col gap-2.5 text-[#3F3B35]">
                        {pkg.excluded.map((x) => (
                          <li key={x} className="flex gap-2"><span aria-hidden="true" className="text-soft">✕</span>{x}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </section>
            ) : null}

            {pkg.thingsToCarry?.length ? (
              <section aria-labelledby="carry" className="flex flex-col gap-4">
                <h2 id="carry" className="font-serif text-[30px] font-medium">What to carry</h2>
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {pkg.thingsToCarry.map((x) => (
                    <li key={x} className="flex gap-2 text-[#3F3B35]"><span aria-hidden="true" className="text-saffron-deep">•</span>{x}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            {pkg.faqs?.length ? (
              <section aria-labelledby="trip-faq" className="flex flex-col gap-4">
                <h2 id="trip-faq" className="font-serif text-[30px] font-medium">Questions about this trip</h2>
                <div className="flex flex-col gap-3">
                  {pkg.faqs.map((f, i) => (
                    <details key={f.q} name="trip-faq" open={i === 0} className="hp-acc group rounded-2xl border border-[#d6c8b2] bg-white transition-colors open:border-ink hover:border-[#b9a88e]">
                      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                        {f.q}
                        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full border border-[#d6c8b2] text-lg leading-none transition-[transform,background-color,color] duration-300 group-open:rotate-45 group-open:border-ink group-open:bg-ink group-open:text-white">+</span>
                      </summary>
                      <p className="px-5 pb-5 whitespace-pre-line text-body">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            ) : null}

            <section aria-labelledby="terms" className="grid gap-4 sm:grid-cols-2">
              <h2 id="terms" className="sr-only">Payment and cancellation</h2>
              <div className="flex flex-col gap-2 rounded-2xl border border-[#e6d8c3] bg-white p-[22px]">
                <h3 className="font-semibold">Payment</h3>
                <p className="whitespace-pre-line text-body">{pkg.paymentTerms || "Pay 10% to confirm your booking. The rest is paid before the trip starts."}</p>
              </div>
              <div className="flex flex-col gap-2 rounded-2xl border border-[#e6d8c3] bg-white p-[22px]">
                <h3 className="font-semibold">Cancellation</h3>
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

          <aside aria-label="Price and booking" className="flex flex-col gap-4 rounded-[20px] border border-line bg-white p-[26px] shadow-[0_1px_2px_rgb(27_26_23/0.04),0_8px_24px_-12px_rgb(27_26_23/0.12)] lg:sticky lg:top-6">
            {price ? (
              <div>
                <p className="text-[15px] text-soft">From</p>
                <p>
                  <strong className="font-serif text-[40px] font-semibold">{price}</strong> <span className="text-soft">{priceUnit(pkg)}</span>
                </p>
                {pkg.currentPriceLabel ? <p className="text-sm font-semibold text-saffron-deep">{pkg.currentPriceLabel} price</p> : null}
                <p className="text-sm text-soft">Two people sharing a room. Children: ask us.</p>
                {pkg.seasonalPrices?.length ? (
                  <dl className="mt-3 flex flex-col gap-1.5 border-t border-[#EDE8DF] pt-3 text-sm">
                    {pkg.seasonalPrices.map((sp) => (
                      <div key={sp.label} className="flex justify-between gap-3">
                        <dt className="text-soft">{sp.label} <span className="whitespace-nowrap">({monthRange(sp.months)})</span></dt>
                        <dd className="font-semibold">₹{sp.price.toLocaleString("en-IN")}</dd>
                      </div>
                    ))}
                    {pkg.discountedPrice ?? pkg.originalPrice ? (
                      <div className="flex justify-between gap-3">
                        <dt className="text-soft">Rest of the year</dt>
                        <dd className="font-semibold">₹{(pkg.discountedPrice ?? pkg.originalPrice)!.toLocaleString("en-IN")}</dd>
                      </div>
                    ) : null}
                  </dl>
                ) : null}
              </div>
            ) : (
              <p className="font-serif text-2xl">Price on request</p>
            )}
            <a href={askPrice} data-service="package" data-package-name={pkg.title} data-package-slug={pkg.slug.current} className="flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-ink text-[17px] font-semibold text-white">
              <ChatIcon /> Get my price on WhatsApp
            </a>
            <a href={telLink} className="flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-line-strong text-[17px] font-semibold">
              <PhoneIcon /> Call {PHONE_DISPLAY}
            </a>
            <ul className="flex flex-col gap-2 border-t border-[#EDE8DF] pt-4 text-sm text-[#3F3B35]">
              <li>✓ Reply within 1 hour, {HOURS}</li>
              <li>✓ {pkg.paymentTerms ? "Easy payment terms, see below" : "Pay 10% to confirm"}</li>
              <li>✓ Change hotel, days or places</li>
            </ul>
          </aside>
        </div>

        {reviews.length ? (
          <section aria-labelledby="trip-reviews" className="flex flex-col gap-6 pt-6">
            <h2 id="trip-reviews" className="font-serif text-[30px] font-medium">What travellers said about this trip</h2>
            <ReviewCards reviews={reviews} />
          </section>
        ) : null}

        {related.length ? (
          <section aria-labelledby="more" className="flex flex-col gap-6 pt-6">
            <h2 id="more" className="font-serif text-[30px] font-medium">You might also like</h2>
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
