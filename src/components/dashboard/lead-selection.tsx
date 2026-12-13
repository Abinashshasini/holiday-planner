"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/dashboard/ui/button";

/**
 * Wraps the leads list: tick leads (or "select all on this page"), then send them to a sales person
 * as ONE WhatsApp message, or download them for Excel / Google Sheets.
 * Each lead's checkbox carries its share text (data-name, data-detail), rendered on the server.
 */

const MAX_PER_MESSAGE = 15; // longer messages get cut off when opened from a link

function checked(root: HTMLElement): HTMLInputElement[] {
  return [...root.querySelectorAll<HTMLInputElement>('input[name="lead"]:checked')];
}

export function LeadSelection({ children, exportAllHref }: { children: React.ReactNode; exportAllHref: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const sync = () => {
      // The same lead appears twice (phone cards and desktop table): count each id once.
      setIds([...new Set(checked(el).map((c) => c.value))]);
    };
    const onChange = (e: Event) => {
      const t = e.target as HTMLInputElement;
      if (t.dataset.selectAll !== undefined) {
        el.querySelectorAll<HTMLInputElement>('input[name="lead"]').forEach((c) => (c.checked = t.checked));
      } else if (t.name === "lead") {
        // keep the twin checkbox (phone card / table row) in step
        el.querySelectorAll<HTMLInputElement>(`input[name="lead"][value="${t.value}"]`).forEach((c) => (c.checked = t.checked));
      }
      sync();
    };
    el.addEventListener("change", onChange);
    return () => el.removeEventListener("change", onChange);
  }, []);

  function clear() {
    root.current?.querySelectorAll<HTMLInputElement>('input[name="lead"], input[data-select-all]').forEach((c) => (c.checked = false));
    setIds([]);
  }

  function shareOnWhatsApp() {
    const el = root.current;
    if (!el) return;
    const seen = new Set<string>();
    const leads = checked(el).filter((c) => !seen.has(c.value) && seen.add(c.value));
    const day = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    const text = [
      `*${leads.length} lead${leads.length === 1 ? "" : "s"} · Holiday Planner · ${day}*`,
      ...leads.map((c, i) => `*${i + 1}. ${c.dataset.name}*\n${c.dataset.detail}`),
    ].join("\n\n");
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }

  const tooMany = ids.length > MAX_PER_MESSAGE;

  return (
    <div ref={root} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" data-select-all className="size-4 accent-current" />
          Select all on this page
        </label>
        <Button asChild variant="outline" size="sm">
          <a href={exportAllHref}>Download all for Excel / Sheets</a>
        </Button>
      </div>

      {children}

      {ids.length ? (
        <div role="region" aria-label="Selected leads" className="bg-card sticky bottom-3 z-10 flex flex-wrap items-center gap-2 rounded-xl border p-3 shadow-lg">
          <span className="mr-auto text-sm font-medium">
            {ids.length} selected
            {tooMany ? <span className="text-muted-foreground block text-xs font-normal">WhatsApp: send up to {MAX_PER_MESSAGE} at a time</span> : null}
          </span>
          <Button size="sm" onClick={shareOnWhatsApp} disabled={tooMany} className="bg-emerald-600 text-white hover:bg-emerald-700">
            Send on WhatsApp
          </Button>
          <Button asChild size="sm" variant="outline">
            <a href={`/dashboard/export?ids=${ids.join(",")}`}>Download for Excel</a>
          </Button>
          <Button size="sm" variant="ghost" onClick={clear}>
            Clear
          </Button>
        </div>
      ) : null}
    </div>
  );
}
