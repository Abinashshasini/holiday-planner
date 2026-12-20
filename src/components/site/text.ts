/** First sentence of a long text, shortened at a word boundary, for card summaries. */
export function firstSentence(text: string, max = 170): string {
  const s = text.split(/(?<=[.!?])\s/)[0] ?? text;
  return s.length > max ? `${s.slice(0, max - 1).replace(/\s+\S*$/, "")}…` : s;
}

/** "15 January 2025" from "2025-01-15". */
export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
}

/** How a review count is shown: 100 or more is rounded down to the hundred ("104" → "100+"), so it stays true as reviews come in. */
export function reviewCount(count: number): string {
  return count >= 100 ? `${Math.floor(count / 100) * 100}+` : String(count);
}
