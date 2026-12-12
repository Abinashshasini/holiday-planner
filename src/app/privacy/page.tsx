import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Holiday Planner's privacy policy: how we collect, use, and protect your data when you book Odisha tours or car rentals.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Privacy Policy",
    description:
      "Holiday Planner's privacy policy: how we collect, use, and protect your data when you book Odisha tours or car rentals.",
    url: "https://www.holidayplanner.agency/privacy",
    type: "website",
    siteName: "Holiday Planner",
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: "Privacy Policy",
    description:
      "Holiday Planner's privacy policy: how we collect, use, and protect your data when you book Odisha tours or car rentals.",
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
        <p className="text-sm text-soft">
          Last updated: April 2026
        </p>

        <section>
          <h2>
            1. Information We Collect
          </h2>
          <p>
            When you contact us, submit an inquiry, or book a tour or car rental
            through Holiday Planner, we may collect the following information:
          </p>
          <ul>
            <li>Full name</li>
            <li>Mobile number</li>
            <li>
              Travel preferences and trip details (shared voluntarily via
              WhatsApp or our contact form)
            </li>
          </ul>
          <p>
            We do not collect payment card details directly — all payment
            arrangements are handled via UPI, bank transfer, or other secure
            channels communicated at the time of booking.
          </p>
        </section>

        <section>
          <h2>
            2. How We Use Your Information
          </h2>
          <p>The information you provide is used solely to:</p>
          <ul>
            <li>Respond to your travel inquiries and service requests</li>
            <li>Plan and confirm your tour packages or car bookings</li>
            <li>Send booking confirmations and itinerary details</li>
            <li>Provide on-trip support and updates</li>
          </ul>
          <p>
            We do not sell, rent, or share your personal information with third
            parties for marketing purposes.
          </p>
        </section>

        <section>
          <h2>
            3. Data Storage
          </h2>
          <p>
            Inquiry data submitted via our website contact form is stored
            securely to facilitate follow-up. We retain this data only as long
            as necessary to service your request. You may request deletion of
            your data at any time by contacting us.
          </p>
        </section>

        <section>
          <h2>
            4. Cookies
          </h2>
          <p>
            Our website may use essential cookies to ensure basic functionality.
            We do not use third-party advertising cookies or tracking pixels.
          </p>
        </section>

        <section>
          <h2>
            5. Third-Party Links
          </h2>
          <p>
            Our website may contain links to third-party services such as
            WhatsApp and Google Maps. These services have their own privacy
            policies, and we are not responsible for their practices.
          </p>
        </section>

        <section>
          <h2>
            6. Contact Us
          </h2>
          <p>
            If you have any questions about this privacy policy or wish to
            request deletion of your data, please contact us:
          </p>
          <ul>
            <li>
              Email:{" "}
              <a
                href="mailto:holidayplannertravel@gmail.com"
               
              >
                holidayplannertravel@gmail.com
              </a>
            </li>
            <li>
              Phone:{" "}
              <a
                href="tel:+919861151591"
               
              >
                +91 98611 51591
              </a>
            </li>
            <li>Address: Bhubaneswar, Odisha, India</li>
          </ul>
        </section>
      </article>
    </>
  );
}
