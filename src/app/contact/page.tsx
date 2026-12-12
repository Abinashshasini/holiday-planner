import type { Metadata } from "next";
import { Band } from "@/components/site/Band";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import { ADDRESS, EMAIL, HOURS, PHONE_DISPLAY, SITE_NAME, SITE_URL, telLink, whatsappLink, PAGE_IMAGES, ogImages } from "@/components/site/data";
import { ChatIcon, PhoneIcon } from "@/components/site/icons";

export const metadata: Metadata = {
  title: "Contact Us — Call or WhatsApp +91 98611 51591",
  description: `One number for calls and WhatsApp: ${PHONE_DISPLAY}, ${HOURS}. Office in Old Town, Bhubaneswar. Tell us your dates and who is coming.`,
  alternates: { canonical: "/contact" },
  openGraph: { url: `${SITE_URL}/contact`, title: "Contact Holiday Planner", images: ogImages(PAGE_IMAGES.contact, "Holiday Planner, Bhubaneswar") },
};

const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${SITE_NAME}, ${ADDRESS.street}, ${ADDRESS.city} ${ADDRESS.postalCode}`)}`;

export default function ContactPage() {
  const contactJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    url: `${SITE_URL}/contact`,
    name: `Contact ${SITE_NAME}`,
    about: { "@id": `${SITE_URL}/#business` },
  };

  return (
    <>
      <JsonLd data={contactJsonLd} />
      <PageIntro
        next="cream"
        crumbs={[{ name: "Contact", href: "/contact" }]}
        eyebrow={HOURS}
        title="Call or WhatsApp. A person answers."
        image={PAGE_IMAGES.contact}
        actions={
            <div className="flex flex-wrap gap-3">
            <a href={telLink} className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-saffron-light px-6 text-[17px] font-semibold text-ink">
              <PhoneIcon /> Call {PHONE_DISPLAY}
            </a>
            <a href={whatsappLink("Hi Holiday Planner, I'd like to plan a trip.")} className="inline-flex min-h-[52px] items-center gap-2 rounded-full hp-glass px-6 text-[17px] font-semibold text-white">
              <ChatIcon /> WhatsApp
            </a>
          </div>
        }
        lead={<p>One number for calls and WhatsApp. Tell us your dates and who is coming, and you&rsquo;ll have a plan and a price within an hour.</p>}
      />

      <Band tone="cream" next="ink" shape="wave" aria-label="Contact details">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 pt-10 pb-14 md:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="reach" className="flex flex-col gap-6">
          <h2 id="reach" className="sr-only">Ways to reach us</h2>
          <dl className="grid gap-6 rounded-[20px] border border-line bg-white p-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-soft">Phone and WhatsApp</dt>
              <dd className="mt-1 text-lg font-semibold"><a href={telLink} className="hover:underline">{PHONE_DISPLAY}</a></dd>
            </div>
            <div>
              <dt className="text-sm text-soft">Open</dt>
              <dd className="mt-1 text-lg font-semibold">{HOURS}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm text-soft">Email</dt>
              <dd className="mt-1 text-lg font-semibold break-all"><a href={`mailto:${EMAIL}`} className="hover:underline">{EMAIL}</a></dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm text-soft">Office</dt>
              <dd className="mt-1">
                <address className="text-lg not-italic">
                  {ADDRESS.street}, {ADDRESS.city}, {ADDRESS.region} {ADDRESS.postalCode}
                </address>
                <a href={mapsLink} className="mt-2 inline-block font-semibold underline underline-offset-4">Open in Google Maps</a>
              </dd>
            </div>
          </dl>
        </section>
        <section aria-labelledby="tell-us" className="flex flex-col gap-4 self-start rounded-[20px] bg-ink p-6 text-cream md:p-7">
          <h2 id="tell-us" className="font-serif text-2xl font-medium">To get a price faster, tell us</h2>
          <ul className="flex flex-col gap-3 text-[#CFC8BC]">
            <li>✓ Where you want to go, or the package name</li>
            <li>✓ Your dates, or at least the month</li>
            <li>✓ How many adults and children</li>
            <li>✓ The hotel level you like: budget, 3-star or 4-star</li>
            <li>✓ For a car: pickup place and time, and where to</li>
          </ul>
          <p className="text-sm text-[#CFC8BC]">To confirm, pay a 10% advance by UPI (details at the bottom of the page) or bank transfer. The rest is paid closer to your travel date.</p>
        </section>
      </div>
      </Band>
    </>
  );
}
