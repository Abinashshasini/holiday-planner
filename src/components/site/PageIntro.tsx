import Image from "next/image";
import Link from "next/link";
import { SITE_URL } from "./data";
import { Divider, TONES, type Tone } from "./Band";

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
  children?: React.ReactNode;
}) {
  if (!image) {
    return (
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 pt-6 pb-10 md:px-6 md:pt-8 md:pb-12">
        <JsonLd data={breadcrumbJsonLd(crumbs)} />
        <Breadcrumb crumbs={crumbs} onPhoto={false} />
        <header className="flex max-w-[48rem] flex-col gap-3">
          {eyebrow ? <p className="text-sm font-semibold tracking-[0.06em] text-saffron-deep uppercase">{eyebrow}</p> : null}
          <h1 className="font-serif text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.06] font-medium tracking-[-0.02em]">{title}</h1>
          {lead ? <div className="text-lg text-body md:text-[19px]">{lead}</div> : null}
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
        <Image src={image} alt="" fill preload fetchPriority="high" sizes="100vw" className="hp-kenburns -z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(20_18_15/0.55)_0%,rgb(20_18_15/0.2)_38%,rgb(20_18_15/0.85)_100%)]" />
        <div className="mx-auto flex min-h-[560px] max-w-[1200px] flex-col justify-between gap-10 px-5 pt-[116px] pb-[88px] md:min-h-[640px] md:px-6 md:pt-[104px] md:pb-[128px]">
          <Breadcrumb crumbs={crumbs} onPhoto />
          <header className="flex max-w-[50rem] flex-col gap-4">
            {eyebrow ? (
              <p className="hp-glass self-start rounded-full px-3.5 py-1.5 text-sm font-medium">{eyebrow}</p>
            ) : null}
            <h1 id="page-title" className="font-serif text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.04] font-medium tracking-[-0.025em]">
              {title}
            </h1>
            {lead ? <div className="max-w-[38em] text-lg text-white/90 md:text-[19px]">{lead}</div> : null}
            {actions ? <div className="mt-2">{actions}</div> : null}
          </header>
        </div>
        <Divider shape="temples" color={TONES[next]} />
      </section>
      {children}
    </>
  );
}
