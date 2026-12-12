import "server-only";
import { and, desc, eq, gte, ilike, lt, or, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { websiteLeads } from "@/lib/db/schema";
import type { Db } from "@/lib/db/types";
import { normalizeIndianPhone } from "@/lib/phone";
import { istDayBounds } from "@/lib/time";

/** Website leads: the name + number people leave before tapping WhatsApp or Call. Shown on /dashboard. */

export type WebsiteLead = typeof websiteLeads.$inferSelect;


const text = (max: number) => z.string().trim().max(max).optional().transform((v) => (v ? v : undefined));

export const websiteLeadInput = z.object({
  kind: z.enum(["whatsapp", "call"]),
  name: z.string().trim().min(2).max(60),
  phone: z.string().trim().min(10).max(20),
  service: z.enum(["package", "cab"]).optional(),
  packageName: text(200),
  packageSlug: text(200),
  page: text(300),
  utmSource: text(200),
  utmMedium: text(200),
  utmCampaign: text(300),
  utmTerm: text(300),
  utmContent: text(300),
  gclid: text(500),
  fbclid: text(500),
  fbp: text(200),
  fbc: text(500),
  landingPage: text(1000),
  referrer: text(1000),
  firstTouch: z.record(z.string().max(40), z.string().max(1000)).optional(),
  eventId: text(100),
  ipHash: text(100),
  userAgent: text(500),
});
export type WebsiteLeadInput = z.input<typeof websiteLeadInput>;

export class WebsiteLeadError extends Error {}

/**
 * Saves a lead: one row per mobile number. When a known number taps again (any page, any day),
 * the same row is updated to what they are interested in NOW (kind, page, package/car) and
 * `repeat_count` goes up, so the Telegram alert and the dashboard always show the latest interest.
 * The ad that first brought them is kept unless this visit came from a new ad.
 */
export async function saveWebsiteLead(db: Db, raw: WebsiteLeadInput, now = new Date()): Promise<{ kind: "new" | "repeat"; lead: WebsiteLead }> {
  const parsed = websiteLeadInput.safeParse(raw);
  if (!parsed.success) throw new WebsiteLeadError(parsed.error.issues[0]?.message ?? "Invalid lead");
  const { phone, ...rest } = parsed.data;
  const phoneE164 = normalizeIndianPhone(phone);
  if (!phoneE164) throw new WebsiteLeadError("Enter a valid 10-digit Indian mobile number");

  const [known] = await db.select().from(websiteLeads).where(eq(websiteLeads.phoneE164, phoneE164)).orderBy(desc(websiteLeads.createdAt)).limit(1);
  if (known) {
    const fromNewAd = Boolean(rest.utmSource || rest.gclid || rest.fbclid);
    const [lead] = await db
      .update(websiteLeads)
      .set({
        repeatCount: sql`${websiteLeads.repeatCount} + 1`,
        lastTapAt: now,
        name: rest.name,
        // What they are looking at on this tap (cleared if this page has no package or car).
        kind: rest.kind,
        service: rest.service ?? null,
        packageName: rest.packageName ?? null,
        packageSlug: rest.packageSlug ?? null,
        page: rest.page ?? null,
        ...(fromNewAd
          ? {
              utmSource: rest.utmSource ?? null,
              utmMedium: rest.utmMedium ?? null,
              utmCampaign: rest.utmCampaign ?? null,
              utmTerm: rest.utmTerm ?? null,
              utmContent: rest.utmContent ?? null,
              gclid: rest.gclid ?? null,
              fbclid: rest.fbclid ?? null,
            }
          : {}),
      })
      .where(eq(websiteLeads.id, known.id))
      .returning();
    return { kind: "repeat", lead };
  }
  const [lead] = await db
    .insert(websiteLeads)
    .values({ ...rest, phoneE164, createdAt: now, lastTapAt: now })
    .returning();
  return { kind: "new", lead };
}

export type LeadFilters = { kind?: "whatsapp" | "call"; range?: "today" | "7d" | "30d" | "all"; q?: string; page?: number };
export const PAGE_SIZE = 50;

function where(f: LeadFilters, now: Date): SQL | undefined {
  const parts: SQL[] = [];
  if (f.kind) parts.push(eq(websiteLeads.kind, f.kind));
  if (f.range && f.range !== "all") parts.push(lt(websiteLeads.lastTapAt, new Date(now.getTime() + 60_000)));
  if (f.range === "today") parts.push(gte(websiteLeads.lastTapAt, istDayBounds(now).start));
  if (f.range === "7d") parts.push(gte(websiteLeads.lastTapAt, new Date(now.getTime() - 7 * 86_400_000)));
  if (f.range === "30d") parts.push(gte(websiteLeads.lastTapAt, new Date(now.getTime() - 30 * 86_400_000)));
  const q = f.q?.trim();
  if (q) {
    const digits = q.replace(/\D/g, "");
    const like = `%${q.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
    parts.push(or(ilike(websiteLeads.name, like), ...(digits.length >= 3 ? [ilike(websiteLeads.phoneE164, `%${digits}%`)] : []))!);
  }
  return parts.length ? and(...parts) : undefined;
}

/** One page of leads, most recent tap first, plus the total that matches. Date filters use the latest tap. */
export async function listWebsiteLeads(db: Db, f: LeadFilters, now = new Date()): Promise<{ rows: WebsiteLead[]; total: number }> {
  const w = where(f, now);
  const page = Math.max(1, f.page ?? 1);
  const [rows, [{ count }]] = await Promise.all([
    db.select().from(websiteLeads).where(w).orderBy(desc(websiteLeads.lastTapAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ count: sql<number>`count(*)::int` }).from(websiteLeads).where(w),
  ]);
  return { rows, total: count };
}

/** Counts for the cards at the top of the dashboard. */
export async function leadStats(db: Db, now = new Date()) {
  // Raw SQL parameters must be strings for the production driver (postgres-js), so cast ISO text.
  const today = sql`${istDayBounds(now).start.toISOString()}::timestamptz`;
  const week = sql`${new Date(now.getTime() - 7 * 86_400_000).toISOString()}::timestamptz`;
  const [row] = await db
    .select({
      today: sql<number>`count(*) filter (where ${websiteLeads.createdAt} >= ${today})::int`,
      week: sql<number>`count(*) filter (where ${websiteLeads.createdAt} >= ${week})::int`,
      weekWhatsapp: sql<number>`count(*) filter (where ${websiteLeads.createdAt} >= ${week} and ${websiteLeads.kind} = 'whatsapp')::int`,
      weekCall: sql<number>`count(*) filter (where ${websiteLeads.createdAt} >= ${week} and ${websiteLeads.kind} = 'call')::int`,
      weekFromAds: sql<number>`count(*) filter (where ${websiteLeads.createdAt} >= ${week} and (${websiteLeads.utmSource} is not null or ${websiteLeads.gclid} is not null or ${websiteLeads.fbclid} is not null))::int`,
      total: sql<number>`count(*)::int`,
    })
    .from(websiteLeads)
    .where(lt(websiteLeads.createdAt, new Date(now.getTime() + 60_000)));
  return row;
}

/** "Meta ad · gangasagar" / "Google ad" / "Instagram" / "Direct" — a short label for where the lead came from. */
export function sourceLabel(l: Pick<WebsiteLead, "utmSource" | "utmMedium" | "utmCampaign" | "gclid" | "fbclid" | "referrer">): string {
  const src = l.utmSource?.toLowerCase();
  let base: string;
  if (l.gclid || src === "google") base = l.utmMedium && /cpc|paid|ads?/.test(l.utmMedium) ? "Google ad" : l.gclid ? "Google ad" : "Google";
  else if (l.fbclid || src === "facebook" || src === "fb" || src === "instagram" || src === "ig" || src === "meta") base = l.utmMedium && /cpc|paid|ads?/.test(l.utmMedium) ? "Meta ad" : src === "instagram" || src === "ig" ? "Instagram" : "Facebook";
  else if (src) base = l.utmSource!;
  else if (l.referrer) {
    try {
      base = new URL(l.referrer).hostname.replace(/^www\./, "");
    } catch {
      base = "Other site";
    }
  } else base = "Direct / search";
  return l.utmCampaign ? `${base} · ${l.utmCampaign}` : base;
}
