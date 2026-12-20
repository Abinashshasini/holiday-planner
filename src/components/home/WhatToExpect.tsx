import {
  Car,
  FileCheck2,
  Gift,
  Headset,
  Plane,
  Route,
  type LucideIcon,
} from "lucide-react";
import { Band } from "@/components/site/Band";
import { SectionHead } from "@/components/site/ui";
import RoadScroll, { ScrollLine } from "@/components/motion/RoadScroll";

/**
 * "How it works": three booking steps, then five trip steps drawn on a winding road that draws itself
 * as you scroll (RoadScroll, decorative), with the real content in ordered lists. On phones the road
 * runs down the left side and fills in as you scroll.
 */

type Step = { title: string; text: string; icon: LucideIcon; items?: string[] };

const STEPS: Step[] = [
  {
    title: "Your vouchers on WhatsApp",
    text: "As soon as you confirm, we send your tour confirmation voucher and your hotel confirmation voucher.",
    icon: FileCheck2,
    items: ["Tour voucher", "Hotel voucher"],
  },
  {
    title: "Driver details a day before",
    text: "One day before you arrive, you get your driver's name and number, and the car and its number.",
    icon: Car,
  },
  {
    title: "We meet you on arrival",
    text: "Your driver receives you at the airport or railway station with a welcome.",
    icon: Plane,
    items: ["Flower bouquet", "Welcome drink"],
  },
  {
    title: "A welcome kit in the car",
    text: "Small things that make the first day easier.",
    icon: Gift,
    items: [
      "2 × 500 ml water",
      "Tissues",
      "Jagannath photo",
      "Photos of your places",
    ],
  },
  {
    title: "One number, the whole trip",
    text: "Our team stays one call or WhatsApp away from the first day to the last.",
    icon: Headset,
  },
];

/** Booking itself: three quick steps, shown above the trip steps. */
const BOOKING = [
  {
    big: "2 min",
    title: "Tell us your plan",
    text: "A short call or WhatsApp: dates, number of people, where you want to go.",
  },
  {
    big: "1 hour",
    title: "Get one clear price",
    text: "A day-by-day plan with hotels named and one total price. Change anything you like.",
  },
  {
    big: "10%",
    title: "Pay to confirm",
    text: "Pay the advance by UPI after you approve the plan; the rest closer to your travel date.",
  },
];

export default function WhatToExpect() {
  return (
    <Band tone="wash" aria-labelledby="expect-title">
      <div className="wrap flex flex-col gap-12 py-16 md:py-24">
        <SectionHead
          id="expect-title"
          eyebrow="How it works"
          icon={Route}
          title="From first call to last day"
          lead="Booking takes three steps. After that, here is everything we take care of on the trip."
        />

        {/* Booking: three giant numerals between hairlines, no boxes. */}
        <ol aria-label="Booking" className="grid border-t-2 border-ink md:grid-cols-3">
          {BOOKING.map((b, i) => (
            <li
              key={b.title}
              data-reveal
              style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
              className="flex items-start gap-6 border-b border-[#e8cfae] py-8 md:flex-col md:gap-5 md:border-b-0 md:py-10 md:pr-10 md:not-first:border-l md:not-first:pl-10"
            >
              <span aria-hidden="true" className="w-[1.4em] shrink-0 font-serif text-[clamp(3.5rem,7vw,6.5rem)] leading-[0.8] tracking-[-0.06em] text-saffron md:w-auto">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex flex-col gap-2">
                <span className="text-[13px] font-semibold tracking-[0.14em] text-saffron-deep uppercase">{b.big}</span>
                <span className="text-[22px] leading-tight font-semibold tracking-[-0.02em]">{b.title}</span>
                <span className="text-[16px] leading-relaxed text-body">{b.text}</span>
              </span>
            </li>
          ))}
        </ol>

        <h3 className="-mb-2 flex items-center gap-4 pt-6 text-[13px] font-semibold tracking-[0.14em] text-saffron-deep uppercase">
          On your trip
          <span aria-hidden="true" className="h-px flex-1 bg-[#e8cfae]" />
        </h3>

        <RoadScroll />

        {/* Trip steps: open columns under the road, no card boxes. */}
        <ol className="relative grid gap-8 md:-mt-2 md:grid-cols-5 md:gap-8">
          {/* Phones: the road runs down the left side instead. */}
          <ScrollLine />
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              data-reveal
              style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
              className="relative flex gap-5 md:flex-col md:gap-0"
            >
              <span
                aria-hidden="true"
                className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border-4 border-saffron-wash bg-saffron font-serif text-lg font-semibold text-white md:hidden"
              >
                {i + 1}
              </span>
              <div className="flex flex-1 flex-col gap-3">
                <span className="hidden size-14 place-items-center rounded-full border border-[#e3c49c] text-saffron-deep md:grid" aria-hidden="true">
                  <s.icon className="size-6" strokeWidth={1.5} />
                </span>
                <h3 className="text-[19px] leading-snug font-semibold tracking-[-0.015em] md:mt-2">
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.title}
                </h3>
                <p className="text-[15px] leading-relaxed text-body">{s.text}</p>
                {s.items ? (
                  <ul className="flex flex-col gap-1.5 border-t border-[#e8cfae] pt-3 text-[14px] text-soft">
                    {s.items.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-saffron" />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Band>
  );
}
