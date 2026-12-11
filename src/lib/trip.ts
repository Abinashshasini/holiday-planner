// Trip helpers shared by the CRM forms (client) and lead logic (server).

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Choices for "Travel month": this month (IST) and the next `count - 1`, e.g. ["Dec 2026", "Jan 2027", …]. */
export function travelMonthOptions(now: Date = new Date(), count = 12): string[] {
  const ist = new Date(now.getTime() + 330 * 60_000);
  let y = ist.getUTCFullYear();
  let m = ist.getUTCMonth();
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    out.push(`${MONTHS[m]} ${y}`);
    m += 1;
    if (m === 12) {
      m = 0;
      y += 1;
    }
  }
  return out;
}

/** Shown when the customer hasn't picked a month yet. */
export const TRAVEL_MONTH_UNDECIDED = "Not decided";

/** "2 adults, 1 child" from the counts; falls back to the free-text group size (e.g. from a Meta form). */
export function formatTravellers(adults?: number | null, children?: number | null, fallback?: string | null): string {
  const parts: string[] = [];
  if (adults != null) parts.push(`${adults} ${adults === 1 ? "adult" : "adults"}`);
  if (children != null && children > 0) parts.push(`${children} ${children === 1 ? "child" : "children"}`);
  if (parts.length) return parts.join(", ");
  return fallback?.trim() ?? "";
}

/** Parses a number box: "" → undefined, otherwise a whole number 0–500 or NaN (invalid). */
export function parseCount(raw: string): number | undefined {
  const t = raw.trim();
  if (!t) return undefined;
  if (!/^\d{1,3}$/.test(t)) return Number.NaN;
  const n = Number(t);
  return n <= 500 ? n : Number.NaN;
}
