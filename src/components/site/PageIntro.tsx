import Image from "next/image";
import Link from "next/link";
import { SITE_URL } from "./data";
import { Divider, TONES, type Tone } from "./Band";
import { FadeUp, HeroParallax, RiseLine } from "@/components/motion";
import { HeroFade, ScrollMarquee } from "@/components/motion/Cinematic";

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
      <ol className="flex flex-wrap gap-1.5">
        <li>
          <Link href="/" className="hover:underline">Home</Link> /
        </li>
        {crumbs.map((c, i) =>
          i === crumbs.length - 1 ? (
            <li key={c.href} aria-current="page" className={onPhoto ? "text-white" : "text-ink"}>{c.name}</li>
          ) : (
            <li key={c.href}>
              <Link href={c.href} className="hover:underline">{c.name}</Link> /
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
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 pt-6 pb-10 md:px-6 md:pt-8 md:pb-12">
        <JsonLd data={breadcrumbJsonLd(crumbs)} />
        <Breadcrumb crumbs={crumbs} onPhoto={false} />
        <header className="flex max-w-[48rem] flex-col gap-3">
          {eyebrow ? <p className="text-sm font-semibold tracking-[0.06em] text-saffron-deep uppercase">{eyebrow}</p> : null}
          <h1 className="font-serif text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.06] font-medium tracking-[-0.02em]">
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
        <div className="mx-auto flex min-h-[560px] max-w-[1200px] flex-col justify-between gap-10 px-5 pt-[116px] pb-[88px] md:min-h-[640px] md:px-6 md:pt-[104px] md:pb-[128px]">
          <Breadcrumb crumbs={crumbs} onPhoto />
          <HeroFade>
            <header className="flex max-w-[50rem] flex-col gap-4">
              {eyebrow ? (
                <FadeUp className="self-start">
                  <p className="hp-glass rounded-full px-3.5 py-1.5 text-sm font-medium">{eyebrow}</p>
                </FadeUp>
              ) : null}
              <h1 id="page-title" className="font-serif text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.04] font-medium tracking-[-0.025em]">
                <RiseLine delay={0.1}>{title}</RiseLine>
              </h1>
              {lead || actions ? (
                <FadeUp delay={0.35} className="flex flex-col gap-4">
                  {lead ? <div className="max-w-[38em] text-lg text-white/90 md:text-[19px]">{lead}</div> : null}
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
