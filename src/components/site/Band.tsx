import type { ComponentProps } from "react";

/** Section background colours. Keep in sync with the tokens in site.css. */
export const TONES = {
  cream: "#f6f3ee",
  white: "#ffffff",
  paper: "#efe9df",
  wash: "#fbebd9",
  ink: "#1b1a17",
} as const;
export type Tone = keyof typeof TONES;

export type Shape = "temples" | "wave" | "curve" | "tilt" | "hills";

const BG: Record<Tone, string> = {
  cream: "bg-cream text-ink",
  white: "bg-white text-ink",
  paper: "bg-paper text-ink",
  wash: "bg-saffron-wash text-ink",
  ink: "bg-ink text-cream hp-on-ink",
};

/* ---------- Odisha temple skyline (rekha deula towers) ---------- */

const G = 112; // ground line in a 1440 × 130 box
function tower(x: number, w: number, h: number) {
  const b = G;
  const p = (n: number) => n.toFixed(1);
  return [
    `L${p(x)} ${p(b)}`,
    `L${p(x)} ${p(b - h * 0.5)}`,
    `C${p(x)} ${p(b - h * 0.84)} ${p(x + w * 0.16)} ${p(b - h * 0.95)} ${p(x + w * 0.36)} ${p(b - h * 0.95)}`,
    // amalaka (ribbed cap) with the kalasha finial on top
    `Q${p(x + w * 0.36)} ${p(b - h * 1.02)} ${p(x + w * 0.45)} ${p(b - h * 1.02)}`,
    `L${p(x + w * 0.5)} ${p(b - h * 1.17)} L${p(x + w * 0.55)} ${p(b - h * 1.02)}`,
    `Q${p(x + w * 0.64)} ${p(b - h * 1.02)} ${p(x + w * 0.64)} ${p(b - h * 0.95)}`,
    `C${p(x + w * 0.84)} ${p(b - h * 0.95)} ${p(x + w)} ${p(b - h * 0.84)} ${p(x + w)} ${p(b - h * 0.5)}`,
    `L${p(x + w)} ${p(b)}`,
  ].join(" ");
}
/** Pidha deula: the stepped, pyramid-roofed hall in front of a temple tower. */
function hall(x: number, w: number, h: number) {
  const steps = 4;
  const parts = [`L${x} ${G}`];
  for (let i = 0; i < steps; i++) {
    const inset = (w * 0.38 * i) / steps;
    const y = G - (h * (i + 1)) / (steps + 1);
    parts.push(`L${(x + inset).toFixed(1)} ${y.toFixed(1)}`, `L${(x + inset + w * 0.05).toFixed(1)} ${y.toFixed(1)}`);
  }
  parts.push(`L${(x + w / 2).toFixed(1)} ${(G - h).toFixed(1)}`);
  for (let i = steps - 1; i >= 0; i--) {
    const inset = (w * 0.38 * i) / steps;
    const y = G - (h * (i + 1)) / (steps + 1);
    parts.push(`L${(x + w - inset - w * 0.05).toFixed(1)} ${y.toFixed(1)}`, `L${(x + w - inset).toFixed(1)} ${y.toFixed(1)}`);
  }
  parts.push(`L${x + w} ${G}`);
  return parts.join(" ");
}

// [kind, x, width, height]: one big temple group left of centre, a smaller group right, scattered shrines.
const SKYLINE: Array<["t" | "h", number, number, number]> = [
  ["t", 80, 22, 44],
  ["h", 140, 56, 30],
  ["t", 206, 18, 32],
  ["h", 352, 70, 40],
  ["t", 424, 44, 92],
  ["t", 474, 26, 60],
  ["h", 506, 50, 30],
  ["t", 770, 18, 36],
  ["h", 930, 60, 36],
  ["t", 994, 38, 78],
  ["t", 1038, 22, 48],
  ["t", 1250, 24, 52],
  ["h", 1280, 50, 28],
];
const TEMPLES = `M0 ${G} ${SKYLINE.map(([k, x, w, h]) => (k === "t" ? tower(x, w, h) : hall(x, w, h))).join(" ")} L1440 ${G} L1440 130 L0 130 Z`;

const PATHS: Record<Exclude<Shape, "temples" | "hills">, string> = {
  wave: "M0 70 C240 120 480 122 720 82 C960 42 1200 30 1440 64 L1440 130 L0 130 Z",
  curve: "M0 130 Q720 -10 1440 130 Z",
  tilt: "M0 130 L1440 36 L1440 130 Z",
};

/**
 * Decorative SVG edge at the bottom of a section, painted in the colour of the section that follows,
 * so the two sections meet along a shape instead of a straight line.
 */
export function Divider({ shape, color }: { shape: Shape; color: string }) {
  const slice = shape === "temples";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-px leading-[0]">
      <svg
        viewBox="0 0 1440 130"
        preserveAspectRatio={slice ? "xMidYMax slice" : "none"}
        className="block h-[52px] w-full md:h-[96px]"
        fill={color}
      >
        {shape === "temples" ? <path d={TEMPLES} /> : null}
        {shape === "hills" ? (
          <>
            <path opacity="0.45" d="M0 80 C180 30 360 30 540 70 C720 110 900 40 1080 50 C1260 60 1350 90 1440 70 L1440 130 L0 130 Z" />
            <path d="M0 104 C240 70 420 72 640 98 C860 124 1080 76 1260 82 C1350 85 1400 96 1440 100 L1440 130 L0 130 Z" />
          </>
        ) : null}
        {shape !== "temples" && shape !== "hills" ? <path d={PATHS[shape]} /> : null}
      </svg>
    </div>
  );
}

/**
 * A full-width page section with a background tone. Dark (ink) sections float as rounded panels on
 * the cream page. The temple skyline is the site's one signature edge: with `next` and
 * `shape="temples"` the section ends in it, painted in the next section's colour. Other shapes are
 * kept for compatibility but draw a clean straight edge (one consistent look across the site).
 */
export function Band({
  tone,
  next,
  shape = "wave",
  className = "",
  children,
  ...rest
}: ComponentProps<"section"> & { tone: Tone; next?: Tone; shape?: Shape }) {
  const edge = next && shape === "temples";
  const panel = tone === "ink" ? "panel my-2 overflow-hidden lg:my-3" : "";
  return (
    <section {...rest} className={`relative ${BG[tone]} ${panel} ${edge ? "pb-[52px] md:pb-[96px]" : ""} ${className}`}>
      {children}
      {edge ? <Divider shape={shape} color={TONES[next]} /> : null}
    </section>
  );
}
