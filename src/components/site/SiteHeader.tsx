import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";
import { ChatIcon } from "./icons";
import { PHONE_DISPLAY, SITE_NAME, telLink, whatsappLink } from "./data";

const NAV = [
  { href: "/packages", label: "Tour packages" },
  { href: "/destinations", label: "Destinations" },
  { href: "/car-booking", label: "Car rental" },
  { href: "/gangasagar-mela-2027", label: "Gangasagar Mela" },
  { href: "/about", label: "About us" },
];

/**
 * Site header: server-rendered, no JavaScript. Sticky with a frosted background on plain pages; over the
 * hero photo on the homepage and photo-hero pages (see site.css).
 */
export default function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-30 border-b border-line/80 bg-cream/85 text-ink backdrop-blur-xl backdrop-saturate-150">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:text-white"
      >
        Skip to content
      </a>
      <div className="wrap flex flex-wrap items-center gap-x-10 gap-y-1 py-3 md:py-4">
        <Link href="/" className="flex shrink-0 items-center" aria-label={`${SITE_NAME} home`}>
          {/* Colour logo on the cream header; the light one when the header sits over a photo (site.css).
              Not "priority": lazy images that are hidden are never downloaded, so only the visible logo loads. */}
          <Image src="/logo.svg" alt="" width={1140} height={362} unoptimized className="logo-on-cream h-11 w-auto md:h-14" />
          <Image src="/logo-light.svg" alt="" width={1140} height={362} unoptimized className="logo-on-photo hidden h-11 w-auto md:h-14" />
        </Link>
        <nav
          aria-label="Main"
          className="order-last -mx-1 flex w-full gap-6 overflow-x-auto px-1 pb-1 text-[15px] font-medium [scrollbar-width:none] lg:order-none lg:w-auto lg:min-w-0 lg:flex-1 lg:gap-8 lg:pb-0"
        >
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="hp-underline whitespace-nowrap py-2 opacity-90 hover:opacity-100">
              {n.label}
            </Link>
          ))}
        </nav>
        {/* On phones the Call / WhatsApp bar at the bottom of the screen does this job. */}
        <div className="ml-auto hidden items-center gap-5 md:flex">
          <a href={telLink} className="hidden items-center gap-2 text-[15px] font-semibold xl:inline-flex">
            <span aria-hidden="true" className="hdr-phone grid size-9 place-items-center rounded-full border border-line-strong">
              <Phone className="size-4" strokeWidth={2} />
            </span>
            {PHONE_DISPLAY}
          </a>
          <a
            href={whatsappLink("Hi Holiday Planner, I'd like to plan a trip.")}
            className="hdr-cta inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-[15px] font-semibold text-white transition-shadow hover:shadow-[0_10px_24px_-10px_rgb(27_26_23/0.6)]"
          >
            <ChatIcon />
            WhatsApp us
          </a>
        </div>
      </div>
    </header>
  );
}
