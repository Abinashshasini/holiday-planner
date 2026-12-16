import Image from "next/image";
import Link from "next/link";
import { ChatIcon } from "./icons";
import { PHONE_DISPLAY, SITE_NAME, telLink, whatsappLink } from "./data";

const NAV = [
  { href: "/packages", label: "Tour packages" },
  { href: "/car-booking", label: "Car rental" },
  { href: "/about", label: "About us" },
];

/** Site header: server-rendered, no JavaScript. Over the hero photo on the homepage (see site.css). */
export default function SiteHeader() {
  return (
    <header className="site-header relative z-20 border-b border-line bg-cream/95 text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:text-white"
      >
        Skip to content
      </a>
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-8 gap-y-2 px-5 py-3 md:px-6 md:py-4">
        <Link href="/" className="flex shrink-0 items-center" aria-label={`${SITE_NAME} home`}>
          {/* Colour logo on the cream header; the light one when the header sits over a photo (site.css).
              Not "priority": lazy images that are hidden are never downloaded, so only the visible logo loads. */}
          <Image src="/logo.svg" alt="" width={1140} height={362} unoptimized className="logo-on-cream h-11 w-auto md:h-14" />
          <Image src="/logo-light.svg" alt="" width={1140} height={362} unoptimized className="logo-on-photo hidden h-11 w-auto md:h-14" />
        </Link>
        <nav aria-label="Main" className="order-last -mx-1 flex w-full gap-6 overflow-x-auto px-1 pb-1 text-[15px] font-medium md:order-none md:w-auto md:min-w-0 md:flex-1 md:gap-7 md:pb-0">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="hp-underline whitespace-nowrap py-2">
              {n.label}
            </Link>
          ))}
        </nav>
        {/* On phones the Call / WhatsApp bar at the bottom of the screen does this job. */}
        <div className="ml-auto hidden items-center gap-4 md:flex">
          <a href={telLink} className="hidden text-[15px] font-semibold xl:inline">
            {PHONE_DISPLAY}
          </a>
          <a
            href={whatsappLink("Hi Holiday Planner, I'd like to plan a trip.")}
            className="hdr-cta hidden min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-[15px] font-semibold text-white md:inline-flex"
          >
            <ChatIcon />
            WhatsApp us
          </a>
        </div>
      </div>
    </header>
  );
}
