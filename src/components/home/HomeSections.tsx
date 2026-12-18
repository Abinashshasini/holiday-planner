import Image from "next/image";
import Link from "next/link";
import { indiaMonth, isSeasonalNow } from "@/lib/package-season";
import type { SanityPackage } from "@/sanity/queries";
import PackageCard from "@/components/site/PackageCard";
import {
  HOURS,
  PAGE_IMAGES,
  PHONE_DISPLAY,
  telLink,
  whatsappLink,
  type CarRate,
  type Faq,
} from "@/components/site/data";
import ReviewCards from "@/components/reviews/ReviewCards";
import type { Review } from "@/sanity/reviews";
import { ratingLabel, type GoogleRating } from "@/sanity/siteContent";
import { ChatIcon, PhoneIcon } from "@/components/site/icons";
import { Band, Divider, TONES } from "@/components/site/Band";
import {
  ClipReveal,
  HeroFade,
  ParallaxImage,
  Magnetic,
  ScrollMarquee,
  ScrollWords,
} from "@/components/motion/Cinematic";
import {
  FadeUp,
  HeroParallax,
  PopIn,
  RiseLine,
  Tilt,
  WordsUp,
} from "@/components/motion";

const HERO_IMAGE =
  "https://res.cloudinary.com/dcudnuu04/image/upload/v1773506046/odisha-desktop_s0n0fu.webp";

export function Hero({ rating }: { rating: GoogleRating }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[680px] flex-col justify-end overflow-hidden bg-[#2A2722] text-white md:min-h-[max(760px,100svh)] [@media(min-width:768px)_and_(min-height:760px)]:sticky [@media(min-width:768px)_and_(min-height:760px)]:top-0"
    >
      <HeroParallax>
        <Image
          src={HERO_IMAGE}
          alt=""
          fill
          preload
          fetchPriority="high"
          sizes="100vw"
          className="object-cover"
        />
      </HeroParallax>
      <div
        aria-hidden="true"
        className="hp-hero-shade absolute inset-0 -z-10"
      />
      <HeroFade className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 px-5 pt-36 pb-36 md:gap-6 md:px-6 md:pb-44">
        <FadeUp className="self-start">
          <p className="hp-glass inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 text-sm font-medium">
            <span
              className="hp-pulse size-2 rounded-full bg-[#4ADE80]"
              aria-hidden="true"
            />
            We&rsquo;re online · replies within 1 hour
          </p>
        </FadeUp>
        <h1
          id="hero-title"
          className="max-w-[13em] font-serif text-[clamp(2.6rem,6.4vw,5.25rem)] leading-[1.04] font-medium tracking-[-0.025em]"
        >
          <RiseLine delay={0.1}>
            Your trip to{" "}
            <span className="hp-words text-saffron-light">
              {/* The cycling names are drawn by CSS; the heading text is "Your trip to Odisha, planned in one call." */}
              <span className="sr-only">Odisha,</span>
            </span>
          </RiseLine>
          <RiseLine delay={0.22}>planned in one call.</RiseLine>
        </h1>
        <FadeUp delay={0.4} className="flex flex-col gap-5 md:gap-6">
          <p className="max-w-[34em] text-lg text-white/90 md:text-[19px]">
            Tell us your dates and who is coming. Within an hour you get a
            day-by-day plan and one clear price on WhatsApp — hotel, car, driver
            and darshan help included.
          </p>
          <div className="mt-1 grid max-w-[620px] gap-3 sm:grid-cols-2">
            <Magnetic className="[&>*]:w-full">
              <Link
                href="#packages"
                className="flex flex-col gap-1 rounded-2xl bg-white px-[22px] py-[18px] text-ink"
              >
                <span className="text-lg font-semibold">
                  I want a tour package →
                </span>
                <span className="text-sm text-soft">
                  Hotel, car, sightseeing, darshan
                </span>
              </Link>
            </Magnetic>
            <Magnetic className="[&>*]:w-full">
              <Link
                href="#cars"
                className="hp-glass flex flex-col gap-1 rounded-2xl px-[22px] py-[18px] text-white hover:bg-white/20"
              >
                <span className="text-lg font-semibold">
                  I only need a car →
                </span>
                <span className="text-sm text-white/85">
                  Car with driver, any route
                </span>
              </Link>
            </Magnetic>
          </div>
          <p className="text-sm text-white/85">
            {ratingLabel(rating)} · Bhubaneswar team since 2023
          </p>
          <Link
            href="/gangasagar-mela-2027"
            className="hp-glass self-start rounded-full px-4 py-2 text-sm font-medium hover:bg-white/20"
          >
            Gangasagar Mela · Makar Sankranti, 15 Jan 2027 ·{" "}
            <span className="underline underline-offset-4">
              Plan your trip →
            </span>
          </Link>
        </FadeUp>
      </HeroFade>
      <Divider shape="temples" color={TONES.ink} />
    </section>
  );
}

/** A big statement that lights up word by word as you scroll. */
/** Huge place names sliding past in opposite directions. */
export function PlacesMarquee() {
  return (
    <ScrollMarquee
      words={[
        "Puri",
        "Konark",
        "Gangasagar",
        "Chilika",
        "Bhubaneswar",
        "Daringbadi",
      ]}
    />
  );
}

export function Statement() {
  return (
    <Band tone="ink" next="cream" shape="curve" aria-label="Our promise">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-20 md:px-6 md:py-28">
        <ScrollWords
          className="max-w-[22ch] text-[clamp(2rem,5.2vw,4.25rem)] leading-[1.05] font-bold tracking-[-0.03em] text-white"
          text="We plan Odisha trips the way we'd plan them for our own family. One number, one person, from your first call to your last day."
        />
        <p className="text-saffron-light">
          Holiday Planner · Bhubaneswar team since 2023
        </p>
      </div>
    </Band>
  );
}

/** Puri trips first: with Gangasagar Mela they are what most people book. */
const PURI = /puri|jagannath|ratha/i;
const SAGAR = /ganga\s?sagar|sagar island/i;

/** The Gangasagar Mela trip, shown first among the packages (it has its own page, not a Sanity package). */
function GangasagarCard() {
  return (
    <article className="hp-lift group relative flex w-full flex-col overflow-hidden rounded-[20px] border-2 border-saffron bg-white">
      <div className="hp-zoom relative aspect-[3/2] overflow-hidden bg-paper">
        <ClipReveal className="absolute inset-0">
          <ParallaxImage>
            <Image
              src={PAGE_IMAGES.packages}
              alt=""
              fill
              sizes="(min-width: 1200px) 384px, (min-width: 700px) 50vw, 100vw"
              className="object-cover"
            />
          </ParallaxImage>
        </ClipReveal>
        <span className="absolute top-3 left-3 rounded-full bg-ink px-3 py-1 text-[13px] font-semibold text-white">
          Most booked · Mela season
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-[22px] pt-5 pb-[22px]">
        <p className="text-[13px] text-soft">
          Makar Sankranti · 15 Jan 2027 · Sagar Island, West Bengal
        </p>
        <h3 className="text-[19px] leading-snug font-semibold">
          <Link
            href="/gangasagar-mela-2027"
            className="after:absolute after:inset-0 after:content-['']"
          >
            Gangasagar Mela 2027
          </Link>
        </h3>
        <p className="text-sm text-soft">
          Holy dip at the Ganga sea mouth, ferry, stay and crowd help
        </p>
        <p className="mt-auto flex items-center gap-1 pt-3 text-[15px] font-semibold">
          See dates and plan{" "}
          <span aria-hidden="true" className="hp-nudge">
            →
          </span>
        </p>
      </div>
    </article>
  );
}

export function PackagesSection({ packages }: { packages: SanityPackage[] }) {
  // In-season specials first (e.g. Gangasagar in winter), then Puri trips, then the Sanity order.
  const month = indiaMonth();
  const score = (p: SanityPackage) =>
    (isSeasonalNow(p, month) ? 2 : 0) +
    (PURI.test(`${p.title} ${p.location}`) ? 1 : 0);
  const sorted = [...packages].sort((a, b) => score(b) - score(a));
  // Once a Gangasagar package exists in Sanity it shows like any other (in its season);
  // until then, the fixed card links to the Mela page.
  const hasSagar = packages.some((p) => SAGAR.test(`${p.title} ${p.location}`));
  const shown = sorted.slice(0, hasSagar ? 6 : 5);
  return (
    <section
      id="packages"
      aria-labelledby="packages-title"
      className="scroll-mt-6 bg-cream"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 pt-16 pb-4 md:px-6 md:pt-20">
        <div
          className="flex flex-wrap items-end justify-between gap-4"
          data-reveal
        >
          <div className="flex flex-col gap-2">
            <WordsUp
              id="packages-title"
              className="font-serif text-[34px] font-medium"
              text="Tour packages"
            />
            <p className="text-soft">
              Gangasagar Mela and Puri are our most booked trips. Every plan can
              be changed.
            </p>
          </div>
          {packages.length > shown.length ? (
            <Link
              href="/packages"
              className="group flex items-center gap-1 border-b-2 border-saffron-light pb-0.5 font-semibold"
            >
              See all {packages.length} packages{" "}
              <span aria-hidden="true" className="hp-nudge">
                →
              </span>
            </Link>
          ) : null}
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {hasSagar ? null : (
            <li
              className="hp-stack flex"
              style={{ "--i": 0 } as React.CSSProperties}
            >
              <PopIn className="flex w-full">
                <Tilt className="flex w-full">
                  <GangasagarCard />
                </Tilt>
              </PopIn>
            </li>
          )}
          {shown.map((p, i) => (
            <li
              key={p._id}
              className="hp-stack flex"
              style={{ "--i": i + 1 } as React.CSSProperties}
            >
              <PopIn index={i + 1} className="flex w-full">
                <Tilt className="flex w-full">
                  <PackageCard pkg={p} />
                </Tilt>
              </PopIn>
            </li>
          ))}
        </ul>
        <p
          className="rounded-2xl bg-white px-[22px] py-[18px] text-[#3F3B35]"
          data-reveal
        >
          Don&rsquo;t see your trip?{" "}
          <a
            href={telLink}
            className="font-semibold underline underline-offset-4"
          >
            Call {PHONE_DISPLAY}
          </a>{" "}
          and we&rsquo;ll make one for your dates and budget.
        </p>
      </div>
    </section>
  );
}

export function CarRates({ rates }: { rates: CarRate[] }) {
  return (
    <Band
      tone="white"
      next="ink"
      shape="tilt"
      id="cars"
      aria-labelledby="cars-title"
      className="scroll-mt-6"
    >
      <div className="mx-auto flex max-w-[1200px] flex-wrap gap-12 px-5 py-16 md:px-6 md:py-[72px]">
        <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-4">
          <WordsUp
            id="cars-title"
            className="font-serif text-[34px] font-medium"
            text="Car with driver"
          />
          <p className="text-[17px] text-body">
            Airport or station pickup, a one-way drop, or a car for the whole
            trip. Prices are written below, so you know before you call.
          </p>
          <ul className="flex flex-col gap-2.5 text-[#3F3B35]">
            <li>✓ Driver allowance included</li>
            <li>✓ Pay 10% advance to confirm the booking</li>
            <li>✓ Background-checked drivers, insured cars</li>
            <li>✓ Rates can be higher in peak season (Rath Yatra, Dec–Jan)</li>
          </ul>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={whatsappLink("Hi, I need a car with driver.")}
              data-service="cab"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-[22px] font-semibold text-white"
            >
              <ChatIcon /> Ask for a car on WhatsApp
            </a>
            <Link
              href="/car-booking"
              className="inline-flex min-h-12 items-center px-2 font-semibold underline underline-offset-4"
            >
              All cars and buses
            </Link>
          </div>
        </div>
        <div
          className="min-w-0 flex-[2_1_520px] overflow-x-auto rounded-2xl border border-line"
          tabIndex={0}
          role="region"
          aria-label="Car rates table"
        >
          <table className="w-full min-w-[540px] border-collapse text-[15px]">
            <caption className="px-5 pt-4 pb-1 text-left font-semibold">
              Day rates, car with driver
            </caption>
            <thead>
              <tr className="text-left text-[13px] text-soft">
                <th scope="col" className="px-5 py-3 font-medium">
                  Car
                </th>
                <th scope="col" className="px-3 py-3 font-medium">
                  Seats
                </th>
                <th scope="col" className="px-3 py-3 font-medium">
                  8 hrs / 80 km
                </th>
                <th scope="col" className="px-3 py-3 font-medium">
                  12 hrs / 120 km
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Extra km
                </th>
              </tr>
            </thead>
            <tbody>
              {rates.map((c) => (
                <tr key={c.name} className="border-t border-[#EDE8DF]">
                  <th
                    scope="row"
                    className="px-5 py-3.5 text-left font-semibold"
                  >
                    {c.name}
                  </th>
                  <td className="px-3 py-3.5">{c.seats}</td>
                  <td className="px-3 py-3.5">{c.day8}</td>
                  <td className="px-3 py-3.5">{c.day12}</td>
                  <td className="px-5 py-3.5">{c.extraKm}</td>
                </tr>
              ))}
              <tr className="border-t border-[#EDE8DF]">
                <th scope="row" className="px-5 py-3.5 text-left font-semibold">
                  Tempo Traveller
                </th>
                <td className="px-3 py-3.5">12–30</td>
                <td className="px-3 py-3.5" colSpan={3}>
                  Ask us: depends on seats and route
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </Band>
  );
}

export function Reviews({
  reviews,
  rating,
}: {
  reviews: Review[];
  rating: GoogleRating;
}) {
  return (
    <Band
      tone="ink"
      next="cream"
      shape="wave"
      id="about"
      aria-labelledby="reviews-title"
      className="scroll-mt-6"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-16 md:px-6 md:py-[72px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <WordsUp
            id="reviews-title"
            className="font-serif text-[34px] font-medium"
            text="What travellers say"
          />
          {rating.url ? (
            <a
              href={rating.url}
              className="text-[15px] text-saffron-light underline underline-offset-4"
              rel="noopener"
            >
              {ratingLabel(rating)} · Read them on Google
            </a>
          ) : (
            <p className="text-[15px] text-saffron-light">
              {ratingLabel(rating)}
            </p>
          )}
        </div>
        {reviews.length ? <ReviewCards reviews={reviews} /> : null}
        {reviews.length ? (
          <Link
            href="/about#say"
            className="self-start font-semibold text-saffron-light underline underline-offset-4"
          >
            Read more reviews
          </Link>
        ) : null}
        <div className="flex flex-col gap-3 pt-4 md:max-w-[640px]">
          <h3 className="font-serif text-[26px] font-medium">Who we are</h3>
          <p className="text-body">
            A small Bhubaneswar team that has planned Odisha trips since 2023.
            When you call, you talk to the person who plans your trip — not a
            call centre.{" "}
            <Link
              href="/about"
              className="font-semibold text-saffron-light underline underline-offset-4"
            >
              More about us
            </Link>
          </p>
        </div>
      </div>
    </Band>
  );
}

export function FaqSection({ faqs }: { faqs: Faq[] }) {
  return (
    <Band tone="cream" next="ink" shape="hills" aria-labelledby="faq-title">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-5 py-16 md:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] md:gap-12 md:px-6 md:py-[72px]">
        <div className="flex flex-col gap-3 md:sticky md:top-24 md:self-start">
          <WordsUp
            id="faq-title"
            className="font-serif text-[clamp(2rem,4vw,2.75rem)] leading-tight font-medium"
            text="Before you ask"
          />
          <p className="text-body">
            Something else? Call or WhatsApp{" "}
            <a
              href={telLink}
              className="font-semibold underline underline-offset-4"
            >
              {PHONE_DISPLAY}
            </a>
            .
          </p>
        </div>
        <div className="flex flex-col gap-3">
          {faqs.map((f, i) => (
            <details
              key={f.q}
              name="home-faq"
              open={i === 0}
              className="hp-acc group rounded-2xl border border-[#d6c8b2] bg-white transition-colors open:border-ink hover:border-[#b9a88e]"
            >
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[17px] font-semibold md:px-6 [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-full border border-[#d6c8b2] text-lg leading-none transition-[transform,background-color,color] duration-300 group-open:rotate-45 group-open:border-ink group-open:bg-ink group-open:text-white"
                >
                  +
                </span>
              </summary>
              <p className="px-5 pb-5 text-body md:px-6">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Band>
  );
}

export function ContactBand() {
  return (
    <section aria-labelledby="contact-title" className="bg-ink text-cream">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-8 px-5 py-16 md:px-6 md:py-[72px]">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3">
          <WordsUp
            id="contact-title"
            className="font-serif text-[clamp(2rem,4vw,2.75rem)] font-medium"
            text="Talk to a person, not a form."
          />
          <p className="text-[#CFC8BC]">
            One number for calls and WhatsApp · {HOURS}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Magnetic>
            <a
              href={telLink}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[#E8A35C] px-6 text-[17px] font-semibold text-ink"
            >
              <PhoneIcon /> Call {PHONE_DISPLAY}
            </a>
          </Magnetic>
          <Magnetic>
            <a
              href={whatsappLink(
                "Hi Holiday Planner, I'd like to plan a trip.",
              )}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[#7A746A] px-6 text-[17px] font-semibold text-cream"
            >
              <ChatIcon /> WhatsApp
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
