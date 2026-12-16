import type { Metadata } from "next";
import Image from "next/image";
import { Band } from "@/components/site/Band";
import { getAllReviews } from "@/sanity/reviews";
import { getSiteContent, ratingLabel } from "@/sanity/siteContent";
import ReviewCards from "@/components/reviews/ReviewCards";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import { ContactBand } from "@/components/home/HomeSections";
import { HOURS, SITE_NAME, SITE_URL, PAGE_IMAGES, ogImages } from "@/components/site/data";
import { PlanTripButton } from "@/components/site/PlanTrip";

export const metadata: Metadata = {
  title: "About Us — A Bhubaneswar Travel Team Since 2023",
  description:
    "A small Bhubaneswar team planning Odisha and Gangasagar trips since 2023: licensed guides, background-checked drivers and hotels we have seen ourselves.",
  alternates: { canonical: "/about" },
  openGraph: { url: `${SITE_URL}/about`, title: "About Holiday Planner", images: ogImages(PAGE_IMAGES.about, "Konark Sun Temple, Odisha") },
};

const icon = "size-6";
const ICONS = {
  road: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={icon} aria-hidden="true">
      <path d="M5 16.5h14l-1.4-5.2a2 2 0 0 0-1.9-1.5H8.3a2 2 0 0 0-1.9 1.5z" />
      <path d="M4 16.5v2.2M20 16.5v2.2M7.5 13.5h.01M16.5 13.5h.01" />
      <path d="M12 2.5l3 1.2v2.1c0 1.7-1.2 2.9-3 3.7-1.8-.8-3-2-3-3.7V3.7z" />
    </svg>
  ),
  hotel: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={icon} aria-hidden="true">
      <path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6" />
      <circle cx="7" cy="11.5" r="2" />
    </svg>
  ),
  guide: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={icon} aria-hidden="true">
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  ),
  phone: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={icon} aria-hidden="true">
      <path d="M5 4h3.5l1.6 4-2.2 1.4a11 11 0 0 0 6.7 6.7l1.4-2.2 4 1.6V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
    </svg>
  ),
};

const PROMISES = [
  { icon: ICONS.road, title: "Safe on the road", text: "Insured cars with GPS tracking, and drivers whose background we have checked." },
  { icon: ICONS.hotel, title: "Hotels we know", text: "We only book hotels we have seen ourselves, and we tell you their names before you pay." },
  { icon: ICONS.guide, title: "Local, not generic", text: "Our licensed guides take you to the temple ceremonies, waterfalls and village kitchens most visitors miss." },
  { icon: ICONS.phone, title: "A person answers", text: `Call or WhatsApp the one number, ${HOURS}. You talk to the person who plans your trip.` },
];

/** Two of our own temple photos beside the story. */
const STORY_PHOTOS = [
  { src: PAGE_IMAGES.lingaraj, alt: "Lingaraj Temple, Bhubaneswar", caption: "Lingaraj, Bhubaneswar" },
  { src: "https://res.cloudinary.com/dcudnuu04/image/upload/v1797054403/Gemini_Generated_Image_16zxea16zxea16zx_xsrd2x.webp", alt: "Jagannath Temple, Puri", caption: "Jagannath, Puri" },
];

const MILESTONES = [
  { year: "2023", title: "Started in Bhubaneswar", text: "We began planning Odisha trips and car rentals for families and pilgrims, with one number to call and the same person looking after the whole trip." },
  { year: "2024", title: "WhatsApp-first, still personal", text: "Live GPS tracking and booking on WhatsApp, with the same personal care." },
];

export const revalidate = 3600;

export default async function AboutPage() {
  const [{ rating }, reviews] = await Promise.all([getSiteContent(), getAllReviews()]);
  // Travellers' photos from the reviews (one per review first, so it shows many families):
  // 4 or 8 of them, so the grid has full rows.
  const allPhotos = reviews.flatMap((r) => r.photos.map((p, i) => ({ ...p, by: r.name, rank: i }))).sort((a, b) => a.rank - b.rank);
  const photos = allPhotos.slice(0, allPhotos.length >= 8 ? 8 : allPhotos.length >= 4 ? 4 : 0);
  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    url: `${SITE_URL}/about`,
    name: `About ${SITE_NAME}`,
    about: { "@id": `${SITE_URL}/#business` },
  };

  return (
    <>
      <JsonLd data={aboutJsonLd} />
      <PageIntro
        next="white"
        marquee={["Bhubaneswar", "Since 2023", "One call", "One clear price", "Odisha"]}
        crumbs={[{ name: "About us", href: "/about" }]}
        eyebrow="Bhubaneswar · since 2023"
        title="We plan Odisha trips the way we'd plan them for our own family."
        lead={
          <p>
            Holiday Planner began in 2023 with one belief: Odisha deserves better than cookie-cutter tourism. We are still a small team, and the person who answers your call is the person who plans your trip.
          </p>
        }
        image={PAGE_IMAGES.about}
        actions={
          <dl className="grid max-w-[36rem] grid-cols-3 gap-3">
            {[
              ["Since", "2023"],
              ["Google reviews", String(rating.count ?? "")],
              ["On Google", `★ ${rating.value.toFixed(1)}`],
            ].map(([k, v]) => (
              <div key={k} className="hp-glass flex flex-col-reverse gap-1 rounded-2xl px-4 py-3">
                <dt className="text-sm text-white/80">{k}</dt>
                <dd className="font-serif text-2xl font-medium md:text-3xl">{v}</dd>
              </div>
            ))}
          </dl>
        }
      />

      <Band tone="white" next="wash" shape="wave" aria-labelledby="story">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 py-14 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-14 md:px-6 md:py-20">
          <div className="flex flex-col gap-6">
            <p className="text-sm font-semibold tracking-[0.14em] text-[#A4520F] uppercase">Our story</p>
            <h2 id="story" className="font-serif text-[clamp(1.9rem,3.6vw,2.6rem)] leading-tight font-medium">
              Odisha is our home. We plan your trip around the moments we love most.
            </h2>
            <div className="hp-prose">
              <p>
                Picture the sunrise turning Konark&rsquo;s stone chariot gold, fresh fish curry on a Chilika boat while Irrawaddy dolphins surface alongside, or a walk through Koraput villages where Dhokra metal art has been made for a thousand years. These aren&rsquo;t bullet points on an itinerary; they are the moments we plan around.
              </p>
              <p>
                Every guide we work with holds a government licence. Every driver is background-checked. Every hotel we book, we have seen ourselves. When you trust us with your family&rsquo;s holiday, we take that personally.
              </p>
            </div>
            <blockquote className="border-l-4 border-saffron pl-5 font-serif text-xl leading-snug text-ink md:text-[22px]">
              &ldquo;The person who answers your call is the person who plans your trip.&rdquo;
            </blockquote>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {STORY_PHOTOS.map((p, i) => (
              <figure key={p.src} className={`m-0 flex flex-col gap-2 ${i === 1 ? "mt-10 md:mt-16" : ""}`}>
                <div className="relative aspect-[3/4] overflow-hidden rounded-[20px] bg-paper shadow-[0_18px_40px_-22px_rgb(27_26_23/0.45)]">
                  <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 260px, 45vw" className="object-cover" />
                </div>
                <figcaption className="text-sm text-soft">{p.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </Band>

      <Band tone="wash" next="ink" shape="curve" aria-labelledby="promises">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-14 md:px-6 md:py-16">
          <div className="flex flex-col gap-2">
            <h2 id="promises" className="font-serif text-[32px] font-medium">What you can count on</h2>
            <p className="max-w-[560px] text-body">Four things we promise every family that travels with us.</p>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROMISES.map((p, i) => (
              <li key={p.title} className="hp-lift relative flex flex-col gap-3 rounded-[20px] bg-white p-6 shadow-[0_10px_30px_-20px_rgb(27_26_23/0.35)]">
                <span className="grid size-12 place-items-center rounded-2xl bg-ink text-[#E8A35C]">{p.icon}</span>
                <span aria-hidden="true" className="absolute top-5 right-6 font-serif text-3xl text-line-strong">0{i + 1}</span>
                <h3 className="mt-1 text-lg font-semibold">{p.title}</h3>
                <p className="text-soft">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      <Band tone="ink" next="cream" shape="hills" aria-labelledby="journey">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-5 py-14 md:px-6 md:py-16">
          <h2 id="journey" className="font-serif text-[32px] font-medium">How we got here</h2>
          <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
            <span aria-hidden="true" className="absolute top-[7px] right-0 left-0 hidden h-0.5 bg-[#5a554c] md:block" />
            {[
              ...MILESTONES,
              {
                year: "Today",
                title: `${rating.value.toFixed(1)} on Google${rating.count ? ` from ${rating.count} reviews` : ""}`,
                text: "Still the same small team, planning every trip ourselves.",
              },
            ].map((m) => (
              <li key={m.year} className="relative flex flex-col gap-2 border-l-2 border-[#5a554c] pl-6 md:border-l-0 md:pt-8 md:pl-0">
                <span aria-hidden="true" className="absolute top-0 -left-[9px] size-4 rounded-full bg-saffron shadow-[0_0_0_5px_var(--color-ink)] md:left-0" />
                <span className="font-serif text-4xl leading-none font-medium text-saffron-light">{m.year}</span>
                <h3 className="text-lg font-semibold">{m.title}</h3>
                <p className="text-[#CFC8BC]">{m.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Band>

      {photos.length ? (
        <section aria-labelledby="travellers" className="bg-cream">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 pt-14 md:px-6 md:pt-16">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-col gap-2">
                <h2 id="travellers" className="font-serif text-[32px] font-medium">Our travellers</h2>
                <p className="text-body">Real photos shared by families who travelled with us.</p>
              </div>
              <PlanTripButton className="inline-flex min-h-12 items-center rounded-full bg-ink px-6 font-semibold text-white hover:bg-black">
                Plan a trip like this
              </PlanTripButton>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {photos.map((p) => (
                <li key={p.url} className="relative aspect-square overflow-hidden rounded-[16px] bg-paper">
                  <Image src={p.url} alt={p.alt || `Photo from ${p.by}'s trip`} fill sizes="(min-width: 640px) 290px, 50vw" className="object-cover" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <Band tone="cream" next="ink" shape="tilt" id="say" aria-labelledby="say-title" className="scroll-mt-6">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-14 md:px-6">
        <h2 id="say-title" className="font-serif text-[32px] font-medium">What travellers say</h2>
        <p className="-mt-4 text-soft">
          {rating.url ? (
            <a href={rating.url} target="_blank" rel="noopener" className="underline underline-offset-4">
              {ratingLabel(rating)} · Read all on Google
            </a>
          ) : (
            ratingLabel(rating)
          )}
        </p>
        {reviews.length ? <ReviewCards reviews={reviews} /> : <p className="text-body">Reviews are coming soon.</p>}
        </div>
      </Band>

      <ContactBand />
    </>
  );
}
