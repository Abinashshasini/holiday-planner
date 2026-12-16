"use client";

/**
 * Motion helpers for the public site, built on the `motion` library (formerly Framer Motion).
 * Only the small "m" components plus the DOM animation features are loaded (LazyMotion), so this adds
 * roughly 20 KB compressed. Everything falls back to a still, fully visible page when the visitor has
 * "reduce motion" switched on.
 */

import {
  LazyMotion,
  m,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
} from "motion/react";
import { useRef, type CSSProperties, type ReactNode } from "react";

/** Animation features arrive in a separate small file after the page loads, so the first download stays light. */
const loadFeatures = () => import("./features").then((r) => r.default);

const EASE = [0.2, 0.7, 0.2, 1] as const;

/** The hero photo drifts down and slowly zooms as the page scrolls (parallax). */
export function HeroParallax({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, 1.16]);
  return (
    <LazyMotion features={loadFeatures} strict>
      <div
        ref={ref}
        className="absolute inset-0 -z-20 overflow-hidden"
        aria-hidden="true"
      >
        <m.div
          className="absolute inset-0"
          style={reduce ? undefined : { y, scale }}
        >
          {children}
        </m.div>
      </div>
    </LazyMotion>
  );
}

/** One line of a big headline, rising out of a mask on page load. */
export function RiseLine({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <LazyMotion features={loadFeatures} strict>
      <span className="block overflow-hidden pb-[0.08em]">
        <m.span
          className="block"
          initial={reduce ? false : { y: "105%" }}
          animate={{ y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay }}
        >
          {children}
        </m.span>
      </span>
    </LazyMotion>
  );
}

/** Fades and lifts its content in on page load (hero text, buttons). */
export function FadeUp({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <LazyMotion features={loadFeatures} strict>
      <m.div
        className={className}
        initial={reduce ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE, delay }}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}

/**
 * A section heading whose words rise in one after another as it scrolls into view.
 * Screen readers and search engines get the plain text.
 */
export function WordsUp({
  text,
  className,
  id,
}: {
  text: string;
  className?: string;
  id?: string;
}) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <LazyMotion features={loadFeatures} strict>
      <m.h2
        id={id}
        className={className}
        aria-label={text}
        initial={reduce ? false : "hidden"}
        whileInView="shown"
        viewport={{ once: true, margin: "0px 0px -12% 0px" }}
        transition={{ staggerChildren: 0.06 }}
      >
        {words.map((w, i) => (
          <span
            key={`${w}-${i}`}
            aria-hidden="true"
            className="inline-block overflow-hidden pb-[0.1em] align-bottom"
          >
            <m.span
              className="inline-block"
              variants={{
                hidden: { y: "100%", opacity: 0 },
                shown: { y: 0, opacity: 1 },
              }}
              transition={{ duration: 0.7, ease: EASE }}
            >
              {w}
            </m.span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </m.h2>
    </LazyMotion>
  );
}

/** A card that tilts gently towards the pointer (mouse and trackpad only). */
export function Tilt({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 220, damping: 20 });
  const rotateY = useSpring(ry, { stiffness: 220, damping: 20 });
  return (
    <LazyMotion features={loadFeatures} strict>
      <m.div
        className={className}
        style={
          reduce
            ? style
            : { ...style, rotateX, rotateY, transformPerspective: 900 }
        }
        onPointerMove={(e) => {
          if (reduce || e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          ry.set(((e.clientX - r.left) / r.width - 0.5) * 8);
          rx.set(-((e.clientY - r.top) / r.height - 0.5) * 8);
        }}
        onPointerLeave={() => {
          rx.set(0);
          ry.set(0);
        }}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}

/** Pops in from slightly smaller as it scrolls into view (cards in a grid). Optional stagger by index. */
export function PopIn({
  children,
  index = 0,
  className,
}: {
  children: ReactNode;
  index?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <LazyMotion features={loadFeatures} strict>
      <m.div
        className={className}
        initial={reduce ? false : { opacity: 0, y: 40, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 0.75, ease: EASE, delay: (index % 3) * 0.1 }}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}
