import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { blogPosts } from "@/utils/blogPosts";
import { Band } from "@/components/site/Band";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import { formatDate } from "@/components/site/text";
import { SITE_NAME, SITE_URL, PAGE_IMAGES, ogImages } from "@/components/site/data";

export const metadata: Metadata = {
  title: "Odisha Travel Blog: Temples, Food & Tips",
  description: "Practical Odisha travel guides from a Bhubaneswar team: temple timings and dress codes, the best time to visit, what to eat, and how to plan your route.",
  alternates: { canonical: "/blog" },
  openGraph: { url: `${SITE_URL}/blog`, title: "Odisha Travel Blog | Holiday Planner", images: ogImages(PAGE_IMAGES.konark, "Konark Sun Temple") },
};

export default function BlogPage() {
  const posts = [...blogPosts].sort((a, b) => b.publishDate.localeCompare(a.publishDate));
  const [lead, ...rest] = posts;

  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${SITE_NAME} travel blog`,
    url: `${SITE_URL}/blog`,
    publisher: { "@id": `${SITE_URL}/#business` },
    blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${SITE_URL}/blog/${p.slug}`, datePublished: p.publishDate })),
  };

  return (
    <>
      <JsonLd data={blogJsonLd} />
      <PageIntro
        next="cream"
        crumbs={[{ name: "Travel blog", href: "/blog" }]}
        eyebrow="Written by our Bhubaneswar team"
        title="Odisha travel blog"
        image={PAGE_IMAGES.konark}
        lead={<p>Practical guides: temple timings and dress codes, when to go, what to eat, and how to plan your route.</p>}
      />

      {lead ? (
        <section aria-label="Latest post" className="wrap pt-6 pb-10">
          <article className="hp-lift group relative grid overflow-hidden rounded-[28px] bg-white shadow-soft ring-1 ring-line md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div className="hp-zoom relative aspect-[16/10] overflow-hidden bg-paper md:aspect-auto md:min-h-[420px]">
              <Image src={lead.image} alt="" fill sizes="(min-width: 768px) 640px, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-col gap-4 p-7 md:p-10">
              <p className="inline-flex w-fit items-center rounded-full bg-saffron-wash px-3 py-1 text-[13px] font-semibold text-saffron-deep">Latest guide</p>
              <p className="text-sm text-soft">
                {lead.category} · {lead.readTime} · <time dateTime={lead.publishDate}>{formatDate(lead.publishDate)}</time>
              </p>
              <h2 className="font-serif text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.1] font-medium tracking-[-0.03em]">
                <Link href={`/blog/${lead.slug}`} className="after:absolute after:inset-0 after:content-['']">{lead.title}</Link>
              </h2>
              <p className="text-body">{lead.excerpt}</p>
              <span aria-hidden="true" className="mt-auto inline-flex items-center gap-2 pt-2 font-semibold">
                Read the guide <span className="grid size-9 place-items-center rounded-full bg-ink text-white transition-transform group-hover:translate-x-1">→</span>
              </span>
            </div>
          </article>
        </section>
      ) : null}

      <Band tone="cream" aria-label="More posts">
        <div className="wrap pb-16 md:pb-24">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {rest.map((p) => (
            <li key={p.slug} className="flex">
              <article className="hp-lift relative flex w-full flex-col overflow-hidden rounded-[24px] bg-white shadow-soft ring-1 ring-line">
                <div className="hp-zoom relative aspect-[3/2] overflow-hidden bg-paper">
                  <Image src={p.image} alt="" fill sizes="(min-width: 1360px) 420px, (min-width: 1024px) 31vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                </div>
                <div className="flex flex-1 flex-col gap-2.5 p-6">
                  <p className="text-[13px] font-medium text-saffron-deep">
                    {p.category} · {p.readTime}
                  </p>
                  <h2 className="text-[20px] leading-snug font-semibold tracking-[-0.015em]">
                    <Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0 after:content-['']">{p.title}</Link>
                  </h2>
                  <p className="line-clamp-3 text-[15px] text-soft">{p.excerpt}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
        </div>
      </Band>
    </>
  );
}
