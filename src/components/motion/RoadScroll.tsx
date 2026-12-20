import type { CSSProperties } from "react";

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

/**
 * The winding road over the five trip steps (computers and tablets). As the section scrolls into view
 * the road draws itself, a car drives along it and each numbered stop pops up as the car reaches it.
 * Pure CSS (scroll-driven animations in site.css); still and complete where that isn't supported.
 * Decorative: the steps themselves are the list below it.
 */
export default function RoadScroll() {
  return (
    <div className="hp-road hidden md:block">
      <svg viewBox="0 0 1200 200" className="h-auto w-full overflow-visible" aria-hidden="true" focusable="false">
        {/* The road still to come, faint. */}
        <path d={ROAD} fill="none" stroke="var(--color-ink)" strokeOpacity="0.1" strokeWidth="26" strokeLinecap="round" />
        {/* The road driven so far. */}
        <path className="hp-road-draw" pathLength={1} d={ROAD} fill="none" stroke="var(--color-ink)" strokeWidth="26" strokeLinecap="round" />
        <path d={ROAD} fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.5" strokeDasharray="14 14" className="hp-road-dash" />
        {STOPS.map(([x, y], i) => {
          // The stop pops up as the car reaches it (the car drives the road over cover 15% → cover 55%).
          const at = 15 + (x / 1200) * 40;
          return (
            <g
              key={x}
              className="hp-road-stop"
              style={{ animationRange: `cover ${(at - 3).toFixed(1)}% cover ${at.toFixed(1)}%` } as CSSProperties}
            >
              <circle cx={x} cy={y} r="27" fill="var(--color-saffron)" stroke="var(--color-saffron-wash)" strokeWidth="6" />
              <text x={x} y={y + 8} textAnchor="middle" fontSize="24" fontWeight="700" fill="#fff" fontFamily="var(--font-serif)">
                {i + 1}
              </text>
            </g>
          );
        })}
        <g className="hp-road-car" style={{ offsetPath: `path("${ROAD}")` }}>
          <g transform="translate(-16 -10)">
            <rect x="0" y="3" width="32" height="14" rx="5" fill="var(--color-saffron)" />
            <rect x="7" y="0" width="16" height="8" rx="3" fill="var(--color-saffron-light)" />
            <circle cx="8" cy="18" r="3.5" fill="#fff" />
            <circle cx="24" cy="18" r="3.5" fill="#fff" />
          </g>
        </g>
      </svg>
    </div>
  );
}

/** Phones: the road down the left side of the steps fills in as you scroll. */
export function ScrollLine() {
  return (
    <span aria-hidden="true" className="absolute top-2 bottom-2 left-[19px] w-[6px] overflow-hidden rounded-full bg-ink/10 md:hidden">
      <span className="hp-road-line absolute inset-0 rounded-full bg-ink" />
    </span>
  );
}
