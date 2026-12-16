import {
  Car,
  FileCheck2,
  Gift,
  Headset,
  Plane,
  type LucideIcon,
} from "lucide-react";
import { Band } from "@/components/site/Band";
import { WordsUp } from "@/components/motion";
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
    <Band tone="wash" next="white" shape="wave" aria-labelledby="expect-title">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-16 md:px-6 md:py-[72px]">
        <div className="flex max-w-[44rem] flex-col gap-2" data-reveal>
          <WordsUp
            id="expect-title"
            className="font-serif text-[34px] font-medium"
            text="How it works, from first call to last day"
          />
          <p className="text-soft">
            Booking takes three steps. After that, here is everything we take
            care of on the trip.
          </p>
        </div>

        <ol aria-label="Booking" className="grid gap-4 md:grid-cols-3">
          {BOOKING.map((b, i) => (
            <li
              key={b.title}
              data-reveal
              style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
              className="flex items-start gap-4 rounded-[20px] bg-ink p-5 text-white"
            >
              <span className="w-[5.5rem] shrink-0 font-serif text-[28px] leading-none font-medium whitespace-nowrap text-saffron-light md:w-auto md:text-[34px]">
                {b.big}
              </span>
              <span className="flex flex-col gap-1">
                <span className="font-semibold">{b.title}</span>
                <span className="text-[15px] text-[#CFC8BC]">{b.text}</span>
              </span>
            </li>
          ))}
        </ol>

        <h3 className="-mb-2 text-lg font-semibold" data-reveal>
          On your trip
        </h3>

        <RoadScroll />

        <ol className="relative grid gap-6 md:-mt-2 md:grid-cols-5 md:gap-4">
          {/* Phones: the road runs down the left side instead. */}
          <ScrollLine />
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              data-reveal
              style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
              className="relative flex gap-4 pl-0 md:flex-col md:gap-0"
            >
              <span
                aria-hidden="true"
                className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border-4 border-cream bg-saffron font-serif text-lg font-semibold text-white md:hidden"
              >
                {i + 1}
              </span>
              <div className="flex flex-1 flex-col gap-3 rounded-[20px] border border-[#e6cfb0] bg-white p-5 shadow-[0_6px_20px_rgb(27_26_23/0.06)]">
                <span
                  className="grid size-10 place-items-center rounded-xl bg-saffron-wash text-saffron-deep"
                  aria-hidden="true"
                >
                  <s.icon className="size-5" strokeWidth={1.8} />
                </span>
                <h3 className="text-[17px] leading-snug font-semibold">
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.title}
                </h3>
                <p className="text-[15px] text-soft">{s.text}</p>
                {s.items ? (
                  <ul className="mt-auto flex flex-wrap gap-1.5">
                    {s.items.map((item) => (
                      <li
                        key={item}
                        className="rounded-full border border-line bg-cream px-2.5 py-1 text-[13px]"
                      >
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
