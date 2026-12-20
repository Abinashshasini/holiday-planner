import Image from "next/image";
import type { Metadata } from "next";
import {
  ArrowDown,
  BedDouble,
  CalendarCheck,
  ConciergeBell,
  Coffee,
  Dumbbell,
  Hotel,
  ImageIcon,
  MapPin,
  MessageCircle,
  ShieldCheck,
  ShowerHead,
  Snowflake,
  Sparkles,
  Trees,
  Sun,
  UtensilsCrossed,
  Waves,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { Band } from "@/components/site/Band";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import { FaqItem } from "@/components/home/HomeSections";
import { SITE_URL, whatsappLink } from "@/components/site/data";
import { ChatIcon } from "@/components/site/icons";
import { btn, SectionHead, Stepper } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Hotel Booking in Odisha — Budget to 5-Star & Resorts",
  description:
    "Hotels in Puri, Bhubaneswar, Konark and Chilika: budget, 3-star, 4-star, 5-star and resorts. Tell us your dates and budget and get hotel options with photos on WhatsApp.",
  alternates: { canonical: "/hotel-booking" },
  openGraph: { url: `${SITE_URL}/hotel-booking`, title: "Hotel booking in Odisha | Holiday Planner", images: [{ url: "/images/hotels/hero.webp", alt: "A hotel pool by the sea" }] },
};

const IMG = (name: string) => `/images/hotels/${name}.webp`;

type Category = {
  id: string;
  name: string;
  stars: string;
  title: string;
  text: string;
  goodFor: string[];
  gets: { icon: LucideIcon; text: string }[];
  where: string;
  images: [string, string, string];
  alts: [string, string, string];
};

const CATEGORIES: Category[] = [
  {
    id: "budget",
    name: "Budget",
    stars: "Budget",
    title: "Clean, simple and close to everything",
    text: "Well-kept rooms for pilgrims, groups and short stays. Near the temple in Puri or the station in Bhubaneswar, so you spend less time on the road.",
    goodFor: ["Pilgrims", "Groups", "Short stays"],
    gets: [
      { icon: Snowflake, text: "AC rooms" },
      { icon: ShowerHead, text: "Private bathroom, hot water" },
      { icon: Wifi, text: "Wi-Fi in most hotels" },
      { icon: ConciergeBell, text: "24-hour front desk" },
    ],
    where: "Near the Jagannath Temple in Puri, central Bhubaneswar",
    images: [IMG("budget-1"), IMG("budget-2"), IMG("budget-3")],
    alts: ["A simple twin room with two beds", "A neat double bed with a bedside lamp", "A bright, cosy bedroom with plants"],
  },
  {
    id: "3-star",
    name: "3-star",
    stars: "★★★",
    title: "Comfort without the fuss",
    text: "The choice most families make: comfortable rooms, breakfast in the morning and a restaurant downstairs, at a fair price.",
    goodFor: ["Families", "Couples", "Most trips"],
    gets: [
      { icon: Snowflake, text: "AC rooms with TV" },
      { icon: Coffee, text: "Breakfast usually included" },
      { icon: UtensilsCrossed, text: "In-house restaurant" },
      { icon: ConciergeBell, text: "Room service and lift" },
    ],
    where: "Puri beach road, Bhubaneswar, Konark",
    images: [IMG("three-1"), IMG("three-2"), IMG("three-3")],
    alts: ["A clean hotel room with a large window", "A deluxe room with a padded headboard", "A double room with warm bedside lamps"],
  },
  {
    id: "4-star",
    name: "4-star",
    stars: "★★★★",
    title: "More space, better food",
    text: "Bigger rooms, a breakfast buffet, and often a pool or sea-facing rooms. A good pick for a special trip or when parents are travelling with you.",
    goodFor: ["Families", "Honeymoons", "Senior travellers"],
    gets: [
      { icon: BedDouble, text: "Larger rooms and suites" },
      { icon: UtensilsCrossed, text: "Breakfast buffet, multi-cuisine" },
      { icon: Waves, text: "Pool at many hotels" },
      { icon: Dumbbell, text: "Gym, sea-view rooms in Puri" },
    ],
    where: "Puri sea front, Bhubaneswar city centre",
    images: [IMG("four-1"), IMG("four-2"), IMG("four-3")],
    alts: ["A warm wooden hotel room", "A spacious room with a rug and armchair", "A suite with a sofa and a large bed"],
  },
  {
    id: "5-star",
    name: "5-star",
    stars: "★★★★★",
    title: "Full-service luxury",
    text: "Suites, a spa, fine dining and staff who take care of every detail. For anniversaries, honeymoons, or when you simply want everything done for you.",
    goodFor: ["Special occasions", "Honeymoons", "Business"],
    gets: [
      { icon: Hotel, text: "Suites and club rooms" },
      { icon: Sparkles, text: "Spa and wellness" },
      { icon: Waves, text: "Pool, fine dining" },
      { icon: ConciergeBell, text: "Concierge and airport transfers" },
    ],
    where: "Bhubaneswar and the Puri coast",
    images: [IMG("five-1"), IMG("five-2"), IMG("five-3")],
    alts: ["A grand white hotel by a swimming pool", "A luxurious bed with soft pillows", "An elegant hotel lounge"],
  },
  {
    id: "resort",
    name: "Resort",
    stars: "Resort",
    title: "A stay that is part of the holiday",
    text: "Cottages in gardens, pools under palm trees and rooms a few steps from the sand or the lake. Slow mornings, sunsets and no traffic.",
    goodFor: ["Honeymoons", "Weekend breaks", "Families with kids"],
    gets: [
      { icon: Trees, text: "Cottages and garden villas" },
      { icon: Waves, text: "Pool, beach or lake access" },
      { icon: UtensilsCrossed, text: "Meals at the resort" },
      { icon: Sun, text: "Lawns and space for kids" },
    ],
    where: "Puri–Konark coast, Chilika lake, Daringbadi hills",
    images: [IMG("resort-1"), IMG("resort-2"), IMG("resort-3")],
    alts: ["A wooden resort cottage beside a pool", "A pool deck looking over the sea", "A wooden resort room opening onto a garden"],
  },
];

type Has = "yes" | "most" | "some" | "no";
const MATRIX: { feature: string; has: [Has, Has, Has, Has, Has] }[] = [
  { feature: "AC room, private bathroom", has: ["yes", "yes", "yes", "yes", "yes"] },
  { feature: "Breakfast included", has: ["some", "most", "yes", "yes", "yes"] },
  { feature: "Restaurant on site", has: ["some", "yes", "yes", "yes", "yes"] },
  { feature: "Swimming pool", has: ["no", "some", "most", "yes", "most"] },
  { feature: "Sea, lake or garden views", has: ["some", "some", "some", "some", "most"] },
  { feature: "Spa", has: ["no", "no", "some", "yes", "some"] },
];
const HAS_LABEL: Record<Has, string> = { yes: "Yes", most: "Most", some: "Some", no: "—" };

const STEPS = [
  { icon: MessageCircle, title: "Tell us your stay", text: "City, dates, number of rooms and the kind of hotel you like." },
  { icon: ImageIcon, title: "Get 2–3 options", text: "Real hotels with names, photos and one clear price for your dates, on WhatsApp." },
  { icon: CalendarCheck, title: "Pay 10% to confirm", text: "We book the room and send the hotel voucher. Add a car or a tour any time." },
];

const FAQS = [
  {
    q: "Can I book only a hotel, without a tour?",
    a: "Yes. Tell us the city, dates and the kind of hotel you want. If you need it, we can add a pickup from the airport or station, or a car for sightseeing.",
  },
  {
    q: "Why are there no hotel names on this page?",
    a: "Rooms and rates change every week. So instead of a fixed list, we send you two or three hotels that are actually free for your dates, with their names, photos and price, before you pay anything.",
  },
  {
    q: "Are these photos of the hotels you book?",
    a: "The photos on this page show the style of room and setting in each category. For your trip we send real photos of the hotels we suggest.",
  },
  {
    q: "Which places do you book hotels in?",
    a: "Across Odisha: Puri, Bhubaneswar, Konark, Chilika, Daringbadi and more. We also arrange stays for Gangasagar Mela.",
  },
];

function Mosaic({ c, dark }: { c: Category; dark: boolean }) {
  return (
    <div className="grid grid-cols-2 grid-rows-2 gap-3 md:gap-4" data-reveal>
      <div className={`hp-zoom relative col-span-2 aspect-[16/10] overflow-hidden rounded-[28px] sm:col-span-1 sm:row-span-2 sm:aspect-auto ${dark ? "bg-white/5" : "bg-paper"}`}>
        <Image src={c.images[0]} alt={c.alts[0]} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
      </div>
      {[1, 2].map((i) => (
        <div key={i} className={`hp-zoom relative aspect-[4/3] overflow-hidden rounded-[22px] ${dark ? "bg-white/5" : "bg-paper"}`}>
          <Image src={c.images[i]} alt={c.alts[i]} fill sizes="(min-width: 1024px) 22vw, 50vw" className="object-cover" />
        </div>
      ))}
    </div>
  );
}

function CategorySection({ c, index }: { c: Category; index: number }) {
  const dark = c.id === "5-star";
  const flip = index % 2 === 1;
  const ask = whatsappLink(`Hi Holiday Planner, I'd like ${c.name.toLowerCase()} hotel options. City and dates: `);
  return (
    <Band tone={dark ? "ink" : index % 2 ? "wash" : "cream"} id={c.id} aria-labelledby={`${c.id}-title`} className="scroll-mt-24">
      <div className={`wrap grid items-center gap-10 py-16 md:py-24 lg:grid-cols-2 lg:gap-16 ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
        <Mosaic c={c} dark={dark} />
        <div className="flex flex-col gap-6">
          <p className={`flex items-center gap-3 text-[13px] font-semibold tracking-[0.14em] uppercase ${dark ? "text-saffron-light" : "text-saffron-deep"}`}>
            <span className="font-serif text-[15px] tracking-normal">{String(index + 1).padStart(2, "0")}</span>
            <span aria-hidden="true" className="h-px w-8 bg-current" />
            {c.stars === c.name ? c.name : <span aria-label={`${c.name} hotels`}>{c.stars}</span>}
          </p>
          <h2 id={`${c.id}-title`} className="h-section font-serif tracking-[-0.03em]">
            <span className="sr-only">{c.name} hotels: </span>
            {c.title}
          </h2>
          <p className={`max-w-[34em] text-[17px] leading-relaxed md:text-lg ${dark ? "text-[#CFC8BC]" : "text-body"}`}>{c.text}</p>
          <ul aria-label="What you usually get" className={`grid gap-x-8 border-t sm:grid-cols-2 ${dark ? "border-white/15" : "border-line-strong"}`}>
            {c.gets.map((g) => (
              <li key={g.text} className={`flex items-center gap-3 border-b py-3.5 text-[16px] ${dark ? "border-white/10 text-[#E4DED4]" : "border-line-strong text-ink"}`}>
                <g.icon aria-hidden="true" className={`size-5 shrink-0 ${dark ? "text-saffron-light" : "text-saffron-deep"}`} strokeWidth={1.7} />
                {g.text}
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-3 text-[15px]">
            <p className={`inline-flex items-start gap-2 ${dark ? "text-[#CFC8BC]" : "text-soft"}`}>
              <MapPin aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${dark ? "text-saffron-light" : "text-saffron-deep"}`} strokeWidth={2} />
              {c.where}
            </p>
            <ul aria-label="Good for" className="flex flex-wrap gap-2">
              {c.goodFor.map((g) => (
                <li key={g} className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${dark ? "bg-white/10 text-white ring-1 ring-white/15" : "bg-white text-ink ring-1 ring-line"}`}>
                  {g}
                </li>
              ))}
            </ul>
          </div>
          <a href={ask} data-service="package" data-package-name={`Hotel: ${c.name}`} className={`${dark ? btn.saffron : btn.dark} self-start`}>
            <ChatIcon /> Get {c.name.toLowerCase()} hotel options
          </a>
        </div>
      </div>
    </Band>
  );
}

export default function HotelBookingPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <JsonLd data={faqJsonLd} />
      <PageIntro
        next="cream"
        crumbs={[{ name: "Hotel booking", href: "/hotel-booking" }]}
        eyebrow="Budget to 5-star · resorts"
        title="Hotels for every kind of trip."
        image={IMG("hero")}
        lead={<p>From clean budget rooms near the temple to sea-facing resorts. Tell us your dates and budget, and we send hotel options with photos and one clear price on WhatsApp.</p>}
        actions={
          <a href={whatsappLink("Hi Holiday Planner, I need a hotel. City and dates: ")} data-service="package" data-package-name="Hotel booking" className={btn.saffron}>
            <ChatIcon /> Get hotel options
          </a>
        }
      />

      {/* The five kinds of stay, as an index that jumps to each one. */}
      <Band tone="cream" aria-labelledby="kinds">
        <div className="wrap flex flex-col gap-8 pt-12 pb-4 md:pt-16">
          <h2 id="kinds" className="sr-only">
            Kinds of hotel
          </h2>
          <ol className="grid grid-cols-2 border-t-2 border-ink lg:grid-cols-5 lg:border-b-2">
            {CATEGORIES.map((c, i) => (
              <li key={c.id} className="border-b border-line-strong odd:border-r lg:border-r lg:border-b-0 lg:last:border-r-0">
                <a href={`#${c.id}`} className="group flex h-full flex-col gap-2 px-4 py-6 lg:px-6">
                  <span className="font-serif text-[13px] text-saffron-deep">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[22px] font-semibold tracking-[-0.02em] group-hover:text-saffron-deep">{c.name}</span>
                  <span className="text-[14px] leading-snug text-soft">{c.title}</span>
                  <ArrowDown aria-hidden="true" className="mt-auto size-4 text-soft transition-transform group-hover:translate-y-1 group-hover:text-ink" />
                </a>
              </li>
            ))}
          </ol>
          <p className="inline-flex items-start gap-2 text-[14px] text-soft">
            <ImageIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} />
            Photos show the style of room and setting in each category. For your trip we send real photos of the hotels we suggest.
          </p>
        </div>
      </Band>

      {CATEGORIES.map((c, i) => (
        <CategorySection key={c.id} c={c} index={i} />
      ))}

      {/* What each kind usually has, side by side. */}
      <Band tone="cream" aria-labelledby="compare">
        <div className="wrap flex flex-col gap-10 py-16 md:py-24">
          <SectionHead id="compare" eyebrow="Compare" icon={Hotel} title="What each kind usually has" lead="A rough guide. With every option we send, we tell you exactly what that hotel includes." />
          <div className="min-w-0 overflow-x-auto" tabIndex={0} role="region" aria-label="Hotel kinds compared">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-ink text-[13px] text-soft">
                  <th scope="col" className="py-3 pr-4 font-medium">
                    Usually included
                  </th>
                  {CATEGORIES.map((c) => (
                    <th key={c.id} scope="col" className="px-3 py-3 text-center text-[15px] font-semibold text-ink">
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MATRIX.map((row) => (
                  <tr key={row.feature} className="border-b border-line-strong">
                    <th scope="row" className="py-4 pr-4 text-[16px] font-medium">
                      {row.feature}
                    </th>
                    {row.has.map((h, i) => (
                      <td key={i} className="px-3 py-4 text-center">
                        <span
                          className={`inline-flex min-w-14 justify-center rounded-full px-2.5 py-1 text-[13px] font-semibold ${
                            h === "yes" ? "bg-ink text-white" : h === "most" ? "bg-saffron-wash text-saffron-deep" : h === "some" ? "bg-paper text-body" : "text-soft"
                          }`}
                        >
                          {HAS_LABEL[h]}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Band>

      <Band tone="wash" aria-labelledby="hotel-how">
        <div className="wrap flex flex-col gap-12 py-16 md:py-24">
          <SectionHead id="hotel-how" eyebrow="3 simple steps" icon={ShieldCheck} title="How hotel booking works" lead="We only book hotels we have seen ourselves, and you see their names before you pay." />
          <Stepper steps={STEPS} label="How hotel booking works" />
        </div>
      </Band>

      <Band tone="cream" aria-labelledby="hotel-faq">
        <div className="wrap grid gap-10 py-16 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)] md:gap-20 md:py-24">
          <div className="flex flex-col gap-6 md:sticky md:top-28 md:self-start">
            <SectionHead id="hotel-faq" eyebrow="FAQ" icon={BedDouble} title="Hotel questions" />
            <a href={whatsappLink("Hi Holiday Planner, I need a hotel. City and dates: ")} data-service="package" data-package-name="Hotel booking" className={`${btn.dark} self-start`}>
              <ChatIcon /> Ask on WhatsApp
            </a>
          </div>
          <div className="border-t-2 border-ink">
            {FAQS.map((f, i) => (
              <FaqItem key={f.q} q={f.q} a={f.a} open={i === 0} name="hotel-faq" n={i + 1} />
            ))}
          </div>
        </div>
      </Band>
    </>
  );
}
