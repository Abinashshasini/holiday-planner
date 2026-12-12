import { ogImages, PHONE_DISPLAY, UPI_ID, UPI_NAME } from "@/components/site/data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Holiday Planner's terms of service: booking policies, cancellation rules & responsibilities for Odisha tour packages and car rentals.",
  alternates: { canonical: "/terms" },
  robots: { index: true, follow: true },
  openGraph: {
    images: ogImages(),
    title: "Terms of Service",
    description:
      "Holiday Planner's terms of service: booking policies, cancellation rules & responsibilities for Odisha tour packages and car rentals.",
    url: "https://www.holidayplanner.agency/terms",
    type: "website",
    siteName: "Holiday Planner",
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: "Terms of Service",
    description:
      "Holiday Planner's terms of service: booking policies, cancellation rules & responsibilities for Odisha tour packages and car rentals.",
  },
};

export default function TermsPage() {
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
        name: "Terms of Service",
        item: "https://www.holidayplanner.agency/terms",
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
          Terms of Service
        </h1>
        <p className="text-sm text-soft">
          Last updated: December 2026
        </p>

        <section>
          <h2>
            1. Services
          </h2>
          <p>
            Holiday Planner (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;)
            provides travel planning services including curated tour packages,
            car rentals, tempo traveller bookings, and luxury vehicle hire
            across Odisha, India. By engaging our services — whether through our
            website, WhatsApp, or phone — you agree to these terms.
          </p>
        </section>

        <section>
          <h2>
            2. Bookings &amp; Payment
          </h2>
          <ul>
            <li>
              A tour or car booking is confirmed when we receive an advance
              of 10% of the total cost, unless otherwise agreed.
            </li>
            <li>
              The balance is due as specified in your booking confirmation.
            </li>
            <li>
              We accept payment by UPI and bank transfer. Pay only to the UPI ID shown at the bottom of this website
              ({UPI_ID}, in the name of {UPI_NAME}) or to bank details sent from our number {PHONE_DISPLAY}, and only
              after we confirm your booking on WhatsApp. We cannot be responsible for payments made to anyone else.
            </li>
            <li>
              Prices on this website are starting prices. The price in your booking confirmation is final. Rates can be
              higher in peak season, such as Rath Yatra week and December–January.
            </li>
            <li>
              Car rates cover the hours and kilometres stated (for example 8 hrs / 80 km). Extra kilometres, extra hours
              and the night charge are billed at the rates on our car rental page. Fuel and the driver&apos;s allowance are
              included; tolls and parking are paid separately.
            </li>
            <li>
              Prices quoted are per the agreed itinerary and do not include
              personal travel insurance, airfare, or items specified as excluded
              in the package details.
            </li>
          </ul>
        </section>

        <section>
          <h2>
            3. Cancellation &amp; Refund Policy
          </h2>
          <ul>
            <li>
              <strong>
                7+ days before departure:
              </strong>{" "}
              Near-full refund of advance deposit, minus any non-refundable
              third-party costs (hotel pre-bookings, permits, etc.).
            </li>
            <li>
              <strong>
                3–6 days before departure:
              </strong>{" "}
              50% of the total booking amount is non-refundable.
            </li>
            <li>
              <strong>
                Less than 3 days / no-show:
              </strong>{" "}
              No refund. We will make reasonable efforts to reschedule at no
              extra charge where possible.
            </li>
            <li>
              Cancellations must be communicated via WhatsApp or phone to our
              team directly.
            </li>
          </ul>
        </section>

        <section>
          <h2>
            4. Changes to Itinerary
          </h2>
          <p>
            We reserve the right to modify itineraries due to unforeseen
            circumstances including weather conditions, road closures, or force
            majeure events. We will notify you as soon as possible and provide
            suitable alternatives at no additional cost where feasible.
          </p>
        </section>

        <section>
          <h2>
            5. Traveler Responsibilities
          </h2>
          <ul>
            <li>
              Ensure all travelers carry valid government-issued photo ID for
              the duration of the trip.
            </li>
            <li>
              Inform us of any medical conditions, dietary requirements, or
              accessibility needs at the time of booking.
            </li>
            <li>
              Comply with all temple, wildlife sanctuary, and forest reserve
              entry regulations.
            </li>
            <li>
              Holiday Planner is not responsible for loss of personal belongings
              during the trip.
            </li>
          </ul>
        </section>

        <section>
          <h2>
            6. Limitation of Liability
          </h2>
          <p>
            Holiday Planner acts as an organizer and facilitator. We are not
            liable for any injury, loss, accident, delay, or damage arising from
            circumstances beyond our reasonable control, including natural
            disasters, civil unrest, or third-party service failures. We
            strongly recommend all travelers obtain travel insurance prior to
            departure.
          </p>
        </section>

        <section>
          <h2>
            7. Governing Law
          </h2>
          <p>
            These terms are governed by the laws of India. Any disputes shall be
            subject to the jurisdiction of courts in Bhubaneswar, Odisha.
          </p>
        </section>

        <section>
          <h2>
            8. Contact
          </h2>
          <p>For any questions regarding these terms, please reach out:</p>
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
