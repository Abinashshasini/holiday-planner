/** Small trust signals with line icons, used in the pop-ups and the "Plan my trip" section. */

import { reviewCount } from "./text";

export type Rating = { value: number; count?: number };

type P = { className?: string };
const base = "shrink-0";

export function StarIcon({ className = "size-4" }: P) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={`${base} ${className}`}
    >
      <path
        fill="#E8A35C"
        d="M10 1.8l2.47 5.18 5.68.66-4.2 3.9 1.12 5.62L10 14.36l-5.07 2.8 1.12-5.62-4.2-3.9 5.68-.66z"
      />
    </svg>
  );
}

export function ClockIcon({ className = "size-4" }: P) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      aria-hidden="true"
      className={`${base} ${className}`}
    >
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 5.8V10l2.8 1.8" />
    </svg>
  );
}

export function ShieldIcon({ className = "size-4" }: P) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`${base} ${className}`}
    >
      <path d="M10 2.2l6 2.3v4.6c0 3.9-2.6 6.7-6 8.4-3.4-1.7-6-4.5-6-8.4V4.5z" />
      <path d="M7.2 10.1l2 2 3.7-4" />
    </svg>
  );
}

export function CheckIcon({ className = "size-4" }: P) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={`${base} ${className}`}
    >
      <circle cx="10" cy="10" r="9" fill="#1B1A17" />
      <path
        d="M6 10.3l2.6 2.6L14 7.4"
        fill="none"
        stroke="#fff"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** "★ 4.9 on Google (100+ reviews) · Reply within 1 hour · Pay only after you confirm" */
export function TrustRow({
  rating,
  className = "",
}: {
  rating?: Rating;
  className?: string;
}) {
  const r = rating ?? { value: 4.9, count: 100 };
  return (
    <ul
      className={`flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] font-medium text-soft ${className}`}
    >
      <li className="flex items-center gap-1.5">
        <StarIcon />
        <span>
          <span className="text-ink">{r.value.toFixed(1)}</span> on Google
          {r.count ? ` (${reviewCount(r.count)} reviews)` : ""}
        </span>
      </li>
      <li className="flex items-center gap-1.5">
        <ClockIcon />
        Reply within 1 hour
      </li>
      <li className="flex items-center gap-1.5">
        <ShieldIcon />
        Pay only after you confirm
      </li>
    </ul>
  );
}

/**
 * Illustration for the "Plan my trip" section: a phone showing the WhatsApp reply a traveller gets
 * (day-by-day plan and one price). Decorative.
 */
export function PlanPreview({ className = "" }: P) {
  return (
    <svg viewBox="0 0 260 300" aria-hidden="true" className={className}>
      <defs>
        <filter id="pp-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="10"
            stdDeviation="12"
            floodColor="#1B1A17"
            floodOpacity="0.18"
          />
        </filter>
      </defs>
      {/* sun behind the phone */}
      <circle cx="205" cy="58" r="40" fill="#E8A35C" opacity="0.35" />
      <g filter="url(#pp-shadow)">
        <rect x="38" y="14" width="184" height="276" rx="28" fill="#1B1A17" />
        <rect x="46" y="22" width="168" height="260" rx="22" fill="#EFE9DF" />
      </g>
      {/* chat header */}
      <path
        d="M46 44a22 22 0 0122-22h124a22 22 0 0122 22v12H46z"
        fill="#1F5E4B"
      />
      <circle cx="66" cy="44" r="9" fill="#F6F3EE" />
      <path d="M62 46.5l4-6 4 6z" fill="#1F5E4B" />
      <rect x="82" y="37" width="70" height="6" rx="3" fill="#F6F3EE" />
      <rect
        x="82"
        y="47"
        width="40"
        height="4"
        rx="2"
        fill="#F6F3EE"
        opacity="0.6"
      />
      {/* their message */}
      <rect x="112" y="68" width="92" height="30" rx="10" fill="#D6F0C8" />
      <rect
        x="120"
        y="76"
        width="62"
        height="5"
        rx="2.5"
        fill="#1B1A17"
        opacity="0.55"
      />
      <rect
        x="120"
        y="86"
        width="44"
        height="5"
        rx="2.5"
        fill="#1B1A17"
        opacity="0.35"
      />
      {/* our plan */}
      <rect x="56" y="108" width="130" height="118" rx="12" fill="#FFFFFF" />
      <text
        x="66"
        y="127"
        fontFamily="system-ui, sans-serif"
        fontSize="10.5"
        fontWeight="700"
        fill="#1B1A17"
      >
        Your 3-day plan
      </text>
      <g fontFamily="system-ui, sans-serif" fontSize="9.5" fill="#1B1A17">
        <circle cx="70" cy="144" r="4" fill="#E8A35C" />
        <text x="80" y="147.5">
          Day 1 · Puri darshan
        </text>
        <circle cx="70" cy="163" r="4" fill="#E8A35C" />
        <text x="80" y="166.5">
          Day 2 · Konark, beach
        </text>
        <circle cx="70" cy="182" r="4" fill="#E8A35C" />
        <text x="80" y="185.5">
          Day 3 · Chilika boat
        </text>
      </g>
      <rect x="66" y="196" width="110" height="20" rx="6" fill="#FBEBD9" />
      <text
        x="74"
        y="209.5"
        fontFamily="system-ui, sans-serif"
        fontSize="9.5"
        fontWeight="700"
        fill="#1B1A17"
      >
        One clear price ✓
      </text>
      {/* ticks */}
      <path
        d="M170 236l4 4 8-8"
        fill="none"
        stroke="#34B7F1"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M177 236l4 4 8-8"
        fill="none"
        stroke="#34B7F1"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="56"
        y="241"
        fontFamily="system-ui, sans-serif"
        fontSize="9"
        fill="#6B655C"
      >
        Usually within 1 hour
      </text>
    </svg>
  );
}
