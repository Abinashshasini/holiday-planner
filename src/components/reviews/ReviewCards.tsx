import type { Review } from "@/sanity/reviews";
import ReviewMore from "./ReviewMore";
import { Stars, reviewMonth } from "./stars";

const LONG = 280; // characters shown before "Read full review"

/** A grid of review cards. Full text is in the page; long ones are cut to 5 lines on the card. */
export default function ReviewCards({ reviews, headingLevel = 3 }: { reviews: Review[]; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {reviews.map((r) => {
        const long = r.text.length > LONG;
        return (
          <li key={r._id} className="flex">
            <article className="flex w-full flex-col gap-4 rounded-[24px] bg-white p-6 text-ink shadow-soft ring-1 ring-line md:p-7">
              <div className="flex items-center justify-between gap-3">
                <Stars rating={r.rating} />
                <span className="text-sm text-soft">{reviewMonth(r.date)}</span>
              </div>
              <blockquote className={`text-[17px] leading-relaxed font-medium whitespace-pre-line text-[#2b2925] ${long ? "line-clamp-5" : ""}`}>“{r.text}”</blockquote>
              <ReviewMore review={r} long={long} />
              <footer className="mt-auto flex flex-col gap-0.5 border-t border-line pt-4">
                <H className="font-semibold">{r.name}</H>
                {r.trip ? <p className="text-sm text-soft">{r.trip}</p> : null}
              </footer>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
