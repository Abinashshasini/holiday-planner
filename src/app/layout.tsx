import type { Metadata, Viewport } from "next";
import "./globals.css";
import ConditionalShell from "@/components/ConditionalShell";
import Analytics from "@/components/site/Analytics";
import PlanTripBand from "@/components/site/PlanTripBand";
import TripFormLoader from "@/components/site/TripFormLoader";
import Reveal from "@/components/site/Reveal";
import SmoothScroll from "@/components/site/SmoothScroll";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import MobileActionBar from "@/components/site/MobileActionBar";
import { ADDRESS, EMAIL, PHONE_E164, SITE_NAME, SITE_URL } from "@/components/site/data";
import localFont from "next/font/local";

// One typeface for everything: Overused Grotesk (OFL licence, files in ./fonts), bold for headings.
// Self-hosted by next/font: no request to Google and no layout shift when it loads.
const grotesk = localFont({
  src: [
    { path: "./fonts/OverusedGrotesk-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/OverusedGrotesk-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/OverusedGrotesk-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/OverusedGrotesk-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/OverusedGrotesk-800.woff2", weight: "800", style: "normal" },
  ],
  display: "swap",
  variable: "--font-main",
});

// Font for the dashboard (/dashboard) only. Not preloaded, so public pages don't download it.
const geist = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-crm",
  weight: "100 900",
  display: "swap",
  preload: false,
});

const DESCRIPTION =
  "Odisha and Gangasagar tour packages and cars with driver from Bhubaneswar. Tell us your dates and get a day-by-day plan with one clear price on WhatsApp within an hour.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Holiday Planner | Odisha & Gangasagar Tours, Car Rental in Bhubaneswar",
    template: "%s | Holiday Planner",
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
    url: SITE_URL,
    title: "Holiday Planner | Odisha & Gangasagar Tours",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  formatDetection: { telephone: false },
  category: "travel",
};

export const viewport: Viewport = {
  themeColor: "#F6F3EE",
  width: "device-width",
  initialScale: 1,
};

// Who we are, for search engines. Facts only: no ratings here (Google ignores self-published ones).
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  "@id": `${SITE_URL}/#business`,
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/icon.png`,
  image: `${SITE_URL}/opengraph-image`,
  description: DESCRIPTION,
  telephone: PHONE_E164,
  email: EMAIL,
  foundingDate: "2023",
  address: {
    "@type": "PostalAddress",
    streetAddress: ADDRESS.street,
    addressLocality: ADDRESS.city,
    addressRegion: ADDRESS.region,
    postalCode: ADDRESS.postalCode,
    addressCountry: ADDRESS.country,
  },
  areaServed: [
    { "@type": "State", name: "Odisha" },
    { "@type": "Place", name: "Gangasagar, West Bengal" },
  ],
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "09:00",
    closes: "21:00",
  },
  priceRange: "₹₹",
  sameAs: ["https://www.instagram.com/holidayplannerodisha"],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: "en-IN",
  publisher: { "@id": `${SITE_URL}/#business` },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${grotesk.variable} ${geist.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
      </head>
      <body>
        <ConditionalShell
          header={<SiteHeader />}
          footer={<SiteFooter />}
          actionBar={<MobileActionBar />}
          planTrip={<PlanTripBand />}
          extras={
            <>
              <Analytics />
              <TripFormLoader />
              <Reveal />
              <SmoothScroll />
            </>
          }
        >
          {children}
        </ConditionalShell>
      </body>
    </html>
  );
}
