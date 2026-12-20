import Image from "next/image";
import Link from "next/link";
import { SITE_URL } from "./data";
import { Divider, TONES, type Tone } from "./Band";
import { FadeUp, HeroParallax, RiseLine } from "@/components/motion";
import { HeroFade, ScrollMarquee } from "@/components/motion/Cinematic";
import { ChevronRight, House } from "lucide-react";

export type Crumb = { name: string; href: string };

/** Structured data for a page's place in the site (Home › … › this page). */
export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", href: "/" }, ...crumbs].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.href === "/" ? "" : c.href}`,
    })),
  };
}

/** Renders one or more JSON-LD objects. */
export function JsonLd({ data }: { data: object | object[] }) {
  const list = Array.isArray(data) ? data : [data];
  return (
    <>
      {list.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}
    </>
  );
}

function Breadcrumb({ crumbs, onPhoto }: { crumbs: Crumb[]; onPhoto: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-sm ${onPhoto ? "text-white/80" : "text-soft"}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        <li className="flex items-center gap-1.5">
          <Link href="/" className="inline-flex items-center gap-1.5 hover:underline">
            <House aria-hidden="true" className="size-3.5" strokeWidth={2} />
            Home
          </Link>
          <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
        </li>
        {crumbs.map((c, i) =>
          i === crumbs.length - 1 ? (
            <li key={c.href} aria-current="page" className={`max-w-[60vw] truncate font-medium ${onPhoto ? "text-white" : "text-ink"}`}>{c.name}</li>
          ) : (
            <li key={c.href} className="flex items-center gap-1.5">
              <Link href={c.href} className="hover:underline">{c.name}</Link>
              <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}

/**
 * Top of an inner page: breadcrumb, small label, the page's one <h1>, a lead paragraph.
 * With `image`, it becomes a full-width photo hero (like the homepage) and the photo is
 * preloaded at high priority, because it is the page's largest paint (LCP).
 * `actions` sit inside the hero; `children` go below it.
 */
export default function PageIntro({
  crumbs,
  eyebrow,
  title,
  lead,
  image,
  actions,
  next = "cream",
  marquee,
  children,
}: {
  crumbs: Crumb[];
  eyebrow?: string;
  title: string;
  lead?: React.ReactNode;
  image?: string;
  actions?: React.ReactNode;
  /** Background of the section after the hero; the temple skyline at the hero's foot is painted in it. */
  next?: Tone;
  /** Big place or theme words that slide past under the hero as you scroll. */
  marquee?: string[];
  children?: React.ReactNode;
}) {
  if (!image) {
    return (
      <div className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_85%_0%,#fbebd9_0%,transparent_70%)]" />
      <div className="wrap flex flex-col gap-6 pt-6 pb-10 md:pt-10 md:pb-14">
        <JsonLd data={breadcrumbJsonLd(crumbs)} />
        <Breadcrumb crumbs={crumbs} onPhoto={false} />
        <header className="flex max-w-[52rem] flex-col gap-4">
          {eyebrow ? <p className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-saffron-deep uppercase"><span aria-hidden="true" className="h-px w-6 bg-current" />{eyebrow}</p> : null}
          <h1 className="font-serif text-[clamp(2.5rem,5.4vw,4.25rem)] font-medium tracking-[-0.035em]">
            <RiseLine delay={0.05}>{title}</RiseLine>
          </h1>
          {lead ? (
            <FadeUp delay={0.25}>
              <div className="text-lg text-body md:text-[19px]">{lead}</div>
            </FadeUp>
          ) : null}
        </header>
        {actions}
        {children}
      </div>
      </div>
    );
  }

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <section aria-labelledby="page-title" className="hp-photo-top relative isolate overflow-hidden bg-[#2A2722] text-white">
        <HeroParallax>
          <Image src={image} alt="" fill preload fetchPriority="high" sizes="100vw" className="hp-kenburns object-cover" />
        </HeroParallax>
        <div aria-hidden="true" className="hp-hero-shade absolute inset-0 -z-10" />
        <div className="wrap flex min-h-[540px] flex-col justify-between gap-10 pt-[124px] pb-[84px] md:min-h-[min(720px,88svh)] md:pt-[132px] md:pb-[136px]">
          <Breadcrumb crumbs={crumbs} onPhoto />
          <HeroFade>
            <header className="flex max-w-[56rem] flex-col gap-5">
              {eyebrow ? (
                <FadeUp className="self-start">
                  <p className="hp-glass inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-sm font-medium">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron-light" />
                    {eyebrow}
                  </p>
                </FadeUp>
              ) : null}
              <h1 id="page-title" className="font-serif text-[clamp(2.6rem,6.4vw,5rem)] font-medium tracking-[-0.035em] [text-shadow:0_2px_30px_rgb(0_0_0/0.25)]">
                <RiseLine delay={0.1}>{title}</RiseLine>
              </h1>
              {lead || actions ? (
                <FadeUp delay={0.35} className="flex flex-col gap-4">
                  {lead ? <div className="max-w-[38em] text-lg leading-relaxed text-white/90 md:text-xl">{lead}</div> : null}
                  {actions ? <div className="mt-2">{actions}</div> : null}
                </FadeUp>
              ) : null}
            </header>
          </HeroFade>
        </div>
        <Divider shape="temples" color={TONES[next]} />
      </section>
      {marquee?.length ? <ScrollMarquee words={marquee} background={TONES[next]} /> : null}
      {children}
    </>
  );
}
