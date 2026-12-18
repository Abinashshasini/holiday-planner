import Image from "next/image";
import { ClipReveal, ParallaxImage } from "@/components/motion/Cinematic";
import Link from "next/link";
import type { SanityPackage } from "@/sanity/queries";

export function formatInr(n?: number | null): string | null {
  return n == null ? null : `₹${n.toLocaleString("en-IN")}`;
}

/** One honest price. (No struck-through "original" price.) */
export function packagePrice(pkg: Pick<SanityPackage, "discountedPrice" | "originalPrice" | "currentPrice">): string | null {
  return formatInr(pkg.currentPrice ?? pkg.discountedPrice ?? pkg.originalPrice);
}

/** "per person" unless the package says "per car" or "per group" in Sanity. */
export function priceUnit(pkg: Pick<SanityPackage, "priceUnit">): string {
  return pkg.priceUnit === "per car" || pkg.priceUnit === "per group" ? pkg.priceUnit : "per person";
}

/** A tour package card: photo, days and places, name, highlights, price. The whole card is one link. */
export default function PackageCard({ pkg, headingLevel = 3 }: { pkg: SanityPackage; headingLevel?: 2 | 3 }) {
  const price = packagePrice(pkg);
  const months = pkg.availableMonths?.length ?? 0;
  const seasonal = pkg.inSeason && months > 0 && months < 12;
  const Heading = `h${headingLevel}` as "h2" | "h3";
  return (
    <article className="hp-lift group relative flex w-full flex-col overflow-hidden rounded-[20px] border border-line bg-white">
      <div className="hp-zoom relative aspect-[3/2] overflow-hidden bg-paper">
        {pkg.image ? (
          <ClipReveal className="absolute inset-0">
            <ParallaxImage><Image
              src={pkg.image}
              alt=""
              fill
              sizes="(min-width: 1200px) 384px, (min-width: 700px) 50vw, 100vw"
              className="object-cover"
            /></ParallaxImage>
          </ClipReveal>
        ) : null}
        {seasonal ? (
          <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[13px] font-semibold text-ink shadow-sm">
            In season · {pkg.seasonLabel}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-[22px] pt-5 pb-[22px]">
        <p className="text-[13px] text-soft">
          {pkg.duration}
          {pkg.location ? ` · ${pkg.location}` : ""}
        </p>
        <Heading className="text-[19px] leading-snug font-semibold">
          {/* The link covers the whole card (::after), so the card is one tap target with one accessible name. */}
          <Link href={`/packages/${pkg.slug.current}`} className="after:absolute after:inset-0 after:content-['']">
            {pkg.title}
          </Link>
        </Heading>
        {pkg.highlights?.length ? <p className="text-sm text-soft">{pkg.highlights.slice(0, 3).join(", ")}</p> : null}
        {price ? (
          <p className="mt-auto pt-3 text-[15px]">
            From <strong className="text-xl">{price}</strong> {priceUnit(pkg)}
            {pkg.currentPriceLabel ? <span className="block text-[13px] text-soft">{pkg.currentPriceLabel} price</span> : null}
          </p>
        ) : (
          <p className="mt-auto pt-3 text-[15px] font-semibold">Ask for the price</p>
        )}
      </div>
    </article>
  );
}
