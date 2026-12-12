import { ChatIcon, PhoneIcon } from "./icons";
import { telLink, whatsappLink } from "./data";

/** Phones only: Call and WhatsApp always one tap away at the bottom of the screen. */
export default function MobileActionBar() {
  return (
    <nav
      aria-label="Contact"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-line bg-cream/95 px-3 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] backdrop-blur md:hidden"
    >
      <a href={telLink} className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-line-strong bg-white text-base font-semibold text-ink">
        <PhoneIcon /> Call
      </a>
      <a href={whatsappLink("Hi Holiday Planner, I'd like to plan a trip.")} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink text-base font-semibold text-white">
        <ChatIcon /> WhatsApp
      </a>
    </nav>
  );
}
