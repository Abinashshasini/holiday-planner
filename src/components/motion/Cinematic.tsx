"use client";

/**
 * Larger, scroll-driven homepage moments (Motion). Each one is decorative on top of real HTML content,
 * animates only movement and opacity (no layout shift), and renders still and complete when the visitor
 * has "reduce motion" switched on.
 */

import { LazyMotion, m, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";

const loadFeatures = () => import("./features").then((r) => r.default);
const EASE = [0.2, 0.7, 0.2, 1] as const;

/** Hero text drifts up and fades as the page starts to scroll, so the next section takes over. */
export function HeroFade({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, -90]);
  const opacity = useTransform(scrollY, [0, 450], [1, 0]);
  return (
    <LazyMotion features={loadFeatures} strict>
      <m.div className={className} style={reduce ? undefined : { y, opacity }}>
        {children}
      </m.div>
    </LazyMotion>
  );
}

function Word({ word, i, n, progress }: { word: string; i: number; n: number; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [i / n, (i + 1) / n], [0.16, 1]);
  return (
    <m.span style={{ opacity }} className="inline">
      {word}{" "}
    </m.span>
  );
}

/** A big statement whose words light up one by one as you scroll past it. */
export function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = text.split(" ");
  if (reduce) return <p className={className}>{text}</p>;
  return (
    <LazyMotion features={loadFeatures} strict>
      <p ref={ref} className={className} aria-label={text}>
        <span aria-hidden="true">
          {words.map((w, i) => (
            <Word key={`${w}-${i}`} word={w} i={i} n={words.length} progress={scrollYProgress} />
          ))}
        </span>
      </p>
    </LazyMotion>
  );
}

/** A photo unveiled with a wipe from the bottom as it scrolls into view. */
export function ClipReveal({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <LazyMotion features={loadFeatures} strict>
      <m.div
        className={className}
        initial={reduce ? false : { clipPath: "inset(18% 0% 0% 0% round 0px)", scale: 1.08 }}
        whileInView={{ clipPath: "inset(0% 0% 0% 0% round 0px)", scale: 1 }}
        viewport={{ once: true, margin: "0px 0px -8% 0px" }}
        transition={{ duration: 1.1, ease: EASE }}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}

/** A button that leans towards the mouse pointer (computers only). */
export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 250, damping: 18 });
  const y = useSpring(my, { stiffness: 250, damping: 18 });
  return (
    <LazyMotion features={loadFeatures} strict>
      <m.span
        className={`inline-flex ${className ?? ""}`}
        style={reduce ? undefined : { x, y }}
        onPointerMove={(e) => {
          if (reduce || e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left - r.width / 2) * 0.25);
          my.set((e.clientY - r.top - r.height / 2) * 0.35);
        }}
        onPointerLeave={() => {
          mx.set(0);
          my.set(0);
        }}
      >
        {children}
      </m.span>
    </LazyMotion>
  );
}

/** A photo that drifts and settles inside its frame as the page scrolls past it. Fill its parent. */
export function ParallaxImage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.16, 1.1, 1.16]);
  return (
    <LazyMotion features={loadFeatures} strict>
      <div ref={ref} className="absolute inset-0 overflow-hidden">
        <m.div className="absolute inset-0" style={reduce ? undefined : { y, scale }}>
          {children}
        </m.div>
      </div>
    </LazyMotion>
  );
}

function MarqueeRow({ text, progress, from, to, outline }: { text: string; progress: MotionValue<number>; from: string; to: string; outline?: boolean }) {
  const x = useTransform(progress, [0, 1], [from, to]);
  return (
    <m.p
      style={outline ? { x, color: "transparent", WebkitTextStroke: "1.5px #c8641e" } : { x }}
      className="whitespace-nowrap text-[clamp(3.5rem,11vw,9.5rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-ink"
    >
      {text}
    </m.p>
  );
}

/** Two rows of huge place names that slide in opposite directions as you scroll. Decorative only. */
export function ScrollMarquee({ words, background }: { words: string[]; background?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const line = Array.from({ length: 3 }, () => words.join(" · ")).join(" · ");
  return (
    <LazyMotion features={loadFeatures} strict>
      <div ref={ref} aria-hidden="true" className="flex flex-col gap-1 overflow-hidden bg-cream py-10 select-none md:py-16" style={background ? { background } : undefined}>
        {reduce ? (
          <p className="truncate px-5 text-[clamp(3rem,9vw,7rem)] font-extrabold tracking-[-0.04em]">{words.join(" · ")}</p>
        ) : (
          <>
            <MarqueeRow text={line} progress={scrollYProgress} from="-5%" to="-45%" />
            <MarqueeRow text={line} progress={scrollYProgress} from="-50%" to="-10%" outline />
          </>
        )}
      </div>
    </LazyMotion>
  );
}
