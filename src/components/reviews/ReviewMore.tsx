"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Review } from "@/sanity/reviews";
import { Stars, reviewMonth } from "./stars";

/**
 * The interactive part of a review card: photo thumbnails and "Read full review".
 * Both open one dialog with the full text and the photos (arrows / swipe-free buttons to move between them).
 * The card itself is server-rendered, so the full text is already in the page for search engines.
 */
export default function ReviewMore({ review, long }: { review: Review; long: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const photos = review.photos;
  const shown = photos.slice(0, 3);
  const extra = photos.length - shown.length;

  function open(i = 0) {
    setIndex(i);
    ref.current?.showModal();
  }
  const step = (d: number) => setIndex((i) => (i + d + photos.length) % photos.length);
  const current = photos[index];
  const titleId = `review-${review._id}`;

  return (
    <>
      {shown.length ? (
        <ul className="flex gap-2" aria-label="Customer photos">
          {shown.map((p, i) => (
            <li key={p.url}>
              <button
                type="button"
                onClick={() => open(i)}
                className="relative block size-[72px] overflow-hidden rounded-xl bg-paper focus-visible:outline-offset-2"
                aria-label={`Open photo ${i + 1} of ${photos.length}: ${p.alt}`}
              >
                <Image src={p.url} alt="" fill sizes="72px" className="object-cover" placeholder={p.lqip ? "blur" : "empty"} blurDataURL={p.lqip} />
                {i === shown.length - 1 && extra > 0 ? (
                  <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-black/50 text-sm font-semibold text-white">
                    +{extra}
                  </span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {long || photos.length ? (
        <button type="button" onClick={() => open(0)} className="self-start text-[15px] font-semibold underline underline-offset-4">
          {long ? "Read full review" : "See photos"}
          <span className="sr-only"> by {review.name}</span>
        </button>
      ) : null}

      <dialog
        ref={ref}
        aria-labelledby={titleId}
        className="m-auto max-h-[92svh] w-[calc(100%-1.5rem)] max-w-[720px] overflow-y-auto rounded-[24px] bg-cream p-0 text-ink shadow-2xl backdrop:bg-black/70"
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close(); // tap outside to close
        }}
      >
        <div className="flex flex-col gap-5 p-5 md:p-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2 id={titleId} className="font-serif text-2xl font-medium">
                {review.name}
              </h2>
              <p className="flex flex-wrap items-center gap-x-2 text-sm text-soft">
                <Stars rating={review.rating} />
                <span>{[reviewMonth(review.date), review.trip].filter(Boolean).join(" · ")}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-2xl leading-none hover:bg-paper"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          {current ? (
            <figure className="m-0 flex flex-col gap-3">
              <div className="relative overflow-hidden rounded-2xl bg-ink" style={{ aspectRatio: `${current.width} / ${current.height}`, maxHeight: "60svh" }}>
                <Image
                  key={current.url}
                  src={current.url}
                  alt={current.alt}
                  fill
                  sizes="(min-width: 768px) 680px, 95vw"
                  className="object-contain"
                  placeholder={current.lqip ? "blur" : "empty"}
                  blurDataURL={current.lqip}
                />
              </div>
              {photos.length > 1 ? (
                <div className="flex items-center justify-between gap-3">
                  <button type="button" onClick={() => step(-1)} className="min-h-11 rounded-full border border-line-strong bg-white px-4 font-medium">
                    ← Previous
                  </button>
                  <figcaption className="text-sm text-soft" aria-live="polite">
                    Photo {index + 1} of {photos.length}
                  </figcaption>
                  <button type="button" onClick={() => step(1)} className="min-h-11 rounded-full border border-line-strong bg-white px-4 font-medium">
                    Next →
                  </button>
                </div>
              ) : (
                <figcaption className="text-sm text-soft">{current.alt}</figcaption>
              )}
            </figure>
          ) : null}

          <p className="text-[17px] leading-relaxed whitespace-pre-line text-body">{review.text}</p>

          {review.googleUrl ? (
            <a href={review.googleUrl} target="_blank" rel="noopener" className="self-start text-sm font-semibold underline underline-offset-4">
              See this review on Google
            </a>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
