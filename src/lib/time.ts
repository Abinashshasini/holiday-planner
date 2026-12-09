// IST helpers. India has no daylight saving, so IST is always UTC+05:30.
const IST_OFFSET_MS = 330 * 60_000;
const DAY_MS = 86_400_000;

/** "2026-12-08" for the IST calendar day containing `date`. */
export function istDay(date: Date): string {
  return new Date(date.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** "2612" (YYMM) for the IST month containing `date`. Used in ref codes. */
export function istYearMonth(date: Date): string {
  const d = istDay(date);
  return d.slice(2, 4) + d.slice(5, 7);
}

/** The instant an IST wall-clock time happens, e.g. istAt("2026-12-08", "09:30"). */
export function istAt(day: string, hhmm: string): Date {
  return new Date(`${day}T${hhmm.slice(0, 5)}:00+05:30`);
}

/** Midnight at the start of the IST day containing `date`, and the next midnight. */
export function istDayBounds(date: Date): { start: Date; end: Date } {
  const start = istAt(istDay(date), "00:00");
  return { start, end: new Date(start.getTime() + DAY_MS) };
}

export type BusinessHours = { start: string; end: string }; // "09:00", "21:00" (IST)

/** Is `date` inside business hours (IST)? Start inclusive, end exclusive. */
export function isWithinBusinessHours(date: Date, hours: BusinessHours): boolean {
  const day = istDay(date);
  return date >= istAt(day, hours.start) && date < istAt(day, hours.end);
}

/** Minutes of business time between two instants, e.g. how long a lead has waited "in working hours". */
export function businessMinutesBetween(from: Date, to: Date, hours: BusinessHours): number {
  if (to <= from) return 0;
  let total = 0;
  for (let day = istDay(from); ; ) {
    const open = istAt(day, hours.start);
    const close = istAt(day, hours.end);
    const a = Math.max(open.getTime(), from.getTime());
    const b = Math.min(close.getTime(), to.getTime());
    if (b > a) total += b - a;
    if (close >= to) break;
    day = istDay(new Date(istAt(day, "12:00").getTime() + DAY_MS));
  }
  return Math.round(total / 60_000);
}
