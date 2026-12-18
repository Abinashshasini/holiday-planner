"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type FilterChip = { value: string; label: string; count: number };

/**
 * Filter chips above the package list ("Winter", "Pilgrimage", "Families"…). The cards are rendered on
 * the server with data-tags; picking a chip hides the cards without that tag, so search engines and
 * visitors without JavaScript still see every package.
 */
export default function PackageFilters({ chips, total, children }: { chips: FilterChip[]; total: number; children: ReactNode }) {
  const [active, setActive] = useState<string | null>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const items = list.current?.querySelectorAll<HTMLElement>("[data-tags]") ?? [];
    items.forEach((li) => {
      const match = !active || (li.dataset.tags ?? "").split(" ").includes(active);
      li.hidden = !match;
      if (match) {
        li.classList.add("is-in"); // never leave a filtered-in card waiting for its scroll reveal
      }
    });
  }, [active]);

  const shown = active ? (chips.find((c) => c.value === active)?.count ?? 0) : total;

  return (
    <div className="flex flex-col gap-6">
      {chips.length ? (
        <div role="group" aria-label="Filter packages" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
          {[{ value: "", label: "All", count: total }, ...chips].map((c) => {
            const on = (active ?? "") === c.value;
            return (
              <button
                key={c.value || "all"}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(c.value || null)}
                className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-[15px] font-semibold transition-colors ${
                  on ? "border-ink bg-ink text-white" : "border-[#d6c8b2] bg-white hover:border-ink"
                }`}
              >
                {c.label}
                <span className={on ? "text-white/70" : "text-soft"}>{c.count}</span>
              </button>
            );
          })}
        </div>
      ) : null}
      <p aria-live="polite" className="sr-only">
        {shown} packages shown
      </p>
      <div ref={list}>{children}</div>
    </div>
  );
}
