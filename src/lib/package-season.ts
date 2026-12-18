/**
 * Seasons for tour packages (set in Sanity): which months a package is shown, today's price,
 * and the "in season" order. Months are 1–12 and are read in India time.
 */

export const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FULL_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export type SeasonalPrice = { label: string; months: number[]; price: number };
type SeasonFields = { availableMonths?: number[] | null; seasonalPrices?: SeasonalPrice[] | null; discountedPrice?: number; originalPrice?: number };

/** The month (1–12) in India for a given moment. */
export function indiaMonth(now: Date = new Date()): number {
  return Number(new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", month: "numeric" }).format(now));
}

function months(list?: number[] | null): number[] {
  return [...new Set((list ?? []).filter((m) => Number.isInteger(m) && m >= 1 && m <= 12))].sort((a, b) => a - b);
}

/** True when the package runs this month (no months set = all year). */
export function isInSeason(pkg: Pick<SeasonFields, "availableMonths">, month: number): boolean {
  const list = months(pkg.availableMonths);
  return list.length === 0 || list.includes(month);
}

/** True when the package has its own season (not all year) and it is on now. */
export function isSeasonalNow(pkg: Pick<SeasonFields, "availableMonths">, month: number): boolean {
  const list = months(pkg.availableMonths);
  return list.length > 0 && list.length < 12 && list.includes(month);
}

/** The next month the package opens, counting from `month` (null if it runs all year or now). */
export function nextOpenMonth(pkg: Pick<SeasonFields, "availableMonths">, month: number): number | null {
  const list = months(pkg.availableMonths);
  if (list.length === 0 || list.includes(month)) return null;
  for (let i = 1; i <= 12; i++) {
    const m = ((month - 1 + i) % 12) + 1;
    if (list.includes(m)) return m;
  }
  return null;
}

/** "Oct–Feb", "Nov–Jan", "Jun, Jul, Dec" — a short label for a set of months, wrapping round the year. */
export function monthRange(list?: number[] | null): string {
  const ms = months(list);
  if (ms.length === 0 || ms.length === 12) return "All year";
  // Find runs of consecutive months, treating Dec→Jan as consecutive.
  const set = new Set(ms);
  const starts = ms.filter((m) => !set.has(m === 1 ? 12 : m - 1));
  const runs = starts.map((start) => {
    let end = start;
    while (set.has(end === 12 ? 1 : end + 1) && (end === 12 ? 1 : end + 1) !== start) end = end === 12 ? 1 : end + 1;
    return start === end ? MONTH_NAMES[start - 1] : `${MONTH_NAMES[start - 1]}–${MONTH_NAMES[end - 1]}`;
  });
  return runs.join(", ");
}

export function fullMonth(m: number): string {
  return FULL_MONTHS[m - 1] ?? "";
}

/** The seasonal price that applies this month, if any. */
export function seasonalPriceFor(pkg: Pick<SeasonFields, "seasonalPrices">, month: number): SeasonalPrice | null {
  return (pkg.seasonalPrices ?? []).find((p) => p.price > 0 && months(p.months).includes(month)) ?? null;
}

/** The price to show this month: a seasonal price if one applies, else the package's main price. */
export function priceFor(pkg: SeasonFields, month: number): number | undefined {
  return seasonalPriceFor(pkg, month)?.price ?? pkg.discountedPrice ?? pkg.originalPrice;
}

/** In-season specials first, then everything else, keeping the existing order inside each group. */
export function inSeasonFirst<T extends Pick<SeasonFields, "availableMonths">>(list: T[], month: number): T[] {
  return [...list.filter((p) => isSeasonalNow(p, month)), ...list.filter((p) => !isSeasonalNow(p, month))];
}
