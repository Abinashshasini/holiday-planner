/**
 * Motion helpers for the public site. Server components, no JavaScript: the movement is CSS in
 * src/styles/site.css (page-load "settle", scroll-driven parallax, and the scroll reveal that
 * src/components/site/Reveal.tsx switches on). Content is always painted on the first frame, and
 * "reduce motion" turns everything off.
 */

import type { CSSProperties, ReactNode } from "react";

const delayStyle = (delay = 0): CSSProperties | undefined => (delay ? ({ "--d": `${Math.round(delay * 1000)}ms` } as CSSProperties) : undefined);

/** The hero photo drifts down and slowly zooms as the page scrolls (parallax). Decorative. */
export function HeroParallax({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 -z-20 overflow-hidden" aria-hidden="true">
      <div className="hp-parallax-hero absolute inset-0">{children}</div>
    </div>
  );
}

/** One line of a big headline that settles into place on page load (visible from the first paint). */
export function RiseLine({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <span className="hp-settle block" style={delayStyle(delay)}>
      {children}
    </span>
  );
}

/** Lifts its content into place on page load (hero text, buttons). */
export function FadeUp({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <div className={`hp-fade-up ${className}`} style={delayStyle(delay)}>
      {children}
    </div>
  );
}

/** A section heading. It rises into view as it scrolls in (Reveal.tsx gives every h2 that reveal). */
export function WordsUp({ text, className, id }: { text: string; className?: string; id?: string }) {
  return (
    <h2 id={id} className={className}>
      {text}
    </h2>
  );
}

/** A card wrapper (it used to tilt towards the pointer; now the card's own hover lift does the job). */
export function Tilt({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={style}>
      {children}
    </div>
  );
}

/** Fades and rises into view as it scrolls in, staggered by index (see Reveal.tsx). */
export function PopIn({ children, index = 0, className }: { children: ReactNode; index?: number; className?: string }) {
  return (
    <div className={className} data-reveal="" style={{ "--reveal-delay": `${(index % 3) * 90}ms` } as CSSProperties}>
      {children}
    </div>
  );
}
