import type { Metadata } from "next";
import { getBookablePackages } from "@/sanity/queries";
import { SITE_URL } from "@/components/site/data";
import { getHomeReviews } from "@/sanity/reviews";
import { getSiteContent } from "@/sanity/siteContent";
import WhatToExpect from "@/components/home/WhatToExpect";
import PlanTripBand from "@/components/site/PlanTripBand";
import { CarRates, Destinations, FaqSection, Hero, PackagesSection, Reviews, Statement, TrustBar } from "@/components/home/HomeSections";

// Rebuilt at most every hour; a Sanity publish refreshes it at once through /api/revalidate.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: "Odisha & Gangasagar Tour Packages, Car Rental | Holiday Planner" },
  description:
    "Puri, Konark, Chilika and Gangasagar tour packages with hotel, car and darshan help. Cars with driver from ₹1,800 a day. One clear price on WhatsApp.",
  alternates: { canonical: "/" },
  openGraph: {
    url: SITE_URL,
    title: "Your Odisha trip, planned in one call | Holiday Planner",
    description: "Tour packages and cars with driver from Bhubaneswar. One clear price on WhatsApp within an hour.",
  },
};

export default async function Home() {
  const [packages, content, reviews] = await Promise.all([getBookablePackages().catch(() => []), getSiteContent(), getHomeReviews()]);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  // The packages shown on the page, as a list search engines can read.
  const packagesJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Odisha and Gangasagar tour packages",
    itemListElement: packages.slice(0, 6).map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/packages/${p.slug.current}`,
      name: p.title,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      {packages.length ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(packagesJsonLd) }} /> : null}
      {/* The hero stays put (computers) while the next section slides over it like a curtain. */}
      <div className="relative">
        <Hero rating={content.rating} />
        <div className="relative z-10 bg-cream">
          <TrustBar rating={content.rating} />
          <Statement />
        </div>
      </div>
      <PackagesSection packages={packages} />
      <PlanTripBand />
      <Destinations />
      <WhatToExpect />
      <CarRates rates={content.carRates} />
      <Reviews reviews={reviews} rating={content.rating} />
      <FaqSection faqs={content.faqs} />
      <PlanTripBand headingId="plan-title-end" />
    </>
  );
}
