import { getSiteContent } from "@/sanity/siteContent";
import { Divider, TONES, type Tone } from "./Band";
import { WordsUp } from "@/components/motion";
import { PHONE_DISPLAY, telLink } from "./data";
import { PlanTripButton } from "./PlanTrip";
import { CheckIcon, PlanPreview, TrustRow } from "./trust";

/**
 * The "Plan my trip" section (request for information): after the second section on the homepage
 * and just above the footer on every other public page. The button opens the trip form.
 */
/** `next`: the colour of the section below, to draw the curved edge into it (homepage). */
export default async function PlanTripBand({ next }: { next?: Tone } = {}) {
  const { rating } = await getSiteContent();
  return (
    <section
      aria-labelledby="plan-title"
      className={`relative bg-cream ${next ? "pb-10 md:pb-16" : ""}`}
    >
      <div
        className="mx-auto max-w-[1200px] px-5 py-12 md:px-6 md:py-16"
        data-reveal
      >
        <div className="relative grid items-center gap-8 overflow-hidden rounded-[24px] border border-[#ebc89c] bg-saffron-wash p-6 md:grid-cols-[minmax(0,1fr)_auto] md:p-10">
          <div className="flex min-w-0 flex-col gap-4">
            <WordsUp
              id="plan-title"
              className="font-serif text-[clamp(1.75rem,3.5vw,2.375rem)] leading-tight font-medium"
              text="Plan my trip"
            />
            <p className="max-w-[560px] text-body">
              Tell us when you want to go and who is coming. We&apos;ll send a
              day-by-day plan and one clear price on WhatsApp, usually within an
              hour.
            </p>
            <ul className="flex flex-col gap-2 text-[15px] font-medium sm:flex-row sm:flex-wrap sm:gap-x-5">
              {[
                "Free plan, no obligation",
                "Hotel, car and darshan help",
                "Change anything you like",
              ].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <CheckIcon className="size-[18px]" />
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
              <PlanTripButton className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-ink px-7 text-[17px] font-semibold text-white hover:bg-black" />
              <a
                href={telLink}
                className="px-1 text-[15px] text-soft underline underline-offset-4"
              >
                or call {PHONE_DISPLAY}
              </a>
            </div>
            <TrustRow rating={rating} />
          </div>
          <PlanPreview className="mx-auto hidden w-[220px] md:block lg:w-[250px]" />
        </div>
      </div>
      {next ? <Divider shape="wave" color={TONES[next]} /> : null}
    </section>
  );
}
