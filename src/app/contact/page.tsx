import type { Metadata } from "next";
import { Band } from "@/components/site/Band";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import { ADDRESS, EMAIL, HOURS, PHONE_DISPLAY, SITE_NAME, SITE_URL, telLink, whatsappLink, PAGE_IMAGES, ogImages } from "@/components/site/data";
import { ChatIcon, PhoneIcon } from "@/components/site/icons";
import { Clock, Mail, MapPin, Phone, ClipboardList } from "lucide-react";
import { btn, CheckList, Eyebrow } from "@/components/site/ui";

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
            <a href={telLink} className={btn.saffron}>
              <PhoneIcon /> Call {PHONE_DISPLAY}
            </a>
            <a href={whatsappLink("Hi Holiday Planner, I'd like to plan a trip.")} className="hp-glass inline-flex min-h-[52px] items-center gap-2.5 rounded-full px-7 text-[16px] font-semibold text-white hover:bg-white/20">
              <ChatIcon /> WhatsApp
            </a>
          </div>
        }
        lead={<p>One number for calls and WhatsApp. Tell us your dates and who is coming, and you&rsquo;ll have a plan and a price within an hour.</p>}
      />

      <Band tone="cream" aria-label="Contact details">
      <div className="wrap grid gap-12 pt-10 pb-16 md:pb-24 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
        <section aria-labelledby="reach" className="flex flex-col gap-6">
          <h2 id="reach" className="sr-only">Ways to reach us</h2>
          {/* A contact sheet: label, value, action, between hairlines. */}
          <dl className="border-t-2 border-ink">
            {[
              {
                icon: Phone,
                label: "Phone and WhatsApp",
                value: (
                  <a href={telLink} className="font-serif text-[clamp(2rem,4vw,3.25rem)] leading-none tracking-[-0.04em] hover:text-saffron-deep">
                    {PHONE_DISPLAY}
                  </a>
                ),
                action: (
                  <a href={whatsappLink("Hi Holiday Planner, I'd like to plan a trip.")} className={btn.link}>
                    <ChatIcon /> WhatsApp
                  </a>
                ),
              },
              { icon: Clock, label: "Open", value: <span className="text-[22px] font-semibold tracking-[-0.01em]">{HOURS}</span> },
              {
                icon: Mail,
                label: "Email",
                value: (
                  <a href={`mailto:${EMAIL}`} className="text-[20px] font-semibold break-all hover:underline">
                    {EMAIL}
                  </a>
                ),
              },
              {
                icon: MapPin,
                label: "Office",
                value: (
                  <address className="text-[18px] leading-relaxed not-italic">
                    {ADDRESS.street}, {ADDRESS.city}, {ADDRESS.region} {ADDRESS.postalCode}
                  </address>
                ),
                action: (
                  <a href={mapsLink} className={btn.link}>
                    Open in Google Maps
                  </a>
                ),
              },
            ].map((row) => (
              <div key={row.label} className="grid gap-x-8 gap-y-3 border-b border-line-strong py-7 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-baseline">
                <dt className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-saffron-deep uppercase">
                  <row.icon aria-hidden="true" className="size-4" strokeWidth={2} />
                  {row.label}
                </dt>
                <dd className="flex flex-col items-start gap-3">
                  {row.value}
                  {row.action ?? null}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="tell-us" className="flex flex-col gap-5 self-start rounded-[28px] bg-ink p-7 text-cream md:p-9">
          <Eyebrow icon={ClipboardList} onDark>Quick tip</Eyebrow>
          <h2 id="tell-us" className="font-serif text-[clamp(1.6rem,2.4vw,2.1rem)] leading-tight tracking-[-0.03em]">To get a price faster, tell us</h2>
          <CheckList
            onDark
            items={[
              "Where you want to go, or the package name",
              "Your dates, or at least the month",
              "How many adults and children",
              "The hotel level you like: budget, 3-star or 4-star",
              "For a car: pickup place and time, and where to",
            ]}
          />
          <p className="text-sm text-[#CFC8BC]">To confirm, pay a 10% advance by UPI (details at the bottom of the page) or bank transfer. The rest is paid closer to your travel date.</p>
        </section>
      </div>
      </Band>
    </>
  );
}
