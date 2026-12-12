import "server-only";
import { and, desc, gte, lt, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { siteClicks } from "@/lib/db/schema";
import type { Db } from "@/lib/db/types";
import { istDay, istDayBounds } from "@/lib/time";

/** Taps on WhatsApp / Call buttons and what happened after the pop-up. Shown on /dashboard/clicks. */

export const clickInput = z.object({
  type: z.enum(["whatsapp", "call"]),
  outcome: z.enum(["lead", "skipped", "closed"]),
  page: z.string().trim().max(300).optional(),
  packageSlug: z.string().trim().max(200).optional(),
  utmSource: z.string().trim().max(200).optional(),
  utmMedium: z.string().trim().max(200).optional(),
  utmCampaign: z.string().trim().max(300).optional(),
  gclid: z.string().trim().max(500).optional(),
  fbclid: z.string().trim().max(500).optional(),
});
export type ClickInput = z.input<typeof clickInput>;

export async function recordClick(db: Db, input: ClickInput, now = new Date()): Promise<void> {
  const c = clickInput.parse(input);
  await db.insert(siteClicks).values({ ...c, createdAt: now });
}

export type Range = "today" | "7d" | "30d" | "90d";
export const RANGE_DAYS: Record<Exclude<Range, "today">, number> = { "7d": 7, "30d": 30, "90d": 90 };

export function rangeStart(range: Range, now: Date): Date {
  return range === "today" ? istDayBounds(now).start : new Date(istDayBounds(now).start.getTime() - (RANGE_DAYS[range] - 1) * 86_400_000);
}

const count = (cond?: SQL) => (cond ? sql<number>`count(*) filter (where ${cond})::int` : sql<number>`count(*)::int`);

export type ClickRow = { label: string; taps: number; leads: number };

export async function clickStats(db: Db, range: Range, now = new Date()) {
  const from = rangeStart(range, now);
  const w = and(gte(siteClicks.createdAt, from), lt(siteClicks.createdAt, new Date(now.getTime() + 60_000)));

  const [totals] = await db
    .select({
      taps: count(),
      leads: count(sql`${siteClicks.outcome} = 'lead'`),
      skipped: count(sql`${siteClicks.outcome} = 'skipped'`),
      closed: count(sql`${siteClicks.outcome} = 'closed'`),
      whatsapp: count(sql`${siteClicks.type} = 'whatsapp'`),
      call: count(sql`${siteClicks.type} = 'call'`),
    })
    .from(siteClicks)
    .where(w);

  const day = sql<string>`to_char(${siteClicks.createdAt} at time zone 'Asia/Kolkata', 'YYYY-MM-DD')`;
  const perDay = await db
    .select({ day, whatsapp: count(sql`${siteClicks.type} = 'whatsapp'`), call: count(sql`${siteClicks.type} = 'call'`), leads: count(sql`${siteClicks.outcome} = 'lead'`) })
    .from(siteClicks)
    .where(w)
    .groupBy(day)
    .orderBy(day);

  // Every day in the range, including days with no taps, so the chart has no gaps.
  const days: { day: string; whatsapp: number; call: number; leads: number }[] = [];
  for (let t = istDayBounds(from).start.getTime(); t <= now.getTime(); t += 86_400_000) {
    const d = istDay(new Date(t));
    days.push(perDay.find((r) => r.day === d) ?? { day: d, whatsapp: 0, call: 0, leads: 0 });
  }

  const top = async (col: SQL<string>): Promise<ClickRow[]> =>
    db
      .select({ label: col, taps: count(), leads: count(sql`${siteClicks.outcome} = 'lead'`) })
      .from(siteClicks)
      .where(w)
      .groupBy(col)
      .orderBy(desc(count()))
      .limit(10);

  const byPage = await top(sql<string>`coalesce(${siteClicks.page}, '(unknown)')`);
  const bySource = await top(
    sql<string>`case
      when ${siteClicks.gclid} is not null or lower(${siteClicks.utmSource}) = 'google' then 'Google' || coalesce(' · ' || ${siteClicks.utmCampaign}, '')
      when ${siteClicks.fbclid} is not null or lower(${siteClicks.utmSource}) in ('facebook', 'fb', 'instagram', 'ig', 'meta') then 'Meta' || coalesce(' · ' || ${siteClicks.utmCampaign}, '')
      when ${siteClicks.utmSource} is not null then ${siteClicks.utmSource} || coalesce(' · ' || ${siteClicks.utmCampaign}, '')
      else 'Direct / search'
    end`,
  );

  return { totals, days, byPage, bySource };
}
