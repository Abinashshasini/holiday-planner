/**
 * Larger scroll moments, in CSS only (scroll-driven animations in src/styles/site.css). Server
 * components: each one is decorative on top of real HTML, animates only transform and opacity (no
 * layout shift), and stays still and complete where the browser lacks the feature or the visitor has
 * "reduce motion" switched on.
 */

import type { CSSProperties, ReactNode } from "react";

/** Hero text drifts up and fades as the page starts to scroll, so the next section takes over. */
export function HeroFade({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`hp-hero-fade ${className}`}>{children}</div>;
}

/** A big statement whose words light up one by one as you scroll past it. */
export function ScrollWords({ text, className = "" }: { text: string; className?: string }) {
  const words = text.split(" ");
  const n = words.length;
  // Each word lights up over its own slice of the scroll (from 10% to 55% of the way through).
  const at = (i: number) => `${(10 + (45 * i) / n).toFixed(1)}%`;
  return (
    <p className={`hp-words-lit ${className}`}>
      <span>
        {words.map((w, i) => (
          <span key={`${w}-${i}`} style={{ "--a": at(i), "--b": at(i + 1) } as CSSProperties}>
            {w}
            {i < n - 1 ? " " : null}
          </span>
        ))}
      </span>
    </p>
  );
}

/** A photo wrapper (the scroll reveal in Reveal.tsx unveils the photo inside). */
export function ClipReveal({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

/** A button wrapper (it used to follow the pointer). Kept so layouts stay the same. */
export function Magnetic({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`inline-flex ${className}`}>{children}</span>;
}

/** A photo that drifts gently inside its frame as the page scrolls past. Fills its parent. */
export function ParallaxImage({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="hp-parallax absolute inset-0">{children}</div>
    </div>
  );
}

/** Two rows of huge place names that slide in opposite directions as you scroll. Decorative only. */
export function ScrollMarquee({ words, background }: { words: string[]; background?: string }) {
  const line = Array.from({ length: 3 }, () => words.join(" · ")).join(" · ");
  const row = "hp-marquee-row whitespace-nowrap text-[clamp(3.5rem,11vw,9.5rem)] leading-[0.95] font-bold tracking-[-0.04em]";
  return (
    <div
      aria-hidden="true"
      className="hp-marquee flex flex-col gap-1 overflow-hidden bg-cream py-10 select-none md:py-16"
      style={background ? { background } : undefined}
    >
      <p className={`${row} -translate-x-[5%] text-ink`}>{line}</p>
      <p className={`${row} -translate-x-[50%] text-transparent [-webkit-text-stroke:1.5px_#c8641e]`}>{line}</p>
    </div>
  );
}
