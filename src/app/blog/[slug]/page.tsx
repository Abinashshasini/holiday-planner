import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { blogPosts, getBlogBySlug, getBlogSlugs } from "@/utils/blogPosts";
import { Band } from "@/components/site/Band";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import { formatDate } from "@/components/site/text";
import { SITE_NAME, SITE_URL } from "@/components/site/data";

export function generateStaticParams() {
  return getBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogBySlug(slug);
  if (!post) return { title: "Post not found", robots: { index: false } };
  const description = post.excerpt.length > 158 ? `${post.excerpt.slice(0, 157).replace(/\s+\S*$/, "")}…` : post.excerpt;
  return {
    // Long titles skip the "| Holiday Planner" suffix so search results don't cut them; seoTitle keeps them under ~60.
    title: (post.seoTitle ?? post.title).length > 47 ? { absolute: post.seoTitle ?? post.title } : (post.seoTitle ?? post.title),
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      url: `${SITE_URL}/blog/${post.slug}`,
      title: post.title,
      description,
      publishedTime: post.publishDate,
      tags: post.tags,
      images: [{ url: post.image, alt: post.title }],
    },
    twitter: { card: "summary_large_image", title: post.title, description, images: [post.image] },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);
  if (!post) notFound();
  const related = blogPosts.filter((p) => p.slug !== post.slug && (p.category === post.category || p.tags.some((t) => post.tags.includes(t)))).slice(0, 3);
  const url = `${SITE_URL}/blog/${post.slug}`;

  const postJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.image,
    datePublished: post.publishDate,
    dateModified: post.publishDate,
    author: { "@type": "Organization", name: post.author, url: SITE_URL },
    publisher: { "@type": "Organization", "@id": `${SITE_URL}/#business`, name: SITE_NAME, logo: { "@type": "ImageObject", url: `${SITE_URL}/icon.png` } },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    keywords: post.tags.join(", "),
    articleSection: post.category,
    inLanguage: "en-IN",
  };

  return (
    <>
      <JsonLd data={postJsonLd} />
      <article>
        <PageIntro
          crumbs={[
            { name: "Travel blog", href: "/blog" },
            { name: post.title, href: `/blog/${post.slug}` },
          ]}
          eyebrow={`${post.category} · ${post.readTime}`}
          title={post.title}
          lead={
            <p className="text-base">
              By {post.author} · <time dateTime={post.publishDate}>{formatDate(post.publishDate)}</time>
            </p>
          }
          image={post.image}
        />

        {/* Post body is trusted HTML written by the team in src/utils/blogPosts.ts. */}
        <div className="hp-prose mx-auto max-w-[46rem] px-5 pt-12 pb-16 text-[1.125rem] md:px-6 md:pt-16 md:pb-24" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
      </article>

      {related.length ? (
        <Band tone="paper" aria-labelledby="more">
          <div className="wrap flex flex-col gap-8 py-16 md:py-24">
            <h2 id="more" className="h-section font-serif tracking-[-0.03em]">Keep reading</h2>
            <ul className="grid gap-6 md:grid-cols-3">
              {related.map((p) => (
                <li key={p.slug} className="flex">
                  <article className="hp-lift relative flex w-full flex-col gap-3 rounded-[24px] bg-white p-7 shadow-soft ring-1 ring-line">
                    <p className="text-[13px] font-medium text-saffron-deep">{p.category} · {p.readTime}</p>
                    <h3 className="text-xl leading-snug font-semibold tracking-[-0.015em]">
                      <Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0 after:content-['']">{p.title}</Link>
                    </h3>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </Band>
      ) : null}

    </>
  );
}
