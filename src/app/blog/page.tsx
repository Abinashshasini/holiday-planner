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
        <section aria-label="Latest post" className="mx-auto max-w-[1200px] px-5 pt-6 pb-10 md:px-6">
          <article className="hp-lift relative grid overflow-hidden rounded-[24px] border border-line bg-white md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div className="hp-zoom relative aspect-[16/10] overflow-hidden bg-paper md:aspect-auto md:min-h-[340px]">
              <Image src={lead.image} alt="" fill sizes="(min-width: 768px) 640px, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-col gap-3 p-6 md:p-8">
              <p className="text-sm text-soft">
                {lead.category} · {lead.readTime} · <time dateTime={lead.publishDate}>{formatDate(lead.publishDate)}</time>
              </p>
              <h2 className="font-serif text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight font-medium">
                <Link href={`/blog/${lead.slug}`} className="after:absolute after:inset-0 after:content-['']">{lead.title}</Link>
              </h2>
              <p className="text-body">{lead.excerpt}</p>
              <span aria-hidden="true" className="mt-auto pt-2 font-semibold">Read the guide →</span>
            </div>
          </article>
        </section>
      ) : null}

      <Band tone="cream" next="ink" shape="wave" aria-label="More posts">
        <div className="mx-auto max-w-[1200px] px-5 pb-12 md:px-6">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <li key={p.slug} className="flex">
              <article className="hp-lift relative flex w-full flex-col overflow-hidden rounded-[20px] border border-line bg-white">
                <div className="hp-zoom relative aspect-[3/2] overflow-hidden bg-paper">
                  <Image src={p.image} alt="" fill sizes="(min-width: 1200px) 384px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-[22px]">
                  <p className="text-[13px] text-soft">
                    {p.category} · {p.readTime}
                  </p>
                  <h2 className="text-lg leading-snug font-semibold">
                    <Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0 after:content-['']">{p.title}</Link>
                  </h2>
                  <p className="text-sm text-soft">{p.excerpt}</p>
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
