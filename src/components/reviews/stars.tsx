/** "★★★★★" with a text equivalent for screen readers. */
export function Stars({ rating, className = "" }: { rating: number; className?: string }) {
  const n = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span className={`inline-flex items-center ${className}`}>
      <span aria-hidden="true" className="tracking-[0.1em] text-saffron">
        {"★".repeat(n)}
        <span className="text-line-strong">{"★".repeat(5 - n)}</span>
      </span>
      <span className="sr-only">{n} out of 5 stars</span>
    </span>
  );
}

/** "2026-11-04" → "November 2026" */
export function reviewMonth(date: string): string {
  const d = new Date(`${date}T00:00:00+05:30`);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
}
