import Image from "next/image";
import Link from "next/link";
import { UpiPay } from "./UpiPay";
import { ADDRESS, EMAIL, HOURS, PHONE_DISPLAY, SITE_NAME, telLink, whatsappLink } from "./data";

const LINKS = [
  { href: "/packages", label: "Tour packages" },
  { href: "/car-booking", label: "Car rental" },
  { href: "/destinations", label: "Destinations" },
  { href: "/blog", label: "Travel blog" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact" },
];

/** Footer with the business name, address and number written out (helps local search). */
export default function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-ink text-[#CFC8BC]">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 md:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.1fr)] md:px-6">
        <div className="flex flex-col gap-4">
          <Link href="/" className="self-start" aria-label={`${SITE_NAME} home`}>
            <Image src="/logo-light.svg" alt="" width={1140} height={362} unoptimized className="h-16 w-auto" />
          </Link>
          <p className="max-w-sm text-[15px]">Odisha and Gangasagar tours, and cars with driver, planned by a small Bhubaneswar team since 2023.</p>
        </div>
        <nav aria-label="Footer">
          <h2 className="mb-3 text-sm font-semibold tracking-wide text-white uppercase">Explore</h2>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-[15px] md:grid-cols-1">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-white hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 text-sm font-semibold tracking-wide text-white uppercase">Talk to us</h2>
          <address className="flex flex-col gap-2 text-[15px] not-italic">
            <a href={telLink} className="text-lg font-semibold text-white hover:underline">
              {PHONE_DISPLAY}
            </a>
            <span>Calls and WhatsApp · {HOURS}</span>
            <a href={whatsappLink()} className="hover:text-white hover:underline">
              Message us on WhatsApp
            </a>
            <a href={`mailto:${EMAIL}`} className="break-all hover:text-white hover:underline">
              {EMAIL}
            </a>
            <span>
              {ADDRESS.street}, {ADDRESS.city} {ADDRESS.postalCode}
            </span>
          </address>
        </div>
        <UpiPay />
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1200px] flex-wrap gap-x-6 gap-y-2 px-5 py-5 text-sm text-[#A8A193] md:px-6">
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
