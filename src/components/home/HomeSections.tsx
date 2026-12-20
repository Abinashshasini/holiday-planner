import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  CarFront,
  CircleHelp,
  Clock,
  Compass,
  Headset,
  MapPin,
  MapPinned,
  Plus,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { SanityPackage } from "@/sanity/queries";
import PackageCard, { packageIncludes } from "@/components/site/PackageCard";
import {
  HOURS,
  PHONE_DISPLAY,
  telLink,
  whatsappLink,
  type CarRate,
  type Faq,
} from "@/components/site/data";
import ReviewMore from "@/components/reviews/ReviewMore";
import { Stars, reviewMonth } from "@/components/reviews/stars";
import type { Review } from "@/sanity/reviews";
import type { GoogleRating } from "@/sanity/siteContent";
import { reviewCount } from "@/components/site/text";
import { ChatIcon } from "@/components/site/icons";
import { Band, Divider, TONES } from "@/components/site/Band";
import {
  HeroFade,
  ParallaxImage,
  ScrollWords,
} from "@/components/motion/Cinematic";
import { FadeUp, HeroParallax, PopIn, RiseLine } from "@/components/motion";
import {
  btn,
  CheckList,
  Eyebrow,
  IconTile,
  SectionHead,
} from "@/components/site/ui";
import { popularCitiesData } from "@/utils";

const HERO_IMAGE =
  "https://res.cloudinary.com/dcudnuu04/image/upload/v1773506046/odisha-desktop_s0n0fu.webp";

export function Hero({ rating }: { rating: GoogleRating }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[640px] flex-col justify-end overflow-hidden bg-[#2A2722] text-white md:min-h-[max(760px,100svh)] [@media(min-width:768px)_and_(min-height:760px)]:sticky [@media(min-width:768px)_and_(min-height:760px)]:top-0"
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
      <HeroFade className="wrap grid items-end gap-10 pt-32 pb-24 md:pb-40 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-16">
        <div className="flex flex-col gap-6">
          <FadeUp className="self-start">
            <p className="hp-glass inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-sm font-medium">
              <Clock
                aria-hidden="true"
                className="size-4 text-saffron-light"
                strokeWidth={2}
              />
              Replies within 1 hour · {HOURS}
            </p>
          </FadeUp>
          <h1
            id="hero-title"
            className="max-w-[14em] font-serif text-[clamp(2.4rem,6.6vw,5.75rem)] font-medium tracking-[-0.04em] [text-shadow:0_2px_30px_rgb(0_0_0/0.25)]"
          >
            <RiseLine>
              <span className="text-saffron-light">
                Odisha &amp; Gangasagar
              </span>{" "}
              tours,
            </RiseLine>
            <RiseLine delay={0.08}>planned in one call.</RiseLine>
          </h1>
          <FadeUp delay={0.15} className="flex flex-col gap-6">
            <p className="max-w-[34em] text-lg leading-relaxed text-white/90 md:text-xl">
              Tell us your dates and who is coming. Within an hour you get a
              day-by-day plan and one clear price on WhatsApp — hotel, car,
              driver and darshan help included.
            </p>
            <div className="grid max-w-[640px] gap-3 sm:grid-cols-2">
              <Link
                href="#packages"
                className="group flex items-center gap-4 rounded-[20px] bg-white p-4 pr-5 text-ink transition-shadow hover:shadow-[0_16px_40px_-16px_rgb(0_0_0/0.6)]"
              >
                <IconTile icon={Compass} tone="wash" />
                <span className="flex min-w-0 flex-col">
                  <span className="text-[17px] font-semibold">
                    I want a tour package
                  </span>
                  <span className="text-sm text-soft">
                    Hotel, car, sightseeing, darshan
                  </span>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="ml-auto size-5 shrink-0 transition-transform group-hover:translate-x-1"
                />
              </Link>
              <Link
                href="#cars"
                className="hp-glass group flex items-center gap-4 rounded-[20px] p-4 pr-5 text-white transition-colors hover:bg-white/20"
              >
                <IconTile icon={CarFront} tone="glass" />
                <span className="flex min-w-0 flex-col">
                  <span className="text-[17px] font-semibold">
                    I only need a Cab
                  </span>
                  <span className="text-sm text-white/80">
                    Cab with driver, any route
                  </span>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="ml-auto size-5 shrink-0 transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
            <Link
              href="/gangasagar-mela-2027"
              className="hp-glass group inline-flex items-center gap-2.5 self-start rounded-full py-2 pr-4 pl-2 text-sm font-medium hover:bg-white/20"
            >
              <span className="rounded-full bg-saffron-light px-2.5 py-0.5 text-[12px] font-bold tracking-wide text-ink uppercase">
                15 Jan 2027
              </span>
              Gangasagar Mela · Makar Sankranti
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </FadeUp>
        </div>

        {/* Computers: rating and promises on a frosted card over the photo. */}
        <FadeUp delay={0.25} className="hidden lg:block">
          <div className="hp-glass flex flex-col gap-5 rounded-[28px] p-6">
            <div className="flex items-center gap-4">
              <span className="font-serif text-[56px] leading-none tracking-[-0.04em]">
                {rating.value.toFixed(1)}
              </span>
              <span className="flex flex-col gap-1">
                <Stars rating={rating.value} className="text-lg" />
                <span className="text-sm text-white/80">
                  {rating.count
                    ? `${reviewCount(rating.count)} reviews on Google`
                    : "On Google"}
                </span>
              </span>
            </div>
            <div className="h-px bg-white/20" />
            <ul className="flex flex-col gap-3.5 text-[15px]">
              {[
                {
                  icon: ShieldCheck,
                  text: "Pay only after you approve the plan",
                },
                { icon: BedDouble, text: "Hotel names before you pay" },
                {
                  icon: Headset,
                  text: "One person looks after your whole trip",
                },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3">
                  <Icon
                    aria-hidden="true"
                    className="size-5 shrink-0 text-saffron-light"
                    strokeWidth={1.8}
                  />
                  {text}
                </li>
              ))}
            </ul>
            {rating.url ? (
              <a
                href={rating.url}
                rel="noopener"
                className="inline-flex items-center gap-1.5 text-sm font-semibold underline decoration-white/40 underline-offset-4 hover:decoration-white"
              >
                Read the reviews on Google{" "}
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            ) : null}
          </div>
        </FadeUp>
      </HeroFade>
      <Divider shape="temples" color={TONES.cream} />
    </section>
  );
}

/** Four facts as big numbers, right under the hero: an open strip, no boxes. */
export function TrustBar({ rating }: { rating: GoogleRating }) {
  const items = [
    {
      value: rating.value.toFixed(1),
      unit: "★",
      label: rating.count
        ? `On Google, from ${reviewCount(rating.count)} traveller reviews`
        : "On Google",
    },
    { value: "1", unit: "hr", label: `To get your plan and price · ${HOURS}` },
    {
      value: "10",
      unit: "%",
      label: "Advance to confirm, only after you approve the plan",
    },
    {
      value: "2023",
      unit: "",
      label: "The year our Bhubaneswar team started planning Odisha trips",
    },
  ];
  return (
    <section
      aria-labelledby="trust-title"
      className="wrap pt-8 pb-16 md:pt-10 md:pb-24"
    >
      <h2 id="trust-title" className="sr-only">
        Holiday Planner in numbers
      </h2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-line-strong">
        {items.map((it) => (
          <div
            key={it.label}
            className="flex flex-col-reverse gap-3 border-t border-line-strong pt-5 lg:border-t-0 lg:px-10 lg:pt-0 lg:first:pl-0 lg:last:pr-0"
          >
            <dt className="max-w-[22ch] text-[15px] leading-snug text-soft">
              {it.label}
            </dt>
            <dd className="font-serif text-[clamp(3rem,5.4vw,4.75rem)] leading-none tracking-[-0.05em]">
              {it.value}
              {it.unit ? (
                <span className="ml-1 align-top text-[0.42em] tracking-normal text-saffron">
                  {it.unit}
                </span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Statement() {
  return (
    <Band tone="ink" aria-label="Our promise">
      <div className="wrap flex flex-col gap-8 py-20 md:py-32">
        <Eyebrow onDark>Our promise</Eyebrow>
        <ScrollWords
          className="max-w-[22ch] text-[clamp(2rem,5.2vw,4.5rem)] leading-[1.05] font-bold tracking-[-0.035em] text-white"
          text="We plan Odisha trips the way we'd plan them for our own family. One number, one person, from your first call to your last day."
        />
        <p className="flex items-center gap-3 text-saffron-light">
          <span aria-hidden="true" className="h-px w-10 bg-current" />
          Holiday Planner · Bhubaneswar team since 2023
        </p>
      </div>
    </Band>
  );
}

type SpotlightProps = {
  href: string;
  image: string;
  label: string;
  title: string;
  text: string;
  meta: { icon: LucideIcon; text: string }[];
  ask: string;
  packageName: string;
};

/**
 * The featured trip: a large editorial layout (big photo, story beside it), not a card.
 * It shows the first package in Sanity's order.
 */
function Spotlight({
  href,
  image,
  label,
  title,
  text,
  meta,
  ask,
  packageName,
}: SpotlightProps) {
  return (
    <article
      className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16"
      data-reveal
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="hp-zoom relative block aspect-[4/3] overflow-hidden rounded-[32px] bg-paper md:aspect-[16/11]"
      >
        <ParallaxImage>
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 1024px) 56vw, 100vw"
            className="object-cover"
          />
        </ParallaxImage>
        <span className="absolute top-5 left-5 inline-flex items-center gap-2 rounded-full bg-saffron-light px-4 py-2 text-[13px] font-bold text-ink">
          <Sparkles aria-hidden="true" className="size-4" strokeWidth={2.2} />
          {label}
        </span>
      </Link>
      <div className="flex flex-col gap-6">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-soft">
          {meta.map(({ icon: Icon, text: t }) => (
            <li key={t} className="inline-flex items-center gap-1.5">
              <Icon
                aria-hidden="true"
                className="size-4 text-saffron-deep"
                strokeWidth={2}
              />
              {t}
            </li>
          ))}
        </ul>
        <h3 className="font-serif text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.02] tracking-[-0.04em]">
          <Link
            href={href}
            className="hover:underline hover:decoration-saffron-light hover:decoration-4 hover:underline-offset-8"
          >
            {title}
          </Link>
        </h3>
        <p className="max-w-[34em] text-[17px] leading-relaxed text-body md:text-lg">
          {text}
        </p>
        <div className="flex flex-wrap gap-3 border-t border-line-strong pt-6">
          <a
            href={whatsappLink(ask)}
            data-service="package"
            data-package-name={packageName}
            className={btn.saffron}
          >
            <ChatIcon /> Get a free quote
          </a>
          <Link href={href} className={btn.outline}>
            See the plan <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function spotlightFor(p: SanityPackage): SpotlightProps {
  return {
    href: `/packages/${p.slug.current}`,
    image: p.coverImage ?? p.image,
    label:
      !p.inSeason && p.seasonLabel
        ? `Book early · runs ${p.seasonLabel}`
        : p.inSeason && p.seasonLabel
          ? `In season · ${p.seasonLabel}`
          : "Featured trip",
    title: p.title,
    text:
      p.overview
        ?.split(/(?<=\.)\s/)
        .slice(0, 2)
        .join(" ") ||
      p.highlights?.slice(0, 3).join(" · ") ||
      "",
    meta: [
      ...(p.duration ? [{ icon: Clock, text: p.duration }] : []),
      ...(p.location ? [{ icon: MapPin, text: p.location }] : []),
      ...packageIncludes(p).map((i) => ({ icon: i.icon, text: i.label })),
    ],
    ask: `Hi Holiday Planner, I'd like a quote for "${p.title}". My dates: `,
    packageName: p.title,
  };
}

export function PackagesSection({ packages }: { packages: SanityPackage[] }) {
  // Sanity's "Display order": the first package is the featured trip, the next six follow.
  const featured = packages[0] ?? null;
  const rest = packages.slice(1, 7);
  return (
    <section
      id="packages"
      aria-labelledby="packages-title"
      className="scroll-mt-24 bg-cream"
    >
      <div className="wrap flex flex-col gap-14 pt-16 pb-6 md:gap-20 md:pt-24">
        <SectionHead
          id="packages-title"
          eyebrow="Tour packages"
          icon={Compass}
          title="Odisha & Gangasagar tour packages"
          lead="Gangasagar Mela and Puri are our most booked trips. Every plan can be changed: days, hotels, car or places."
          action={
            packages.length > rest.length + (featured ? 1 : 0) ? (
              <Link href="/packages" className={btn.outline}>
                See all {packages.length} packages{" "}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            ) : null
          }
        />
        {featured ? <Spotlight {...spotlightFor(featured)} /> : null}
        {rest.length ? (
          <div className="flex flex-col gap-8">
            <h3 className="flex items-center gap-4 text-[13px] font-semibold tracking-[0.14em] text-soft uppercase">
              More trips
              <span aria-hidden="true" className="h-px flex-1 bg-line-strong" />
            </h3>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {rest.map((p, i) => (
                <li
                  key={p._id}
                  className="hp-stack flex"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <PopIn index={i} className="flex w-full">
                    <PackageCard pkg={p} />
                  </PopIn>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <p
          className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[17px] text-body"
          data-reveal
        >
          <Headset
            aria-hidden="true"
            className="size-5 text-saffron-deep"
            strokeWidth={1.8}
          />
          <span>
            <span className="font-semibold text-ink">
              Don&rsquo;t see your trip?
            </span>{" "}
            Tell us your dates and budget and we&rsquo;ll make one.
          </span>
          <a href={telLink} className={btn.link}>
            Call {PHONE_DISPLAY}
          </a>
        </p>
      </div>
    </section>
  );
}

/** "Where to go": the main places as big photo tiles, linking to the travel guides. */
export function Destinations() {
  const order = ["puri", "konark", "chilika", "bhubaneswar", "daringbadi"];
  const places = order
    .map((slug) => popularCitiesData.find((c) => c.slug === slug))
    .filter((c) => c != null);
  return (
    <section aria-labelledby="where-title" className="bg-cream">
      <div className="wrap flex flex-col gap-10 py-16 md:py-24">
        <SectionHead
          id="where-title"
          eyebrow="Where to go"
          icon={MapPinned}
          title="Places to visit in Odisha"
          lead="Temples, beaches, a lagoon full of dolphins and cool hills. Read our local guides, then let us plan the route."
          action={
            <Link href="/destinations" className={btn.outline}>
              All destinations{" "}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          }
        />
        <ul className="grid auto-rows-[220px] gap-4 sm:grid-cols-2 md:auto-rows-[260px] lg:grid-cols-4 lg:gap-5">
          {places.map((c, i) => (
            <li
              key={c.slug}
              className={i === 0 ? "sm:col-span-2 sm:row-span-2" : ""}
            >
              <Link
                href={`/destinations/${c.slug}`}
                className="hp-zoom group relative isolate flex h-full flex-col justify-end overflow-hidden rounded-[24px] bg-paper p-5 text-white md:p-6"
              >
                <Image
                  src={c.image}
                  alt=""
                  fill
                  sizes={
                    i === 0
                      ? "(min-width: 1024px) 50vw, (min-width: 640px) 100vw, 100vw"
                      : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  }
                  className="-z-10 object-cover"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
                />
                <span className="flex items-end justify-between gap-3">
                  <span className="flex min-w-0 flex-col gap-1">
                    <span
                      className={`font-serif tracking-[-0.03em] ${i === 0 ? "text-[clamp(2rem,3.4vw,3rem)] leading-none" : "text-2xl"}`}
                    >
                      {c.name}
                    </span>
                    <span className="line-clamp-1 text-sm text-white/85">
                      Best time: {c.bestTimeToVisit.split(/[.(]/)[0].trim()}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15 ring-1 ring-white/30 backdrop-blur transition-colors group-hover:bg-white group-hover:text-ink"
                  >
                    <ArrowUpRight className="size-5" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function CarRates({ rates }: { rates: CarRate[] }) {
  return (
    <Band
      tone="cream"
      id="cars"
      aria-labelledby="cars-title"
      className="scroll-mt-24"
    >
      <div className="wrap grid items-start gap-12 py-16 md:py-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-20">
        <div className="flex min-w-0 flex-col gap-7 lg:sticky lg:top-28">
          <SectionHead
            id="cars-title"
            eyebrow="Car rental"
            icon={CarFront}
            title="Car with driver"
            lead="Airport or station pickup, a one-way drop, or a car for the whole trip. Prices are written here, so you know before you call."
          />
          <CheckList
            items={[
              "Driver allowance included",
              "Pay 10% advance to confirm the booking",
              "Background-checked drivers, insured cars",
              "Rates can be higher in peak season (Rath Yatra, Dec–Jan)",
            ]}
          />
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={whatsappLink("Hi, I need a car with driver.")}
              data-service="cab"
              className={btn.dark}
            >
              <ChatIcon /> Ask for a car on WhatsApp
            </a>
            <Link href="/car-booking" className={`${btn.link} px-2`}>
              All cars and buses
            </Link>
          </div>
        </div>
        {/* A rate board: an open price list with big prices, no box around it. */}
        <div
          className="min-w-0 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Car rates table"
        >
          <table className="w-full min-w-[540px] border-collapse">
            <caption className="pb-5 text-left text-[13px] font-semibold tracking-[0.14em] text-saffron-deep uppercase">
              Day rates · car with driver
            </caption>
            <thead>
              <tr className="border-b-2 border-ink text-left text-[13px] text-soft">
                <th scope="col" className="py-3 pr-4 font-medium">
                  Car
                </th>
                <th scope="col" className="px-3 py-3 font-medium">
                  8 hrs / 80 km
                </th>
                <th scope="col" className="px-3 py-3 font-medium">
                  12 hrs / 120 km
                </th>
                <th scope="col" className="py-3 pl-3 text-right font-medium">
                  Extra km
                </th>
              </tr>
            </thead>
            <tbody>
              {rates.map((c) => (
                <tr key={c.name} className="group border-b border-line-strong">
                  <th scope="row" className="py-5 pr-4 text-left">
                    <span className="flex flex-col gap-1">
                      <span className="text-[19px] font-semibold tracking-[-0.01em] transition-colors group-hover:text-saffron-deep">
                        {c.name}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[13px] font-normal text-soft">
                        <Users aria-hidden="true" className="size-3.5" />{" "}
                        {c.seats} seats
                      </span>
                    </span>
                  </th>
                  <td className="px-3 py-5 font-serif text-[26px] leading-none tracking-[-0.03em]">
                    {c.day8}
                  </td>
                  <td className="px-3 py-5 text-[17px] text-body">{c.day12}</td>
                  <td className="py-5 pl-3 text-right text-[17px] text-body">
                    {c.extraKm}
                  </td>
                </tr>
              ))}
              <tr className="border-b border-line-strong">
                <th scope="row" className="py-5 pr-4 text-left">
                  <span className="flex flex-col gap-1">
                    <span className="text-[19px] font-semibold tracking-[-0.01em]">
                      Tempo Traveller
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-normal text-soft">
                      <Users aria-hidden="true" className="size-3.5" /> 12–30
                      seats
                    </span>
                  </span>
                </th>
                <td className="px-3 py-5 text-[17px] text-body" colSpan={3}>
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

const WHY = [
  {
    icon: ShieldCheck,
    title: "Safe on the road",
    text: "Insured cars with GPS tracking, and drivers whose background we have checked.",
  },
  {
    icon: BedDouble,
    title: "Hotels we know",
    text: "We book hotels we have seen ourselves, and tell you their names before you pay.",
  },
  {
    icon: MapPinned,
    title: "Local, not generic",
    text: "Our licensed guides take you to the temple ceremonies, waterfalls and village kitchens most visitors miss.",
  },
  {
    icon: Headset,
    title: "A person answers",
    text: "You talk to the person who plans your trip — not a call centre.",
  },
];

/** "★★★★★ · November 2026 · Name, trip" line under a quote. */
function QuoteBy({ r, big = false }: { r: Review; big?: boolean }) {
  return (
    <footer className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span
        aria-hidden="true"
        className={`grid shrink-0 place-items-center rounded-full bg-saffron-light font-bold text-ink ${big ? "size-12 text-lg" : "size-10"}`}
      >
        {r.name.trim().charAt(0).toUpperCase()}
      </span>
      <span className="flex flex-col">
        <cite className={`font-semibold not-italic ${big ? "text-lg" : ""}`}>
          {r.name}
        </cite>
        <span className="text-sm text-[#A8A193]">
          {r.trip ? `${r.trip} · ` : ""}
          {reviewMonth(r.date)}
        </span>
      </span>
    </footer>
  );
}

export function Reviews({
  reviews,
  rating,
}: {
  reviews: Review[];
  rating: GoogleRating;
}) {
  const [lead, ...others] = reviews;
  const side = others.slice(0, 2);
  return (
    <Band
      tone="ink"
      id="about"
      aria-labelledby="reviews-title"
      className="scroll-mt-24"
    >
      <div className="wrap flex flex-col gap-14 py-16 md:gap-20 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <SectionHead
            id="reviews-title"
            onDark
            eyebrow="Reviews"
            icon={Star}
            title="What travellers say"
          />
          {/* Rating summary as a big number. */}
          <div className="flex items-center gap-5">
            <span className="font-serif text-[clamp(4rem,8vw,6.5rem)] leading-none tracking-[-0.05em] text-saffron-light">
              {rating.value.toFixed(1)}
            </span>
            <span className="flex flex-col gap-1.5">
              <Stars rating={rating.value} className="text-xl" />
              <span className="text-[15px] text-[#CFC8BC]">
                {rating.count
                  ? `${reviewCount(rating.count)} reviews on Google`
                  : "On Google"}
              </span>
              {rating.url ? (
                <a
                  href={rating.url}
                  rel="noopener"
                  className="inline-flex items-center gap-1 text-[15px] font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white"
                >
                  Read them on Google{" "}
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
              ) : null}
            </span>
          </div>
        </div>

        {lead ? (
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-20">
            {/* One review as a big pull quote, with the traveller's own photos. */}
            <figure className="flex flex-col gap-7">
              <Quote
                aria-hidden="true"
                className="size-12 text-saffron-light"
                strokeWidth={1.5}
              />
              <blockquote
                className={`text-[clamp(1.4rem,2.3vw,2.1rem)] leading-[1.3] font-semibold tracking-[-0.02em] text-white ${lead.text.length > 320 ? "line-clamp-6" : ""}`}
              >
                {lead.text}
              </blockquote>
              <div className="flex flex-col gap-4 text-cream">
                <ReviewMore review={lead} long={lead.text.length > 320} />
              </div>
              <QuoteBy r={lead} big />
            </figure>
            {/* Two more, set as plain quotes between hairlines. */}
            <div className="flex flex-col divide-y divide-white/10 border-y border-white/10">
              {side.map((r) => (
                <figure key={r._id} className="flex flex-col gap-4 py-7">
                  <Stars rating={r.rating} />
                  <blockquote
                    className={`text-[17px] leading-relaxed text-[#E4DED4] ${r.text.length > 240 ? "line-clamp-5" : ""}`}
                  >
                    &ldquo;{r.text}&rdquo;
                  </blockquote>
                  <ReviewMore review={r} long={r.text.length > 240} />
                  <QuoteBy r={r} />
                </figure>
              ))}
              <div className="py-6">
                <Link
                  href="/about#say"
                  className={`${btn.link} text-saffron-light`}
                >
                  Read more reviews{" "}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        ) : null}

        {/* Why us: a numbered list between hairlines, not boxes. */}
        <div className="grid gap-10 border-t border-white/10 pt-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-20">
          <div className="flex flex-col gap-5">
            <h3 className="max-w-[16ch] font-serif text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[1.08] tracking-[-0.03em]">
              Why travellers pick a small local team
            </h3>
            <Link
              href="/about"
              className={`${btn.link} self-start text-saffron-light`}
            >
              More about us <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <ol className="grid sm:grid-cols-2 sm:gap-x-12">
            {WHY.map((w, i) => (
              <li
                key={w.title}
                className="flex gap-5 border-t border-white/10 py-7"
              >
                <span
                  aria-hidden="true"
                  className="font-serif text-[15px] text-saffron-light"
                >
                  0{i + 1}
                </span>
                <div className="flex flex-col gap-2">
                  <h4 className="inline-flex items-center gap-2.5 text-xl font-semibold">
                    <w.icon
                      aria-hidden="true"
                      className="size-5 text-saffron-light"
                      strokeWidth={1.8}
                    />
                    {w.title}
                  </h4>
                  <p className="text-[15px] leading-relaxed text-[#CFC8BC]">
                    {w.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Band>
  );
}

/**
 * One question and answer that slides open, set between hairlines (shared by the FAQ lists on the site).
 * `n` shows a small number before the question.
 */
export function FaqItem({
  q,
  a,
  open = false,
  name,
  n,
}: {
  q: string;
  a: string;
  open?: boolean;
  name: string;
  n?: number;
}) {
  return (
    <details
      name={name}
      open={open}
      className="hp-acc group border-b border-line-strong"
    >
      <summary className="flex cursor-pointer list-none items-start gap-5 py-6 [&::-webkit-details-marker]:hidden">
        {n ? (
          <span
            aria-hidden="true"
            className="w-7 shrink-0 pt-1 text-[13px] font-semibold text-saffron-deep tabular-nums"
          >
            {String(n).padStart(2, "0")}
          </span>
        ) : null}
        <span className="flex-1 text-[18px] leading-snug font-semibold tracking-[-0.01em] transition-colors group-hover:text-saffron-deep md:text-[20px]">
          {q}
        </span>
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-full border border-line-strong transition-[transform,background-color,color,border-color] duration-300 group-open:rotate-45 group-open:border-ink group-open:bg-ink group-open:text-white"
        >
          <Plus className="size-4" strokeWidth={2.2} />
        </span>
      </summary>
      <p
        className={`pb-7 whitespace-pre-line text-[17px] leading-relaxed text-body ${n ? "pl-12" : ""} md:pr-14`}
      >
        {a}
      </p>
    </details>
  );
}

export function FaqSection({ faqs }: { faqs: Faq[] }) {
  return (
    <Band tone="cream" aria-labelledby="faq-title">
      <div className="wrap grid gap-10 py-16 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)] md:gap-20 md:py-24">
        <div className="flex flex-col gap-6 md:sticky md:top-28 md:self-start">
          <SectionHead
            id="faq-title"
            eyebrow="FAQ"
            icon={CircleHelp}
            title="Before you ask"
          />
          <p className="text-[17px] text-body">
            Something else? Call or WhatsApp{" "}
            <a
              href={telLink}
              className="font-semibold whitespace-nowrap text-ink underline decoration-saffron-light decoration-2 underline-offset-4"
            >
              {PHONE_DISPLAY}
            </a>
            .
          </p>
        </div>
        <div className="border-t-2 border-ink">
          {faqs.map((f, i) => (
            <FaqItem
              key={f.q}
              q={f.q}
              a={f.a}
              open={i === 0}
              name="home-faq"
              n={i + 1}
            />
          ))}
        </div>
      </div>
    </Band>
  );
}
