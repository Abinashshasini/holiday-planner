import type { Metadata } from "next";
import { Band } from "@/components/site/Band";
import { getAllReviews } from "@/sanity/reviews";
import { getSiteContent, ratingLabel } from "@/sanity/siteContent";
import ReviewCards from "@/components/reviews/ReviewCards";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import { ContactBand } from "@/components/home/HomeSections";
import { HOURS, SITE_NAME, SITE_URL, PAGE_IMAGES, ogImages } from "@/components/site/data";

export const metadata: Metadata = {
  title: "About Us — A Bhubaneswar Travel Team Since 2023",
  description:
    "A small Bhubaneswar team planning Odisha and Gangasagar trips since 2023: licensed guides, background-checked drivers and hotels we have seen ourselves.",
  alternates: { canonical: "/about" },
  openGraph: { url: `${SITE_URL}/about`, title: "About Holiday Planner", images: ogImages(PAGE_IMAGES.about, "Konark Sun Temple, Odisha") },
};

const PROMISES = [
  { title: "Safe on the road", text: "Insured cars with GPS tracking, and drivers whose background we have checked." },
  { title: "Hotels we know", text: "We only book hotels we have seen ourselves, and we tell you their names before you pay." },
  { title: "Local, not generic", text: "Our licensed guides take you to the temple ceremonies, waterfalls and village kitchens most visitors miss." },
  { title: "A person answers", text: `Call or WhatsApp the one number, ${HOURS}. You talk to the person who plans your trip.` },
];

const MILESTONES = [
  { year: "2023", title: "Started in Bhubaneswar", text: "We began planning Odisha trips and car rentals for families and pilgrims, with one number to call and the same person looking after the whole trip." },
  { year: "2024", title: "WhatsApp-first, still personal", text: "Live GPS tracking and booking on WhatsApp, with the same personal care. 500+ travellers and counting." },
];

export const revalidate = 3600;

export default async function AboutPage() {
  const [{ rating }, reviews] = await Promise.all([getSiteContent(), getAllReviews()]);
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
              ["Travellers", "500+"],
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
        <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:px-6">
          <h2 id="story" className="font-serif text-[32px] font-medium">Our story</h2>
          <div className="hp-prose">
            <p>
              Picture the sunrise turning Konark&rsquo;s stone chariot gold, fresh fish curry on a Chilika boat while Irrawaddy dolphins surface alongside, or a walk through Koraput villages where Dhokra metal art has been made for a thousand years. These aren&rsquo;t bullet points on an itinerary; they are the moments we plan around.
            </p>
            <p>
              Every guide we work with holds a government licence. Every driver is background-checked. Every hotel we book, we have seen ourselves. When you trust us with your family&rsquo;s holiday, we take that personally.
            </p>
          </div>
        </div>
      </Band>

      <Band tone="wash" next="ink" shape="curve" aria-labelledby="promises">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-14 md:px-6">
        <h2 id="promises" className="font-serif text-[32px] font-medium">What you can count on</h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map((p) => (
            <li key={p.title} className="flex flex-col gap-2 rounded-[20px] border border-line bg-white p-6">
              <h3 className="text-lg font-semibold">{p.title}</h3>
              <p className="text-soft">{p.text}</p>
            </li>
          ))}
        </ul>
        </div>
      </Band>

      <Band tone="ink" next="cream" shape="hills" aria-labelledby="journey">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-14 md:px-6">
          <h2 id="journey" className="font-serif text-[32px] font-medium">How we got here</h2>
          <ol className="grid gap-8 md:grid-cols-4">
            {MILESTONES.map((m) => (
              <li key={m.year} className="relative flex flex-col gap-2 border-t-2 border-[#5a554c] pt-6">
                <span aria-hidden="true" className="absolute -top-[9px] left-0 size-4 rounded-full bg-saffron shadow-[0_0_0_5px_var(--color-ink)]" />

                <span className="font-serif text-4xl leading-none font-medium text-saffron-light">{m.year}</span>
                <h3 className="text-lg font-semibold">{m.title}</h3>
                <p className="text-soft">{m.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Band>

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
