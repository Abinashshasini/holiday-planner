import Image from "next/image";
import Link from "next/link";
import type { SanityPackage } from "@/sanity/queries";
import PackageCard from "@/components/site/PackageCard";
import { HOURS, PHONE_DISPLAY, telLink, whatsappLink, type CarRate, type Faq } from "@/components/site/data";
import ReviewCards from "@/components/reviews/ReviewCards";
import type { Review } from "@/sanity/reviews";
import { ratingLabel, type GoogleRating } from "@/sanity/siteContent";
import { ChatIcon, PhoneIcon } from "@/components/site/icons";
import { Band, Divider, TONES } from "@/components/site/Band";

const HERO_IMAGE = "https://res.cloudinary.com/dcudnuu04/image/upload/v1773506046/odisha-desktop_s0n0fu.webp";

const TEMPLES = [
  { name: "Jagannath Temple", place: "Puri", src: "https://res.cloudinary.com/dcudnuu04/image/upload/v1797054403/Gemini_Generated_Image_16zxea16zxea16zx_xsrd2x.webp" },
  { name: "Sun Temple", place: "Konark", src: "https://res.cloudinary.com/dcudnuu04/image/upload/v1797054513/kwrdyrrkfanxdobdqibj_heg7i3.webp" },
  { name: "Lingaraj Temple", place: "Bhubaneswar", src: "https://res.cloudinary.com/dcudnuu04/image/upload/v1797054599/cqpet9r6amzgfrdd6ajr_zb0pq9.webp" },
];

const PLACES = ["Puri", "Konark", "Chilika", "Gangasagar", "Satkosia", "Bhubaneswar"];

const STEPS = [
  { big: "2 min", title: "Tell us your plan", text: "A short call or WhatsApp: dates, number of people, where you want to go." },
  { big: "1 hour", title: "Get one clear price", text: "A day-by-day plan with hotels named and one total price. Change anything you like." },
  { big: "10%", title: "Pay to confirm", text: "Hotel and tour vouchers right away. The driver's name and number one day before you arrive." },
];

export function Hero({ rating }: { rating: GoogleRating }) {
  return (
    <section aria-labelledby="hero-title" className="relative isolate flex min-h-[680px] flex-col justify-end overflow-hidden bg-[#2A2722] text-white md:min-h-[760px]">
      <Image src={HERO_IMAGE} alt="" fill preload fetchPriority="high" sizes="100vw" className="-z-20 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(20_18_15/0.6)_0%,rgb(20_18_15/0.15)_35%,rgb(20_18_15/0.8)_100%)]" />
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 px-5 pt-36 pb-36 md:gap-6 md:px-6 md:pb-44">
        <p className="hp-glass inline-flex items-center gap-2.5 self-start rounded-full px-3.5 py-2 text-sm font-medium">
          <span className="hp-pulse size-2 rounded-full bg-[#4ADE80]" aria-hidden="true" />
          We&rsquo;re online · replies within 1 hour
        </p>
        <h1 id="hero-title" className="max-w-[13em] font-serif text-[clamp(2.6rem,6.4vw,5.25rem)] leading-[1.04] font-medium tracking-[-0.025em]">
          Your trip to{" "}
          <span className="hp-words text-saffron-light italic">
            {/* The cycling names are drawn by CSS; the heading text is "Your trip to Odisha, planned in one call." */}
            <span className="sr-only">Odisha,</span>
          </span>{" "}
          <br />
          planned in one call.
        </h1>
        <p className="max-w-[34em] text-lg text-white/90 md:text-[19px]">
          Tell us your dates and who is coming. Within an hour you get a day-by-day plan and one clear price on WhatsApp — hotel, car, driver and darshan help included.
        </p>
        <div className="mt-1 grid max-w-[620px] gap-3 sm:grid-cols-2">
          <Link href="#packages" className="flex flex-col gap-1 rounded-2xl bg-white px-[22px] py-[18px] text-ink">
            <span className="text-lg font-semibold">I want a tour package →</span>
            <span className="text-sm text-soft">Hotel, car, sightseeing, darshan</span>
          </Link>
          <Link href="#cars" className="hp-glass flex flex-col gap-1 rounded-2xl px-[22px] py-[18px] text-white hover:bg-white/20">
            <span className="text-lg font-semibold">I only need a car →</span>
            <span className="text-sm text-white/85">Car with driver, any route</span>
          </Link>
        </div>
        <p className="text-sm text-white/85">{ratingLabel(rating)} · 500+ travellers · Bhubaneswar team since 2023</p>
        <Link href="/gangasagar-mela-2027" className="hp-glass self-start rounded-full px-4 py-2 text-sm font-medium hover:bg-white/20">
          Gangasagar Mela · Makar Sankranti, 15 Jan 2027 · <span className="underline underline-offset-4">Plan your trip →</span>
        </Link>
      </div>
      <Divider shape="temples" color={TONES.cream} />
    </section>
  );
}

export function TempleStrip() {
  return (
    <section aria-label="Famous temples we take you to" className="relative z-10 mx-auto -mt-10 grid md:-mt-12 max-w-[1200px] gap-5 px-5 sm:grid-cols-3 md:px-6">
      {TEMPLES.map((t) => (
        <figure key={t.name} className="hp-lift m-0 rounded-[20px] bg-white p-2.5 shadow-[0_10px_30px_-16px_rgb(27_26_23/0.3)]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-paper">
            <Image src={t.src} alt={`${t.name}, ${t.place}`} fill sizes="(min-width: 1200px) 380px, (min-width: 640px) 33vw, 100vw" className="object-cover" />
          </div>
          <figcaption className="flex justify-between gap-3 px-2 pt-3 pb-1.5">
            <strong>{t.name}</strong>
            <span className="text-soft">{t.place}</span>
          </figcaption>
        </figure>
      ))}
    </section>
  );
}

function MarqueeRow({ copy }: { copy: number }) {
  return (
    <>
      {PLACES.map((p, i) => (
        <span key={`${copy}-${p}`} className="flex gap-12">
          <span className={i % 2 === 0 ? "hp-outline" : undefined}>{p}</span>
          <span className="text-saffron">✦</span>
        </span>
      ))}
    </>
  );
}

/** Slowly scrolling place names. Decorative, so hidden from screen readers. */
export function PlacesMarquee() {
  return (
    <div aria-hidden="true" className="relative overflow-hidden pt-14 pb-[76px] md:pb-[120px]">
      <div className="hp-marquee gap-12 font-serif text-[clamp(3.5rem,8vw,5.5rem)] leading-none font-medium whitespace-nowrap">
        <MarqueeRow copy={0} />
        <MarqueeRow copy={1} />
      </div>
      <Divider shape="wave" color={TONES.ink} />
    </div>
  );
}

export function HowItWorks() {
  return (
    <Band tone="ink" next="cream" shape="curve" aria-labelledby="how-title">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-11 px-5 py-16 md:px-6 md:py-[72px]">
        <h2 id="how-title" className="font-serif text-[34px] font-medium">
          How booking works
        </h2>
        <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map((s) => (
            <li key={s.title} className="relative flex flex-col gap-2.5 border-t-2 border-[#5a554c] pt-7">
              <span aria-hidden="true" className="absolute -top-[9px] left-0 size-4 rounded-full bg-saffron shadow-[0_0_0_5px_var(--color-ink)]" />
              <span className="font-serif text-5xl leading-none font-medium text-saffron-light">{s.big}</span>
              <h3 className="text-lg font-semibold">{s.title}</h3>
              <p className="text-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </Band>
  );
}

export function PackagesSection({ packages }: { packages: SanityPackage[] }) {
  const shown = packages.slice(0, 6);
  return (
    <Band tone="wash" next="white" shape="hills" id="packages" aria-labelledby="packages-title" className="scroll-mt-6">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-16 md:px-6 md:py-[72px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h2 id="packages-title" className="font-serif text-[34px] font-medium">
            Tour packages
          </h2>
          <p className="text-soft">Price per person, two people sharing a room. Every plan can be changed.</p>
        </div>
        {packages.length > shown.length ? (
          <Link href="/packages" className="border-b-2 border-saffron-light pb-0.5 font-semibold">
            See all {packages.length} packages
          </Link>
        ) : null}
      </div>
      {shown.length ? (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <li key={p._id} className="flex">
              <PackageCard pkg={p} />
            </li>
          ))}
        </ul>
      ) : null}
      <p className="rounded-2xl bg-white px-[22px] py-[18px] text-[#3F3B35]">
        Don&rsquo;t see your trip?{" "}
        <a href={telLink} className="font-semibold underline underline-offset-4">
          Call {PHONE_DISPLAY}
        </a>{" "}
        and we&rsquo;ll make one for your dates and budget.
      </p>
      </div>
    </Band>
  );
}

export function CarRates({ rates }: { rates: CarRate[] }) {
  return (
    <Band tone="white" next="ink" shape="tilt" id="cars" aria-labelledby="cars-title" className="scroll-mt-6">
      <div className="mx-auto flex max-w-[1200px] flex-wrap gap-12 px-5 py-16 md:px-6 md:py-[72px]">
        <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-4">
          <h2 id="cars-title" className="font-serif text-[34px] font-medium">
            Car with driver
          </h2>
          <p className="text-[17px] text-body">Airport or station pickup, a one-way drop, or a car for the whole trip. Prices are written below, so you know before you call.</p>
          <ul className="flex flex-col gap-2.5 text-[#3F3B35]">
            <li>✓ Driver allowance included</li>
            <li>✓ Pay 10% advance to confirm the booking</li>
            <li>✓ Background-checked drivers, insured cars</li>
            <li>✓ Rates can be higher in peak season (Rath Yatra, Dec–Jan)</li>
          </ul>
          <div className="flex flex-wrap gap-3 pt-1">
            <a href={whatsappLink("Hi, I need a car with driver.")} data-service="cab" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-[22px] font-semibold text-white">
              <ChatIcon /> Ask for a car on WhatsApp
            </a>
            <Link href="/car-booking" className="inline-flex min-h-12 items-center px-2 font-semibold underline underline-offset-4">
              All cars and buses
            </Link>
          </div>
        </div>
        <div className="min-w-0 flex-[2_1_520px] overflow-x-auto rounded-2xl border border-line" tabIndex={0} role="region" aria-label="Car rates table">
          <table className="w-full min-w-[540px] border-collapse text-[15px]">
            <caption className="px-5 pt-4 pb-1 text-left font-semibold">Day rates, car with driver</caption>
            <thead>
              <tr className="text-left text-[13px] text-soft">
                <th scope="col" className="px-5 py-3 font-medium">Car</th>
                <th scope="col" className="px-3 py-3 font-medium">Seats</th>
                <th scope="col" className="px-3 py-3 font-medium">8 hrs / 80 km</th>
                <th scope="col" className="px-3 py-3 font-medium">12 hrs / 120 km</th>
                <th scope="col" className="px-5 py-3 font-medium">Extra km</th>
              </tr>
            </thead>
            <tbody>
              {rates.map((c) => (
                <tr key={c.name} className="border-t border-[#EDE8DF]">
                  <th scope="row" className="px-5 py-3.5 text-left font-semibold">{c.name}</th>
                  <td className="px-3 py-3.5">{c.seats}</td>
                  <td className="px-3 py-3.5">{c.day8}</td>
                  <td className="px-3 py-3.5">{c.day12}</td>
                  <td className="px-5 py-3.5">{c.extraKm}</td>
                </tr>
              ))}
              <tr className="border-t border-[#EDE8DF]">
                <th scope="row" className="px-5 py-3.5 text-left font-semibold">Tempo Traveller</th>
                <td className="px-3 py-3.5">12–30</td>
                <td className="px-3 py-3.5" colSpan={3}>Ask us: depends on seats and route</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </Band>
  );
}

export function Reviews({ reviews, rating }: { reviews: Review[]; rating: GoogleRating }) {
  return (
    <Band tone="ink" next="cream" shape="wave" id="about" aria-labelledby="reviews-title" className="scroll-mt-6">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-16 md:px-6 md:py-[72px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="reviews-title" className="font-serif text-[34px] font-medium">
          What travellers say
        </h2>
        {rating.url ? (
          <a href={rating.url} className="text-[15px] text-saffron-light underline underline-offset-4" rel="noopener">
            {ratingLabel(rating)} · Read them on Google
          </a>
        ) : (
          <p className="text-[15px] text-saffron-light">{ratingLabel(rating)}</p>
        )}
      </div>
      {reviews.length ? <ReviewCards reviews={reviews} /> : null}
      {reviews.length ? (
        <Link href="/about#say" className="self-start font-semibold text-saffron-light underline underline-offset-4">
          Read more reviews
        </Link>
      ) : null}
      <div className="flex flex-col gap-3 pt-4 md:max-w-[640px]">
        <h3 className="font-serif text-[26px] font-medium">Who we are</h3>
        <p className="text-body">
          A small Bhubaneswar team that has planned Odisha trips since 2023. When you call, you talk to the person who plans your trip — not a call centre.{" "}
          <Link href="/about" className="font-semibold text-saffron-light underline underline-offset-4">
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
      <div className="mx-auto flex max-w-[1200px] flex-col gap-7 px-5 py-16 md:px-6 md:py-[72px]">
        <h2 id="faq-title" className="font-serif text-[34px] font-medium">
          Before you ask
        </h2>
        <p className="-mt-4 text-body">
          Something else? Call or WhatsApp <a href={telLink} className="font-semibold underline underline-offset-4">{PHONE_DISPLAY}</a>.
        </p>
        <div className="grid items-start gap-x-8 gap-y-3 md:grid-cols-2">
          {faqs.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-line bg-white px-5 open:pb-4">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden="true" className="text-xl leading-none text-soft transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="text-body">{f.a}</p>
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
          <h2 id="contact-title" className="font-serif text-[clamp(2rem,4vw,2.75rem)] font-medium">
            Talk to a person, not a form.
          </h2>
          <p className="text-[#CFC8BC]">One number for calls and WhatsApp · {HOURS}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={telLink} className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[#E8A35C] px-6 text-[17px] font-semibold text-ink">
            <PhoneIcon /> Call {PHONE_DISPLAY}
          </a>
          <a href={whatsappLink("Hi Holiday Planner, I'd like to plan a trip.")} className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[#7A746A] px-6 text-[17px] font-semibold text-cream">
            <ChatIcon /> WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
