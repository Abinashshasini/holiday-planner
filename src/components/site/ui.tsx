/**
 * Shared building blocks for the public site: section headings, label lines, check lists, icon tiles
 * and button styles. Server components; the icons are inline SVG (lucide), so they add no JavaScript.
 */

import { Check, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Button looks. Every one is at least 48px tall (easy to tap). */
export const btn = {
  dark: "inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-ink px-7 text-[16px] font-semibold text-white transition-[background-color,box-shadow,transform] duration-300 hover:bg-black hover:shadow-[0_12px_30px_-12px_rgb(27_26_23/0.6)]",
  saffron: "inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-[#E8A35C] px-7 text-[16px] font-semibold text-ink transition-[background-color,box-shadow] duration-300 hover:bg-[#F2B872] hover:shadow-[0_12px_30px_-12px_rgb(232_163_92/0.7)]",
  light: "inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-white px-7 text-[16px] font-semibold text-ink transition-shadow duration-300 hover:shadow-[0_12px_30px_-12px_rgb(0_0_0/0.45)]",
  outline: "inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full border border-line-strong bg-white/60 px-7 text-[16px] font-semibold text-ink transition-colors duration-300 hover:border-ink hover:bg-white",
  outlineOnDark: "inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full border border-white/25 px-7 text-[16px] font-semibold text-cream transition-colors duration-300 hover:border-white/60 hover:bg-white/5",
  link: "group inline-flex items-center gap-1.5 font-semibold underline decoration-saffron-light decoration-2 underline-offset-[6px] transition-colors hover:decoration-saffron",
} as const;

/** Small uppercase label above a heading, with an icon (or a short line). */
export function Eyebrow({ icon: Icon, children, onDark = false, className = "" }: { icon?: LucideIcon; children: ReactNode; onDark?: boolean; className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.14em] uppercase ${onDark ? "text-saffron-light" : "text-saffron-deep"} ${className}`}>
      {Icon ? <Icon aria-hidden="true" className="size-4" strokeWidth={2} /> : <span aria-hidden="true" className="h-px w-6 bg-current" />}
      {children}
    </p>
  );
}

/**
 * A section's heading block: label, heading, short lead and (optionally) a link on the right.
 * `as="h1"` for a page's main heading.
 */
export function SectionHead({
  id,
  eyebrow,
  icon,
  title,
  lead,
  action,
  onDark = false,
  center = false,
  as: Tag = "h2",
  className = "",
}: {
  id?: string;
  eyebrow?: string;
  icon?: LucideIcon;
  title: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  onDark?: boolean;
  center?: boolean;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-x-10 gap-y-5 ${center ? "justify-center text-center" : ""} ${className}`}>
      <div className={`flex max-w-[46rem] flex-col gap-4 ${center ? "items-center" : ""}`}>
        {eyebrow ? (
          <Eyebrow icon={icon} onDark={onDark}>
            {eyebrow}
          </Eyebrow>
        ) : null}
        <Tag id={id} className="h-section font-serif tracking-[-0.03em]">
          {title}
        </Tag>
        {lead ? <div className={`max-w-[40rem] text-[17px] leading-relaxed md:text-lg ${onDark ? "text-[#CFC8BC]" : "text-body"}`}>{lead}</div> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/** A list of short points with round check marks. */
export function CheckList({ items, onDark = false, className = "" }: { items: ReactNode[]; onDark?: boolean; className?: string }) {
  return (
    <ul className={`flex flex-col gap-3 ${className}`}>
      {items.map((item, i) => (
        <li key={i} className={`flex items-start gap-3 text-[16px] ${onDark ? "text-[#E4DED4]" : "text-[#3F3B35]"}`}>
          <span aria-hidden="true" className={`mt-0.5 grid size-[22px] shrink-0 place-items-center rounded-full ${onDark ? "bg-saffron-light text-ink" : "bg-ink text-white"}`}>
            <Check className="size-3.5" strokeWidth={3} />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** A rounded square holding an icon. */
export function IconTile({ icon: Icon, tone = "wash", size = "md" }: { icon: LucideIcon; tone?: "wash" | "ink" | "glass" | "white"; size?: "sm" | "md" | "lg" }) {
  const tones = {
    wash: "bg-saffron-wash text-saffron-deep",
    ink: "bg-ink text-saffron-light",
    glass: "bg-white/10 text-saffron-light ring-1 ring-white/15",
    white: "bg-white text-saffron-deep ring-1 ring-line",
  };
  const sizes = { sm: "size-10 rounded-xl [&>svg]:size-5", md: "size-12 rounded-2xl [&>svg]:size-[22px]", lg: "size-14 rounded-2xl [&>svg]:size-6" };
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center ${tones[tone]} ${sizes[size]}`}>
      <Icon strokeWidth={1.8} />
    </span>
  );
}

/**
 * Steps joined by a line: across the page on computers, down the left side on phones.
 * Each step shows its icon (or its number) in a dark circle.
 */
export function Stepper({
  steps,
  label,
  cols = 3,
  className = "",
}: {
  steps: { title: ReactNode; text: ReactNode; icon?: LucideIcon }[];
  label?: string;
  cols?: 3 | 4;
  className?: string;
}) {
  // Class names are written out in full for each layout so Tailwind can find them.
  const wide = cols === 4;
  const list = wide ? "grid gap-10 lg:grid-cols-4 lg:gap-8" : "grid gap-10 md:grid-cols-3 md:gap-8";
  const item = wide ? "relative flex gap-5 lg:flex-col lg:gap-6" : "relative flex gap-5 md:flex-col md:gap-6";
  const line = wide
    ? "absolute top-16 bottom-[-2rem] left-7 border-l-2 border-dashed border-[#e0bd8f] lg:top-7 lg:right-[-1.5rem] lg:bottom-auto lg:left-20 lg:border-t-2 lg:border-l-0"
    : "absolute top-16 bottom-[-2rem] left-7 border-l-2 border-dashed border-[#e0bd8f] md:top-7 md:right-[-1.5rem] md:bottom-auto md:left-20 md:border-t-2 md:border-l-0";
  return (
    <ol aria-label={label} className={`${list} ${className}`}>
      {steps.map((s, i) => (
        <li key={i} data-reveal style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties} className={item}>
          {i < steps.length - 1 ? <span aria-hidden="true" className={line} /> : null}
          <span aria-hidden="true" className="relative grid size-14 shrink-0 place-items-center rounded-full bg-ink font-serif text-xl text-saffron-light">
            {s.icon ? <s.icon className="size-6" strokeWidth={1.7} /> : i + 1}
          </span>
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold tracking-[0.14em] text-saffron-deep uppercase">Step {String(i + 1).padStart(2, "0")}</span>
            <h3 className="text-[22px] leading-tight font-semibold tracking-[-0.02em]">{s.title}</h3>
            <p className="max-w-[30em] text-[16px] leading-relaxed text-body">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
