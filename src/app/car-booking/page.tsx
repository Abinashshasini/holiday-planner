import Image from "next/image";
import type { Metadata } from "next";
import { Band } from "@/components/site/Band";
import { getSiteContent } from "@/sanity/siteContent";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import { ContactBand } from "@/components/home/HomeSections";
import { GROUP_VEHICLES, LUXURY_CARS, SITE_NAME, SITE_URL, type Vehicle, whatsappLink, PAGE_IMAGES, ogImages } from "@/components/site/data";
import { ChatIcon } from "@/components/site/icons";

export const metadata: Metadata = {
  title: "Car Rental with Driver in Bhubaneswar: Rates",
  description:
    "Cars with driver from ₹1,800 for 8 hrs / 80 km: Dzire, Etios, Innova Crysta, tempo travellers and Audi wedding cars. Fuel and driver allowance included.",
  alternates: { canonical: "/car-booking" },
  openGraph: { url: `${SITE_URL}/car-booking`, title: "Car Rental with Driver in Bhubaneswar | Holiday Planner", images: ogImages(PAGE_IMAGES.cars, "Car rental with driver") },
};

const toNumber = (inr: string) => Number(inr.replace(/[^0-9]/g, ""));

const STEPS = [
  { title: "Send your trip", text: "On WhatsApp: date, pickup time, pickup place, where to, and how many people." },
  { title: "Get the fare", text: "We reply with the car and the total fare within 1 hour." },
  { title: "Pay 10% to confirm", text: "The driver's name, number and car details reach you one day before." },
];

function VehicleCard({ v, ask }: { v: Vehicle; ask: string }) {
  return (
    <li className="flex">
      <article className="flex w-full flex-col overflow-hidden rounded-[20px] border border-line bg-white">
        <div className="relative aspect-[16/10] bg-paper">
          <Image src={v.image} alt={v.name} fill sizes="(min-width: 1200px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-5">
          <h3 className="text-lg font-semibold">{v.name}</h3>
          <p className="text-sm text-soft">
            {v.seats} guests + driver{v.note ? ` · ${v.note}` : ""}
          </p>
          <a href={whatsappLink(ask)} data-service="cab" data-package-name={`Car: ${v.name} (${v.seats} seats)`} className="mt-auto inline-flex min-h-11 items-center gap-2 self-start pt-3 font-semibold underline underline-offset-4">
            <ChatIcon /> Ask for this one
            <span className="sr-only">: {v.name}, {v.seats} seats</span>
          </a>
        </div>
      </article>
    </li>
  );
}

export const revalidate = 3600;

export default async function CarBookingPage() {
  const { carRates: CAR_RATES } = await getSiteContent();
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Car rental with driver in Bhubaneswar",
    serviceType: "Car rental with driver",
    url: `${SITE_URL}/car-booking`,
    areaServed: { "@type": "State", name: "Odisha" },
    provider: { "@type": "TravelAgency", "@id": `${SITE_URL}/#business`, name: SITE_NAME },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Day rates, car with driver",
      itemListElement: CAR_RATES.map((c) => ({
        "@type": "Offer",
        name: `${c.name}, 8 hrs / 80 km`,
        price: toNumber(c.day8),
        priceCurrency: "INR",
        itemOffered: { "@type": "Service", name: `${c.name} with driver` },
      })),
    },
  };

  return (
    <>
      <JsonLd data={serviceJsonLd} />
      <PageIntro
        next="white"
        marquee={["Swift Dzire", "Innova Crysta", "Tempo Traveller", "Honda City", "Airport pickup"]}
        crumbs={[{ name: "Car rental", href: "/car-booking" }]}
        eyebrow="Car with driver · Bhubaneswar, Puri and all of Odisha"
        title="Car rental with driver"
        lead={<p>Airport or station pickup, a one-way drop, a day of sightseeing or a car for the whole trip. Every rate is written below, so you know the price before you call.</p>}
        image={PAGE_IMAGES.cars}
        actions={
          <nav aria-label="On this page" className="flex flex-wrap gap-2 text-[15px]">
            {[
              ["#rates", "Everyday cars · from ₹1,800"],
              ["#groups", "Groups: 7 to 30 seats"],
              ["#luxury", "Wedding & luxury cars"],
            ].map(([href, label]) => (
              <a key={href} href={href} className="hp-chip">
                {label}
              </a>
            ))}
          </nav>
        }
      />

      <Band tone="white" next="paper" shape="curve" id="rates" aria-labelledby="rates-title" className="scroll-mt-6">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-14 md:px-6">
          <div className="flex flex-col gap-2">
            <h2 id="rates-title" className="font-serif text-[32px] font-medium">Everyday cars</h2>
            <p className="text-body">AC cars for up to 4 guests, and the Innova Crysta for 7. Fuel and driver allowance are included; tolls and parking are extra.</p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-line" tabIndex={0} role="region" aria-label="Car rates table">
            <table className="w-full min-w-[720px] border-collapse text-[15px]">
              <caption className="sr-only">Day rates for cars with driver</caption>
              <thead>
                <tr className="bg-cream text-left text-[13px] text-soft">
                  <th scope="col" className="px-5 py-3 font-medium">Car</th>
                  <th scope="col" className="px-3 py-3 font-medium">Seats</th>
                  <th scope="col" className="px-3 py-3 font-medium">8 hrs / 80 km</th>
                  <th scope="col" className="px-3 py-3 font-medium">12 hrs / 120 km</th>
                  <th scope="col" className="px-3 py-3 font-medium">Extra km</th>
                  <th scope="col" className="px-3 py-3 font-medium">Extra hour</th>
                  <th scope="col" className="px-5 py-3 font-medium">Night charge</th>
                </tr>
              </thead>
              <tbody>
                {CAR_RATES.map((c) => (
                  <tr key={c.name} className="border-t border-[#EDE8DF]">
                    <th scope="row" className="px-5 py-3.5 text-left font-semibold">{c.name}</th>
                    <td className="px-3 py-3.5">{c.seats}</td>
                    <td className="px-3 py-3.5 font-semibold">{c.day8}</td>
                    <td className="px-3 py-3.5">{c.day12}</td>
                    <td className="px-3 py-3.5">{c.extraKm}</td>
                    <td className="px-3 py-3.5">{c.extraHr}</td>
                    <td className="px-5 py-3.5">{c.night}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="flex flex-col gap-2 text-[15px] text-[#3F3B35] md:flex-row md:gap-8">
            <li>✓ Fuel and driver allowance included</li>
            <li>✓ Tolls and parking extra</li>
            <li>✓ Pay 10% advance to confirm the booking</li>
            <li>✓ Rates can be higher in peak season (Rath Yatra, Dec–Jan)</li>
          </ul>
          <a href={whatsappLink("Hi, I need a car with driver. Date: , pickup: , going to: ")} data-service="cab" className="inline-flex min-h-12 items-center gap-2 self-start rounded-full bg-ink px-[22px] font-semibold text-white">
            <ChatIcon /> Ask for a car on WhatsApp
          </a>
        </div>
      </Band>

      <Band tone="paper" next="ink" shape="hills" id="groups" aria-labelledby="groups-title" className="scroll-mt-6">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-14 md:px-6">
        <div className="flex flex-col gap-2">
          <h2 id="groups-title" className="font-serif text-[32px] font-medium">Groups: 7 to 30 seats</h2>
          <p className="text-body">For families, pilgrim groups, school trips and office outings. AC, push-back seats and room for luggage. Prices depend on seats and route, so ask us.</p>
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GROUP_VEHICLES.map((v) => (
            <VehicleCard key={`${v.name}-${v.seats}`} v={v} ask={`Hi, I'd like the ${v.seats}-seat ${v.name}. Date: , route: `} />
          ))}
        </ul>
        </div>
      </Band>

      <Band tone="ink" next="wash" shape="tilt" id="luxury" aria-labelledby="luxury-title" className="scroll-mt-6">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-14 md:px-6">
          <div className="flex flex-col gap-2">
            <h2 id="luxury-title" className="font-serif text-[32px] font-medium">Wedding &amp; luxury cars</h2>
            <p className="text-body">For weddings, airport arrivals and special days. 4 guests and a driver in each.</p>
          </div>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {LUXURY_CARS.map((v) => (
              <VehicleCard key={v.name} v={v} ask={`Hi, I'd like the ${v.name} for a wedding / event. Date: `} />
            ))}
          </ul>
        </div>
      </Band>

      <Band tone="wash" next="ink" shape="wave" aria-labelledby="car-how">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-5 py-14 md:px-6">
          <h2 id="car-how" className="font-serif text-[32px] font-medium">How booking a car works</h2>
          <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative flex flex-col gap-2 border-t-2 border-ink pt-6">
                <span aria-hidden="true" className="absolute -top-[9px] left-0 size-4 rounded-full bg-saffron shadow-[0_0_0_5px_var(--color-saffron-wash)]" />
                <span className="font-serif text-4xl leading-none font-medium">{i + 1}</span>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="text-soft">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Band>

      <ContactBand />
    </>
  );
}
