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
    ...(pkg.discountedPrice ?? pkg.originalPrice
      ? {
          offers: {
            "@type": "Offer",
            price: pkg.discountedPrice ?? pkg.originalPrice,
            priceCurrency: "INR",
            url,
            availability: "https://schema.org/InStock",
            seller: { "@id": `${SITE_URL}/#business` },
          },
        }
      : {}),
    provider: { "@type": "TravelAgency", "@id": `${SITE_URL}/#business`, name: SITE_NAME },
  };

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
          </div>

          <aside aria-label="Price and booking" className="flex flex-col gap-4 rounded-[20px] border border-line bg-white p-[26px] shadow-[0_1px_2px_rgb(27_26_23/0.04),0_8px_24px_-12px_rgb(27_26_23/0.12)] lg:sticky lg:top-6">
            {price ? (
              <div>
                <p className="text-[15px] text-soft">From</p>
                <p>
                  <strong className="font-serif text-[40px] font-semibold">{price}</strong> <span className="text-soft">{priceUnit(pkg)}</span>
                </p>
                <p className="text-sm text-soft">Two people sharing a room. Children: ask us.</p>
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
              <li>✓ Pay 10% to confirm</li>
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
