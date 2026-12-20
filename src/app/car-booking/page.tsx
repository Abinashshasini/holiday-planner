import Image from "next/image";
import type { Metadata } from "next";
import { Band } from "@/components/site/Band";
import { getSiteContent } from "@/sanity/siteContent";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import { GROUP_VEHICLES, LUXURY_CARS, SITE_NAME, SITE_URL, type Vehicle, whatsappLink, PAGE_IMAGES, ogImages } from "@/components/site/data";
import { ChatIcon } from "@/components/site/icons";
import { BusFront, CarFront, ClipboardList, Gem, IndianRupee, MessageCircle, Route, Users } from "lucide-react";
import { btn, CheckList, SectionHead, Stepper } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Car Rental with Driver in Bhubaneswar: Rates",
  description:
    "Cars with driver from ₹1,800 for 8 hrs / 80 km: Dzire, Etios, Innova Crysta, tempo travellers and Audi wedding cars. Fuel and driver allowance included.",
  alternates: { canonical: "/car-booking" },
  openGraph: { url: `${SITE_URL}/car-booking`, title: "Car Rental with Driver in Bhubaneswar | Holiday Planner", images: ogImages(PAGE_IMAGES.cars, "Car rental with driver") },
};

const toNumber = (inr: string) => Number(inr.replace(/[^0-9]/g, ""));

const STEPS = [
  { title: "Send your trip", text: "On WhatsApp: date, pickup time, pickup place, where to, and how many people.", icon: MessageCircle },
  { title: "Get the fare", text: "We reply with the car and the total fare within 1 hour.", icon: ClipboardList },
  { title: "Pay 10% to confirm", text: "The driver's name, number and car details reach you one day before.", icon: IndianRupee },
];

function VehicleCard({ v, ask }: { v: Vehicle; ask: string }) {
  return (
    <li className="flex">
      <article className="hp-lift group flex w-full flex-col overflow-hidden rounded-[24px] bg-white text-ink shadow-soft ring-1 ring-line">
        <div className="hp-zoom relative aspect-[16/10] overflow-hidden bg-paper">
          <Image src={v.image} alt={v.name} fill sizes="(min-width: 1360px) 420px, (min-width: 1024px) 31vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[13px] font-semibold shadow-sm">
            <Users aria-hidden="true" className="size-3.5" strokeWidth={2.2} />
            {v.seats} guests + driver
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-6">
          <h3 className="text-[20px] font-semibold tracking-[-0.015em]">{v.name}</h3>
          {v.note ? <p className="text-[15px] text-soft">{v.note}</p> : null}
          <a href={whatsappLink(ask)} data-service="cab" data-package-name={`Car: ${v.name} (${v.seats} seats)`} className={`${btn.outline} mt-auto self-start !min-h-11 !px-5 text-[15px]`}>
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
        next="cream"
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

      <Band tone="cream" id="rates" aria-labelledby="rates-title" className="scroll-mt-24">
        <div className="wrap flex flex-col gap-8 py-16 md:py-24">
          <SectionHead
            id="rates-title"
            eyebrow="Day rates"
            icon={CarFront}
            title="Everyday cars"
            lead="AC cars for up to 4 guests, and the Innova Crysta for 7. Fuel and driver allowance are included; tolls and parking are extra."
          />
          <div className="overflow-x-auto rounded-[24px] bg-white shadow-soft ring-1 ring-line" tabIndex={0} role="region" aria-label="Car rates table">
            <table className="w-full min-w-[720px] border-collapse text-[15px]">
              <caption className="sr-only">Day rates for cars with driver</caption>
              <thead>
                <tr className="border-b border-line text-left text-[13px] text-soft">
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
                  <tr key={c.name} className="border-t border-[#EDE8DF] transition-colors first:border-t-0 hover:bg-cream/60">
                    <th scope="row" className="px-5 py-4 text-left font-semibold">
                      <span className="inline-flex items-center gap-2.5">
                        <CarFront aria-hidden="true" className="size-[18px] text-saffron-deep" strokeWidth={1.8} />
                        {c.name}
                      </span>
                    </th>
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
          <CheckList
            className="sm:grid sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4"
            items={["Fuel and driver allowance included", "Tolls and parking extra", "Pay 10% advance to confirm the booking", "Rates can be higher in peak season (Rath Yatra, Dec–Jan)"]}
          />
          <a href={whatsappLink("Hi, I need a car with driver. Date: , pickup: , going to: ")} data-service="cab" className={`${btn.dark} self-start`}>
            <ChatIcon /> Ask for a car on WhatsApp
          </a>
        </div>
      </Band>

      <Band tone="paper" id="groups" aria-labelledby="groups-title" className="scroll-mt-24">
        <div className="wrap flex flex-col gap-10 py-16 md:py-24">
        <SectionHead
          id="groups-title"
          eyebrow="Group travel"
          icon={BusFront}
          title="Groups: 7 to 30 seats"
          lead="For families, pilgrim groups, school trips and office outings. AC, push-back seats and room for luggage. Prices depend on seats and route, so ask us."
        />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {GROUP_VEHICLES.map((v) => (
            <VehicleCard key={`${v.name}-${v.seats}`} v={v} ask={`Hi, I'd like the ${v.seats}-seat ${v.name}. Date: , route: `} />
          ))}
        </ul>
        </div>
      </Band>

      <Band tone="ink" id="luxury" aria-labelledby="luxury-title" className="scroll-mt-24">
        <div className="wrap flex flex-col gap-10 py-16 md:py-24">
          <SectionHead
            id="luxury-title"
            onDark
            eyebrow="Weddings & special days"
            icon={Gem}
            title="Wedding & luxury cars"
            lead="For weddings, airport arrivals and special days. 4 guests and a driver in each."
          />
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {LUXURY_CARS.map((v) => (
              <VehicleCard key={v.name} v={v} ask={`Hi, I'd like the ${v.name} for a wedding / event. Date: `} />
            ))}
          </ul>
        </div>
      </Band>

      <Band tone="wash" aria-labelledby="car-how">
        <div className="wrap flex flex-col gap-10 py-16 md:py-24">
          <SectionHead id="car-how" eyebrow="3 simple steps" icon={Route} title="How booking a car works" />
          <Stepper steps={STEPS} label="How booking a car works" />
        </div>
      </Band>

    </>
  );
}
