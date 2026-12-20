import { CalendarRange, Sparkles } from "lucide-react";
import { getSiteContent } from "@/sanity/siteContent";
import { PHONE_DISPLAY, telLink } from "./data";
import { PlanTripButton } from "./PlanTrip";
import { PlanPreview, TrustRow } from "./trust";
import { CheckList, Eyebrow, btn } from "./ui";

/**
 * The "Plan my trip" section (request for information): after the packages and again above the footer on
 * the homepage, and just above the footer on every other public page. The button opens the trip form.
 */
export default async function PlanTripBand({ headingId = "plan-title" }: { headingId?: string }) {
  const { rating } = await getSiteContent();
  return (
    <section aria-labelledby={headingId} className="relative bg-cream">
      <div className="wrap py-10 md:py-16" data-reveal>
        <div className="relative isolate grid items-center gap-10 overflow-hidden rounded-[32px] bg-saffron-wash p-7 ring-1 ring-[#ebc89c] md:grid-cols-[minmax(0,1fr)_auto] md:p-12 lg:px-16">
          <div aria-hidden="true" className="absolute -top-24 -right-24 -z-10 size-[420px] rounded-full bg-[radial-gradient(closest-side,rgb(232_163_92/0.35),transparent)]" />
          <div className="flex min-w-0 flex-col gap-5">
            <Eyebrow icon={Sparkles}>Free trip plan</Eyebrow>
            <h2 id={headingId} className="h-section font-serif tracking-[-0.03em]">
              Plan my trip
            </h2>
            <p className="max-w-[560px] text-[17px] leading-relaxed text-body md:text-lg">
              Tell us when you want to go and who is coming. We&apos;ll send a day-by-day plan and one clear price on WhatsApp, usually within an hour.
            </p>
            <CheckList items={["Free plan, no obligation", "Hotel, car and darshan help", "Change anything you like"]} className="sm:flex-row sm:flex-wrap sm:gap-x-6" />
            <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-3">
              <PlanTripButton className={btn.dark}>
                <CalendarRange aria-hidden="true" className="size-5" strokeWidth={2} />
                Plan my trip
              </PlanTripButton>
              <a href={telLink} className="px-1 text-[15px] text-soft underline underline-offset-4 hover:text-ink">
                or call {PHONE_DISPLAY}
              </a>
            </div>
            <TrustRow rating={rating} />
          </div>
          <PlanPreview className="mx-auto hidden w-[230px] drop-shadow-xl md:block lg:w-[270px]" />
        </div>
      </div>
    </section>
  );
}
