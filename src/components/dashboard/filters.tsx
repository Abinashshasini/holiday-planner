import Link from "next/link";
import { cn } from "@/lib/utils";

/** A row of link "chips" for filters kept in the URL (no client JavaScript needed). */
export function FilterChips({ label, items }: { label: string; items: { label: string; href: string; active: boolean }[] }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      <span className="text-muted-foreground mr-1 text-sm">{label}</span>
      {items.map((i) => (
        <Link
          key={i.label}
          href={i.href}
          aria-current={i.active ? "true" : undefined}
          className={cn(
            "inline-flex h-8 items-center rounded-md border px-3 text-sm font-medium transition-colors",
            i.active ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-accent",
          )}
        >
          {i.label}
        </Link>
      ))}
    </div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="bg-card flex flex-col gap-1 rounded-xl border p-4 shadow-xs">
      <span className="text-muted-foreground text-sm">{label}</span>
      <span className="text-2xl font-semibold tabular-nums">{value}</span>
      {hint ? <span className="text-muted-foreground text-xs">{hint}</span> : null}
    </div>
  );
}
