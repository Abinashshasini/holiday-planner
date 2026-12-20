import type { Metadata } from "next";
import Image from "next/image";
import { Band } from "@/components/site/Band";
import { getAllReviews } from "@/sanity/reviews";
import { getSiteContent, ratingLabel } from "@/sanity/siteContent";
import { reviewCount } from "@/components/site/text";
import ReviewCards from "@/components/reviews/ReviewCards";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import { HOURS, SITE_NAME, SITE_URL, PAGE_IMAGES, ogImages } from "@/components/site/data";
import { PlanTripButton } from "@/components/site/PlanTrip";
import { ArrowUpRight, BookHeart, Camera, Flag, Headset, Hotel, MapPinned, ShieldCheck, Star } from "lucide-react";
import { btn, Eyebrow, SectionHead } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "About Us — A Bhubaneswar Travel Team Since 2023",
  description:
    "A small Bhubaneswar team planning Odisha and Gangasagar trips since 2023: licensed guides, background-checked drivers and hotels we have seen ourselves.",
  alternates: { canonical: "/about" },
  openGraph: { url: `${SITE_URL}/about`, title: "About Holiday Planner", images: ogImages(PAGE_IMAGES.about, "Konark Sun Temple, Odisha") },
};

const PROMISES = [
  { icon: ShieldCheck, title: "Safe on the road", text: "Insured cars with GPS tracking, and drivers whose background we have checked." },
  { icon: Hotel, title: "Hotels we know", text: "We only book hotels we have seen ourselves, and we tell you their names before you pay." },
  { icon: MapPinned, title: "Local, not generic", text: "Our licensed guides take you to the temple ceremonies, waterfalls and village kitchens most visitors miss." },
  { icon: Headset, title: "A person answers", text: `Call or WhatsApp the one number, ${HOURS}. You talk to the person who plans your trip.` },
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
        next="cream"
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
              ["Google reviews", rating.count ? reviewCount(rating.count) : ""],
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

      <Band tone="cream" aria-labelledby="story">
        <div className="wrap grid items-center gap-12 py-16 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-20 md:py-24">
          <div className="flex flex-col gap-6">
            <Eyebrow icon={BookHeart}>Our story</Eyebrow>
            <h2 id="story" className="h-section font-serif tracking-[-0.03em]">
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
                <div className="relative aspect-[3/4] overflow-hidden rounded-[28px] bg-paper shadow-lift">
                  <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 260px, 45vw" className="object-cover" />
                </div>
                <figcaption className="text-sm text-soft">{p.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </Band>

      <Band tone="wash" aria-labelledby="promises">
        <div className="wrap grid gap-10 py-16 md:py-24 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] lg:gap-20">
          <SectionHead id="promises" eyebrow="Our promises" icon={ShieldCheck} title="What you can count on" lead="Four things we promise every family that travels with us." className="lg:sticky lg:top-28 lg:self-start" />
          <ol className="border-t-2 border-ink">
            {PROMISES.map((p, i) => (
              <li key={p.title} data-reveal className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 border-b border-[#e8cfae] py-8 md:grid-cols-[5.5rem_minmax(0,1fr)_auto] md:items-start md:gap-x-8 md:py-10">
                <span aria-hidden="true" className="font-serif text-[clamp(2.75rem,5vw,4.5rem)] leading-[0.85] tracking-[-0.06em] text-saffron">
                  0{i + 1}
                </span>
                <div className="flex flex-col gap-3">
                  <h3 className="text-[clamp(1.35rem,2vw,1.75rem)] leading-tight font-semibold tracking-[-0.02em]">{p.title}</h3>
                  <p className="max-w-[34em] text-[16px] leading-relaxed text-body md:text-[17px]">{p.text}</p>
                </div>
                <span aria-hidden="true" className="hidden size-14 place-items-center rounded-full border border-[#e3c49c] text-saffron-deep md:grid">
                  <p.icon className="size-6" strokeWidth={1.5} />
                </span>
              </li>
            ))}
          </ol>
        </div>
      </Band>

      <Band tone="ink" aria-labelledby="journey">
        <div className="wrap flex flex-col gap-12 py-16 md:py-24">
          <SectionHead id="journey" onDark eyebrow="Our journey" icon={Flag} title="How we got here" />
          <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
            <span aria-hidden="true" className="absolute top-[7px] right-0 left-0 hidden h-0.5 bg-[#5a554c] md:block" />
            {[
              ...MILESTONES,
              {
                year: "Today",
                title: `${rating.value.toFixed(1)} on Google${rating.count ? ` from ${reviewCount(rating.count)} reviews` : ""}`,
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
          <div className="wrap flex flex-col gap-10 pt-16 md:pt-24">
            <SectionHead
              id="travellers"
              eyebrow="From our travellers"
              icon={Camera}
              title="Our travellers"
              lead="Real photos shared by families who travelled with us."
              action={<PlanTripButton className={btn.dark}>Plan a trip like this</PlanTripButton>}
            />
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:gap-4">
              {photos.map((p) => (
                <li key={p.url} className="relative aspect-square overflow-hidden rounded-[20px] bg-paper">
                  <Image src={p.url} alt={p.alt || `Photo from ${p.by}'s trip`} fill sizes="(min-width: 640px) 290px, 50vw" className="object-cover" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <Band tone="cream" id="say" aria-labelledby="say-title" className="scroll-mt-24">
        <div className="wrap flex flex-col gap-10 py-16 md:py-24">
        <SectionHead
          id="say-title"
          eyebrow="Reviews"
          icon={Star}
          title="What travellers say"
          lead={ratingLabel(rating)}
          action={
            rating.url ? (
              <a href={rating.url} target="_blank" rel="noopener" className={btn.outline}>
                Read all on Google <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            ) : null
          }
        />
        {reviews.length ? <ReviewCards reviews={reviews} /> : <p className="text-body">Reviews are coming soon.</p>}
        </div>
      </Band>

    </>
  );
}
