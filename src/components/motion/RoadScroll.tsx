"use client";

import {
  LazyMotion,
  m,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRef } from "react";

const loadFeatures = () => import("./features").then((r) => r.default);

// Stops along the road in a 1200 × 200 box, one per step column.
const STOPS = [
  [120, 58],
  [360, 142],
  [600, 58],
  [840, 142],
  [1080, 58],
] as const;
const ROAD =
  "M0 100 C 60 100 60 58 120 58 S 240 142 360 142 S 480 58 600 58 S 720 142 840 142 S 960 58 1080 58 S 1160 100 1200 100";

function Stop({
  x,
  y,
  n,
  progress,
}: {
  x: number;
  y: number;
  n: number;
  progress: MotionValue<number>;
}) {
  const at = x / 1200;
  const scale = useTransform(progress, [at - 0.06, at], [0.4, 1]);
  const opacity = useTransform(progress, [at - 0.06, at - 0.02], [0.25, 1]);
  return (
    <m.g
      style={{
        scale,
        opacity,
        transformOrigin: `${x}px ${y}px`,
        transformBox: "view-box",
      }}
    >
      <circle
        cx={x}
        cy={y}
        r="27"
        fill="var(--color-saffron)"
        stroke="var(--color-cream)"
        strokeWidth="6"
      />
      <text
        x={x}
        y={y + 8}
        textAnchor="middle"
        fontSize="24"
        fontWeight="600"
        fill="#fff"
        fontFamily="var(--font-serif)"
      >
        {n}
      </text>
    </m.g>
  );
}

/**
 * The winding road over the five trip steps (computers and tablets). As the section scrolls into view
 * the road draws itself, the car drives along it and each numbered stop pops up when the car reaches
 * it. Decorative; the steps themselves are the list below it. Still and complete with reduced motion.
 */
export default function RoadScroll() {
  const ref = useRef<HTMLDivElement>(null);
  const roadRef = useRef<SVGPathElement>(null);
  const carRef = useRef<SVGGElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 90%", "end 40%"],
  });
  const progress = useTransform(scrollYProgress, [0, 1], [0.02, 1]);

  useMotionValueEvent(progress, "change", (v) => {
    const road = roadRef.current;
    const car = carRef.current;
    if (!road || !car) return;
    const len = road.getTotalLength();
    const p = road.getPointAtLength(len * v);
    const q = road.getPointAtLength(Math.min(len, len * v + 1));
    const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
    car.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${angle})`);
  });

  if (reduce) {
    return (
      <svg
        viewBox="0 0 1200 200"
        className="hidden h-auto w-full md:block"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d={ROAD}
          fill="none"
          stroke="var(--color-ink)"
          strokeWidth="26"
          strokeLinecap="round"
        />
        <path
          d={ROAD}
          fill="none"
          stroke="#fff"
          strokeWidth="2.5"
          strokeDasharray="14 14"
        />
        {STOPS.map(([x, y], i) => (
          <g key={x}>
            <circle
              cx={x}
              cy={y}
              r="27"
              fill="var(--color-saffron)"
              stroke="var(--color-cream)"
              strokeWidth="6"
            />
            <text
              x={x}
              y={y + 8}
              textAnchor="middle"
              fontSize="24"
              fontWeight="600"
              fill="#fff"
              fontFamily="var(--font-serif)"
            >
              {i + 1}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  return (
    <LazyMotion features={loadFeatures} strict>
      <div ref={ref} className="hidden md:block">
        <svg
          viewBox="0 0 1200 200"
          className="h-auto w-full"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <mask
              id="hp-road-mask"
              maskUnits="userSpaceOnUse"
              x="-20"
              y="0"
              width="1240"
              height="200"
            >
              <m.path
                d={ROAD}
                fill="none"
                stroke="#fff"
                strokeWidth="34"
                strokeLinecap="round"
                style={{ pathLength: progress }}
              />
            </mask>
          </defs>
          {/* The road still to come, faint. */}
          <path
            ref={roadRef}
            d={ROAD}
            fill="none"
            stroke="var(--color-ink)"
            strokeOpacity="0.1"
            strokeWidth="26"
            strokeLinecap="round"
          />
          {/* The road driven so far. */}
          <g mask="url(#hp-road-mask)">
            <path
              d={ROAD}
              fill="none"
              stroke="var(--color-ink)"
              strokeWidth="26"
              strokeLinecap="round"
            />
            <path
              d={ROAD}
              fill="none"
              stroke="#fff"
              strokeWidth="2.5"
              strokeDasharray="14 14"
              className="hp-road-dash"
            />
          </g>
          {STOPS.map(([x, y], i) => (
            <Stop key={x} x={x} y={y} n={i + 1} progress={progress} />
          ))}
          <g ref={carRef} transform="translate(24 96)">
            <g transform="translate(-16 -10)">
              <rect
                x="0"
                y="3"
                width="32"
                height="14"
                rx="5"
                fill="var(--color-saffron)"
              />
              <rect
                x="7"
                y="0"
                width="16"
                height="8"
                rx="3"
                fill="var(--color-saffron-light)"
              />
              <circle cx="8" cy="18" r="3.5" fill="#fff" />
              <circle cx="24" cy="18" r="3.5" fill="#fff" />
            </g>
          </g>
        </svg>
      </div>
    </LazyMotion>
  );
}

/** Phones: the road down the left side of the steps fills in as you scroll. */
export function ScrollLine() {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 75%", "end 55%"],
  });
  return (
    <LazyMotion features={loadFeatures} strict>
      <span
        ref={ref}
        aria-hidden="true"
        className="absolute top-2 bottom-2 left-[19px] w-[6px] overflow-hidden rounded-full bg-ink/10 md:hidden"
      >
        <m.span
          className="absolute inset-0 origin-top rounded-full bg-ink"
          style={reduce ? undefined : { scaleY: scrollYProgress }}
        />
      </span>
    </LazyMotion>
  );
}
