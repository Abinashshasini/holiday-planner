import { Car, FileCheck2, Gift, Headset, Plane, type LucideIcon } from "lucide-react";
import { Band } from "@/components/site/Band";

/**
 * "What to expect on your trip": five steps from booking to the end of the trip, drawn on a winding road
 * (SVG, decorative) with the real content in an ordered list. On phones the road runs down the left side.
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
    items: ["2 × 500 ml water", "Tissues", "Jagannath photo", "Photos of your places"],
  },
  {
    title: "One number, the whole trip",
    text: "Our team stays one call or WhatsApp away from the first day to the last.",
    icon: Headset,
  },
];

// Stops along the road in a 1200 × 200 box, one per column.
const STOPS = [
  [120, 58],
  [360, 142],
  [600, 58],
  [840, 142],
  [1080, 58],
] as const;
const ROAD = "M0 100 C 60 100 60 58 120 58 S 240 142 360 142 S 480 58 600 58 S 720 142 840 142 S 960 58 1080 58 S 1160 100 1200 100";

function RoadSvg() {
  return (
    <svg viewBox="0 0 1200 200" className="hidden h-auto w-full md:block" aria-hidden="true" focusable="false">
      <path id="hp-road" d={ROAD} fill="none" stroke="var(--color-ink)" strokeWidth="26" strokeLinecap="round" />
      <path d={ROAD} fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="14 14" className="hp-road-dash" />
      {/* A small car driving along the road (hidden when reduced motion is on). */}
      <g className="hp-road-car">
        <g transform="translate(-14 -9)">
          <rect x="0" y="3" width="28" height="12" rx="4" fill="var(--color-saffron)" />
          <rect x="6" y="0" width="14" height="7" rx="2.5" fill="var(--color-saffron-light)" />
          <circle cx="7" cy="16" r="3" fill="#fff" />
          <circle cx="21" cy="16" r="3" fill="#fff" />
        </g>
        <animateMotion dur="14s" repeatCount="indefinite" rotate="auto">
          <mpath href="#hp-road" />
        </animateMotion>
      </g>
      {STOPS.map(([x, y], i) => (
        <g key={x}>
          <circle cx={x} cy={y} r="27" fill="var(--color-saffron)" stroke="var(--color-cream)" strokeWidth="6" />
          <text x={x} y={y + 8} textAnchor="middle" fontSize="24" fontWeight="600" fill="#fff" fontFamily="var(--font-serif)">
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function WhatToExpect() {
  return (
    <Band tone="cream" next="wash" shape="wave" aria-labelledby="expect-title">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-16 md:px-6 md:py-[72px]">
        <div className="flex max-w-[44rem] flex-col gap-2">
          <h2 id="expect-title" className="font-serif text-[34px] font-medium">
            What to expect on your trip
          </h2>
          <p className="text-soft">From the moment you book to the day you leave, here is what we take care of.</p>
        </div>

        <RoadSvg />

        <ol className="relative grid gap-6 md:-mt-2 md:grid-cols-5 md:gap-4">
          {/* Phones: the road runs down the left side instead. */}
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[19px] w-[6px] rounded-full bg-ink md:hidden" />
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative flex gap-4 pl-0 md:flex-col md:gap-0">
              <span
                aria-hidden="true"
                className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border-4 border-cream bg-saffron font-serif text-lg font-semibold text-white md:hidden"
              >
                {i + 1}
              </span>
              <div className="flex flex-1 flex-col gap-3 rounded-[20px] border border-line bg-white p-5">
                <span className="grid size-10 place-items-center rounded-xl bg-saffron-wash text-saffron-deep" aria-hidden="true">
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
                      <li key={item} className="rounded-full border border-line bg-cream px-2.5 py-1 text-[13px]">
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
