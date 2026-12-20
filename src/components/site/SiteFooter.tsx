import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { UpiPay } from "./UpiPay";
import { ChatIcon } from "./icons";
import { ADDRESS, EMAIL, HOURS, PHONE_DISPLAY, SITE_NAME, telLink, whatsappLink } from "./data";

const LINKS = [
  { href: "/packages", label: "Tour packages" },
  { href: "/gangasagar-mela-2027", label: "Gangasagar Mela 2027" },
  { href: "/car-booking", label: "Car rental" },
  { href: "/hotel-booking", label: "Hotel booking" },
  { href: "/destinations", label: "Destinations" },
  { href: "/blog", label: "Travel blog" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact" },
];

const row = "flex items-start gap-3";
const ico = "mt-0.5 size-[18px] shrink-0 text-saffron-light";

/** Footer with the business name, address and number written out (helps local search). */
export default function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-ink text-[#CFC8BC] lg:mb-3">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(40%_70%_at_0%_100%,rgb(232_163_92/0.14)_0%,transparent_70%)]" />
      <div className="wrap relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,1.2fr)] lg:py-20">
        <div className="flex flex-col gap-5">
          <Link href="/" className="self-start" aria-label={`${SITE_NAME} home`}>
            <Image src="/logo-light.svg" alt="" width={1140} height={362} unoptimized className="h-16 w-auto" />
          </Link>
          <p className="max-w-sm text-[15px] leading-relaxed">Odisha and Gangasagar tours, and cars with driver, planned by a small Bhubaneswar team since 2023.</p>
          <a
            href="https://www.instagram.com/holidayplannerodisha"
            rel="noopener"
            className="inline-flex items-center gap-2 self-start rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-white/40"
          >
            Follow us on Instagram <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </div>
        <nav aria-label="Footer">
          <h2 className="mb-4 text-[13px] font-semibold tracking-[0.14em] text-white uppercase">Explore</h2>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-[15px] md:grid-cols-1">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-4 text-[13px] font-semibold tracking-[0.14em] text-white uppercase">Talk to us</h2>
          <address className="flex flex-col gap-3.5 text-[15px] not-italic">
            <a href={telLink} className={`${row} text-lg font-semibold text-white hover:underline`}>
              <Phone aria-hidden="true" className={`${ico} mt-1`} />
              {PHONE_DISPLAY}
            </a>
            <a href={whatsappLink()} className={`${row} hover:text-white`}>
              <ChatIcon className={ico} />
              Message us on WhatsApp
            </a>
            <span className={row}>
              <Clock aria-hidden="true" className={ico} />
              {HOURS}
            </span>
            <a href={`mailto:${EMAIL}`} className={`${row} break-all hover:text-white`}>
              <Mail aria-hidden="true" className={ico} />
              {EMAIL}
            </a>
            <span className={row}>
              <MapPin aria-hidden="true" className={ico} />
              <span>
                {ADDRESS.street}, {ADDRESS.city} {ADDRESS.postalCode}
              </span>
            </span>
          </address>
        </div>
        <UpiPay />
      </div>
      <div className="relative border-t border-white/10">
        <div className="wrap flex flex-wrap gap-x-6 gap-y-2 py-6 text-sm text-[#A8A193]">
          <span>
            © {year} {SITE_NAME}, {ADDRESS.city}
          </span>
          <Link href="/privacy" className="hover:text-white">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-white">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
