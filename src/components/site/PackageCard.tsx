import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BedDouble, CarFront, Clock, Landmark, MapPin, Utensils, type LucideIcon } from "lucide-react";
import { ParallaxImage } from "@/components/motion/Cinematic";
import type { SanityPackage } from "@/sanity/queries";
import { whatsappLink } from "./data";
import { ChatIcon } from "./icons";

/**
 * What the trip includes, as small icons: read from the package's own fields (hotels, car, meals,
 * "included" list), so a card only shows what that package really includes.
 */
export function packageIncludes(pkg: Pick<SanityPackage, "hotels" | "vehicle" | "mealPlan" | "included">): { icon: LucideIcon; label: string }[] {
  const inc = (pkg.included ?? []).join(" · ");
  const out: { icon: LucideIcon; label: string }[] = [];
  if (pkg.hotels?.length || /hotel|stay|accommodation|room/i.test(inc)) out.push({ icon: BedDouble, label: "Hotel" });
  if (pkg.vehicle || /\b(car|cab|vehicle|transfer|innova|dzire|sedan|suv)\b/i.test(inc)) out.push({ icon: CarFront, label: "AC car" });
  if ((pkg.mealPlan && pkg.mealPlan !== "none") || /breakfast|meal|dinner|lunch/i.test(inc))
    out.push({ icon: Utensils, label: pkg.mealPlan === "breakfast" || (!pkg.mealPlan && /breakfast/i.test(inc) && !/dinner|lunch|all meals/i.test(inc)) ? "Breakfast" : "Meals" });
  if (/sightseeing|darshan|guide|temple|tour/i.test(inc)) out.push({ icon: Landmark, label: "Sightseeing" });
  return out.slice(0, 4);
}

/** A tour package card: photo, days and places, name, what's included, and a "Get a quote" button.
 * The rest of the card is one link to the package page. */
export default function PackageCard({ pkg, headingLevel = 3 }: { pkg: SanityPackage; headingLevel?: 2 | 3 }) {
  const months = pkg.availableMonths?.length ?? 0;
  const seasonal = months > 0 && months < 12;
  const includes = packageIncludes(pkg);
  const Heading = `h${headingLevel}` as "h2" | "h3";
  return (
    <article className="hp-lift group relative flex w-full flex-col overflow-hidden rounded-[24px] bg-white shadow-soft ring-1 ring-line">
      <div className="hp-zoom relative aspect-[4/3] overflow-hidden bg-paper">
        {pkg.image ? (
          <ParallaxImage>
            <Image src={pkg.image} alt="" fill sizes="(min-width: 1360px) 420px, (min-width: 1024px) 31vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
          </ParallaxImage>
        ) : null}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" />
        <div className="absolute inset-x-4 top-4 flex flex-wrap items-start justify-between gap-2">
          {pkg.duration ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[13px] font-semibold text-ink shadow-sm backdrop-blur">
              <Clock aria-hidden="true" className="size-3.5" strokeWidth={2.2} />
              {pkg.duration}
            </span>
          ) : null}
          {seasonal ? (
            <span className={`rounded-full px-3 py-1.5 text-[13px] font-semibold backdrop-blur ${pkg.inSeason ? "bg-ink/85 text-white" : "bg-saffron-light text-ink"}`}>
              {pkg.inSeason ? "In season" : "Book early · runs"} {pkg.seasonLabel}
            </span>
          ) : null}
        </div>
        {pkg.location ? (
          <p className="absolute right-4 bottom-4 left-4 flex items-center gap-1.5 text-sm font-medium text-white [text-shadow:0_1px_8px_rgb(0_0_0/0.4)]">
            <MapPin aria-hidden="true" className="size-4 shrink-0" strokeWidth={2} />
            <span className="truncate">{pkg.location}</span>
          </p>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <Heading className="text-[21px] leading-snug font-semibold tracking-[-0.015em]">
          {/* The link covers the whole card (::after), so the card is one tap target with one accessible name. */}
          <Link href={`/packages/${pkg.slug.current}`} className="after:absolute after:inset-0 after:content-['']">
            {pkg.title}
          </Link>
        </Heading>
        {pkg.highlights?.length ? <p className="line-clamp-2 text-[15px] text-soft">{pkg.highlights.slice(0, 3).join(" · ")}</p> : null}
        {includes.length ? (
          <ul aria-label="Included" className="flex flex-wrap gap-x-4 gap-y-2 pt-1 text-[13px] font-medium text-body">
            {includes.map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-1.5">
                <Icon aria-hidden="true" className="size-4 text-saffron-deep" strokeWidth={1.9} />
                {label}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-4 border-t border-line pt-4">
          {/* Above the card-wide link, so a tap here asks for a quote instead of opening the page. */}
          <a
            href={whatsappLink(`Hi Holiday Planner, I'd like a quote for "${pkg.title}". My dates: `)}
            data-service="package"
            data-package-name={pkg.title}
            data-package-slug={pkg.slug.current}
            className="relative z-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-saffron-wash px-5 text-[15px] font-semibold text-ink ring-1 ring-[#ebc89c] transition-colors hover:bg-saffron-light"
          >
            <ChatIcon /> Get a quote
            <span className="sr-only">: {pkg.title}</span>
          </a>
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-white transition-transform duration-300 group-hover:-rotate-45">
            <ArrowUpRight className="size-5 rotate-45" strokeWidth={2} />
          </span>
        </div>
      </div>
    </article>
  );
}
