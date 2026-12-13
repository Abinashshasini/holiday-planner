import { ADDRESS, EMAIL, PHONE_DISPLAY, ogImages, telLink } from "@/components/site/data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What Holiday Planner collects when you call or WhatsApp us from the website, why, who handles it, and how to ask us to see or delete it.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
  openGraph: {
    images: ogImages(),
    title: "Privacy Policy",
    description:
      "What Holiday Planner collects when you call or WhatsApp us from the website, why, who handles it, and how to ask us to see or delete it.",
    url: "https://www.holidayplanner.agency/privacy",
    type: "website",
    siteName: "Holiday Planner",
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: "Privacy Policy",
    description:
      "What Holiday Planner collects when you call or WhatsApp us from the website, why, who handles it, and how to ask us to see or delete it.",
  },
};

export default function PrivacyPage() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://www.holidayplanner.agency",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Privacy Policy",
        item: "https://www.holidayplanner.agency/privacy",
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <article className="hp-prose mx-auto max-w-[44rem] px-5 pt-10 pb-20 md:px-6 md:pt-14">
        <h1 className="!mt-0 font-serif text-[clamp(2.2rem,4.5vw,3.2rem)] leading-tight font-medium text-ink">
          Privacy Policy
        </h1>
        <p className="text-sm text-soft">Last updated: December 2026</p>

        <p>
          This page explains what Holiday Planner (&quot;we&quot;) collects when you use holidayplanner.agency, call us or
          message us on WhatsApp, why we collect it, and what you can ask us to do with it. We follow India&apos;s Digital
          Personal Data Protection Act, 2023.
        </p>

        <section>
          <h2>1. What we collect</h2>
          <ul>
            <li>
              <strong>Your name and mobile number</strong>, when you type them into the short form before a call or WhatsApp
              chat. Pressing &quot;Skip&quot; sends nothing.
            </li>
            <li>
              <strong>What you were looking at</strong>: the page, package or service (tour or car) you were interested in
              when you tapped Call or WhatsApp.
            </li>
            <li>
              <strong>How you found us</strong>: the website or ad that brought you here (for example a Google or Facebook
              ad), the first page you opened, and the ad click IDs those services add to the link.
            </li>
            <li>
              <strong>Basic technical details</strong>: your browser type, and a scrambled (hashed) form of your IP address
              that we use only to stop spam. We do not store your IP address itself.
            </li>
            <li>
              <strong>Trip details you share with us</strong> in our trip form, on WhatsApp or by phone: dates, number of travellers, where you travel from, hotel choice, pickup
              places, ID for hotel check-in where a hotel requires it, and anything else needed to plan your trip.
            </li>
            <li>
              <strong>Counts of button taps</strong> (for example &quot;Call tapped on the car rental page&quot;). These do not
              include your name or number.
            </li>
          </ul>
          <p>
            We do not collect card or bank details on this website. You pay us by UPI or bank transfer through your own
            bank or payment app.
          </p>
        </section>

        <section>
          <h2>2. Why we use it</h2>
          <ul>
            <li>To call or message you back and plan the trip or car you asked about.</li>
            <li>To confirm bookings and send vouchers, driver details and updates during your trip.</li>
            <li>To understand which pages and ads bring us enquiries, so we spend less on ads that don&apos;t work.</li>
            <li>To protect the website from spam and misuse.</li>
          </ul>
          <p>We do not sell or rent your personal data, and we do not send marketing messages unless you ask for them.</p>
        </section>

        <section>
          <h2>3. Saved on your own device</h2>
          <p>
            After you enter your name and number once, your browser keeps them (in &quot;local storage&quot;) so we
            don&apos;t ask again. Your browser also remembers which ad or website first brought you here. This stays on
            your device; you can remove it any time by clearing this site&apos;s data in your browser settings.
          </p>
        </section>

        <section>
          <h2>4. Who else handles your data</h2>
          <p>We use a few trusted services to run the website. Each one only gets what it needs:</p>
          <ul>
            <li>
              <strong>Supabase</strong> stores enquiries (name, number, interest, source) in a secure database that only
              our team can open.
            </li>
            <li>
              <strong>Telegram</strong> delivers a private alert about each new enquiry to our team&apos;s phones.
            </li>
            <li>
              <strong>Vercel</strong> hosts the website, and <strong>Upstash</strong> helps block spam.
            </li>
            <li>
              <strong>Google Analytics</strong> and <strong>Meta</strong> (Facebook Pixel) may be used to
              measure visits and ad results. They set their own cookies. You can block them with your browser&apos;s
              privacy settings or an ad blocker; the site still works.
            </li>
            <li>
              <strong>Hotels, drivers and local partners</strong> receive the names and details needed to deliver your
              booking.
            </li>
          </ul>
          <p>
            Some of these services may store data on servers outside India. We may also share information if the law
            requires it.
          </p>
        </section>

        <section>
          <h2>5. How long we keep it</h2>
          <p>
            We keep enquiry and booking details for as long as we need them to serve you, and for as long as tax and
            accounting rules require. Enquiries that never became a booking are deleted when no longer useful. You can ask
            us to delete your details sooner (see below).
          </p>
        </section>

        <section>
          <h2>6. Your rights</h2>
          <p>You can ask us to:</p>
          <ul>
            <li>tell you what personal data we hold about you;</li>
            <li>correct it or bring it up to date;</li>
            <li>delete it, unless we must keep it for a booking in progress or by law;</li>
            <li>stop using it, by withdrawing your consent.</li>
          </ul>
          <p>
            Send your request by WhatsApp, phone or email from the number or address you gave us. We reply within 7 days.
            If you are not satisfied with our answer, you can complain to the Data Protection Board of India.
          </p>
        </section>

        <section>
          <h2>7. Children</h2>
          <p>
            Bookings must be made by an adult. We collect children&apos;s details (such as name and age) only from a
            parent or guardian, and only when needed for hotels or permits.
          </p>
        </section>

        <section>
          <h2>8. Changes</h2>
          <p>If we change how we use your data, we will update this page and the date at the top.</p>
        </section>

        <section>
          <h2>9. Contact</h2>
          <p>For any privacy question or request, contact Holiday Planner:</p>
          <ul>
            <li>
              Email: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </li>
            <li>
              Phone or WhatsApp: <a href={telLink}>{PHONE_DISPLAY}</a>
            </li>
            <li>
              Address: {ADDRESS.street}, {ADDRESS.city}, {ADDRESS.region} {ADDRESS.postalCode}
            </li>
          </ul>
        </section>
      </article>
    </>
  );
}
