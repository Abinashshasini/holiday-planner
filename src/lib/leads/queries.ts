import "server-only";
import { and, asc, count, desc, eq, gte, ilike, inArray, isNull, lt, or, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { leadActivity, leadAnswers, leadAttribution, leads, playbookItems, playbooks, profiles, type LeadChannel, type LeadService, type LeadStatus } from "@/lib/db/schema";
import type { Db } from "@/lib/db/types";
import { istDayBounds } from "@/lib/time";
import { OPEN_STATUSES, playbookMatches } from "./transitions";

/** Read-only queries for the CRM screens. */

/** Campaign name, whichever source has it (website UTM or Meta form). */
const campaign = sql<string | null>`coalesce(${leadAttribution.utmCampaign}, ${leadAttribution.metaCampaignName})`;
const assignee = alias(profiles, "assignee");

export type LeadFilters = {
  service?: LeadService;
  status?: LeadStatus[] | "open" | "closed";
  assignedTo?: string | "unassigned";
  channel?: LeadChannel[];
  campaign?: string;
  /** Digits → matches phone; otherwise name, email or ref code. */
  q?: string;
  createdFrom?: Date;
  createdTo?: Date;
  includeAnonymised?: boolean;
  page?: number; // 1-based
  pageSize?: number;
  sort?: "newest" | "oldest" | "follow_up";
};

function whereFor(f: LeadFilters): SQL | undefined {
  const parts: (SQL | undefined)[] = [];
  if (f.status === "open") parts.push(inArray(leads.status, OPEN_STATUSES));
  else if (f.status === "closed") parts.push(inArray(leads.status, ["booked", "lost", "junk"]));
  else if (f.status?.length) parts.push(inArray(leads.status, f.status));
  if (f.assignedTo === "unassigned") parts.push(isNull(leads.assignedTo));
  else if (f.assignedTo) parts.push(eq(leads.assignedTo, f.assignedTo));
  if (f.channel?.length) parts.push(inArray(leads.channel, f.channel));
  if (f.service) parts.push(eq(leads.service, f.service));
  if (f.campaign) parts.push(sql`${campaign} = ${f.campaign}`);
  if (f.createdFrom) parts.push(gte(leads.createdAt, f.createdFrom));
  if (f.createdTo) parts.push(lt(leads.createdAt, f.createdTo));
  if (!f.includeAnonymised) parts.push(isNull(leads.anonymisedAt));
  const q = f.q?.trim();
  if (q) {
    const digits = q.replace(/\D/g, "");
    if (digits.length >= 4 && digits.length >= q.replace(/[\s+()-]/g, "").length) {
      parts.push(sql`${leads.phoneE164} like ${"%" + digits.slice(-10) + "%"}`);
    } else {
      const like = `%${q.replace(/[%_\\]/g, (c) => "\\" + c)}%`;
      parts.push(or(ilike(leads.name, like), ilike(leads.email, like), ilike(leads.refCode, like)));
    }
  }
  return and(...parts.filter(Boolean));
}

export async function getLeads(db: Db, f: LeadFilters = {}) {
  const pageSize = Math.min(Math.max(f.pageSize ?? 50, 1), 200);
  const page = Math.max(f.page ?? 1, 1);
  const where = whereFor(f);
  const order =
    f.sort === "oldest"
      ? [asc(leads.createdAt)]
      : f.sort === "follow_up"
        ? [sql`${leads.nextFollowUpAt} asc nulls last`, desc(leads.createdAt)]
        : [desc(leads.createdAt)];

  const rows = await db
    .select({
      id: leads.id,
      refCode: leads.refCode,
      name: leads.name,
      phoneE164: leads.phoneE164,
      channel: leads.channel,
      service: leads.service,
      status: leads.status,
      packageName: leads.packageName,
      pickupCity: leads.pickupCity,
      dropCity: leads.dropCity,
      preferredDate: leads.preferredDate,
      travelMonth: leads.travelMonth,
      groupSize: leads.groupSize,
      adults: leads.adults,
      children: leads.children,
      budget: leads.budget,
      assignedTo: leads.assignedTo,
      assignedToName: assignee.name,
      nextFollowUpAt: leads.nextFollowUpAt,
      firstContactedAt: leads.firstContactedAt,
      chatReceived: leads.chatReceived,
      bookingValue: leads.bookingValue,
      createdAt: leads.createdAt,
      campaign,
    })
    .from(leads)
    .leftJoin(leadAttribution, eq(leadAttribution.leadId, leads.id))
    .leftJoin(assignee, eq(assignee.id, leads.assignedTo))
    .where(where)
    .orderBy(...order)
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const [{ total }] = await db
    .select({ total: count() })
    .from(leads)
    .leftJoin(leadAttribution, eq(leadAttribution.leadId, leads.id))
    .where(where);

  return { rows, total, page, pageSize };
}
export type LeadListRow = Awaited<ReturnType<typeof getLeads>>["rows"][number];

export async function getLead(db: Db, id: string) {
  const [row] = await db
    .select({ lead: leads, attribution: leadAttribution, assignedToName: assignee.name })
    .from(leads)
    .leftJoin(leadAttribution, eq(leadAttribution.leadId, leads.id))
    .leftJoin(assignee, eq(assignee.id, leads.assignedTo))
    .where(eq(leads.id, id));
  return row ?? null;
}

/** Timeline, newest first. actorName null = system. */
export async function getTimeline(db: Db, leadId: string) {
  return db
    .select({
      id: leadActivity.id,
      type: leadActivity.type,
      body: leadActivity.body,
      meta: leadActivity.meta,
      fromStatus: leadActivity.fromStatus,
      toStatus: leadActivity.toStatus,
      createdAt: leadActivity.createdAt,
      actorId: leadActivity.actorId,
      actorName: profiles.name,
    })
    .from(leadActivity)
    .leftJoin(profiles, eq(profiles.id, leadActivity.actorId))
    .where(eq(leadActivity.leadId, leadId))
    .orderBy(desc(leadActivity.createdAt), desc(leadActivity.id));
}

/** Leads from the same phone number (duplicates and earlier enquiries). */
export async function getRelatedLeads(db: Db, leadId: string, phoneE164: string) {
  return db
    .select({ id: leads.id, refCode: leads.refCode, status: leads.status, createdAt: leads.createdAt })
    .from(leads)
    .where(and(eq(leads.phoneE164, phoneE164), sql`${leads.id} <> ${leadId}`))
    .orderBy(desc(leads.createdAt));
}

/**
 * The "Today" screen for one rep (or everyone when repId is omitted):
 * fresh = untouched New leads; overdue = follow-up before today (IST); today = follow-up during today.
 */
export async function getToday(db: Db, opts: { repId?: string; now?: Date } = {}) {
  const now = opts.now ?? new Date();
  const { start, end } = istDayBounds(now);
  const mine = opts.repId ? eq(leads.assignedTo, opts.repId) : undefined;
  const live = isNull(leads.anonymisedAt);
  const cols = {
    id: leads.id,
    refCode: leads.refCode,
    name: leads.name,
    phoneE164: leads.phoneE164,
    channel: leads.channel,
    status: leads.status,
    packageName: leads.packageName,
    nextFollowUpAt: leads.nextFollowUpAt,
    createdAt: leads.createdAt,
    assignedTo: leads.assignedTo,
    assignedToName: assignee.name,
  };
  const base = () => db.select(cols).from(leads).leftJoin(assignee, eq(assignee.id, leads.assignedTo));

  const [fresh, overdue, today] = await Promise.all([
    base().where(and(eq(leads.status, "new"), mine, live)).orderBy(asc(leads.createdAt)),
    base()
      .where(and(inArray(leads.status, OPEN_STATUSES), lt(leads.nextFollowUpAt, start), mine, live))
      .orderBy(asc(leads.nextFollowUpAt)),
    base()
      .where(and(inArray(leads.status, OPEN_STATUSES), gte(leads.nextFollowUpAt, start), lt(leads.nextFollowUpAt, end), mine, live))
      .orderBy(asc(leads.nextFollowUpAt)),
  ]);
  // A New lead with a follow-up shows under "fresh" only.
  const freshIds = new Set(fresh.map((l) => l.id));
  return { fresh, overdue: overdue.filter((l) => !freshIds.has(l.id)), today: today.filter((l) => !freshIds.has(l.id)) };
}

/** Numbers for the Overview page, for leads created in [from, to). */
export async function getOverview(db: Db, range: { from: Date; to: Date }) {
  const inRange = and(gte(leads.createdAt, range.from), lt(leads.createdAt, range.to), isNull(leads.anonymisedAt));
  const booked = sql<number>`count(*) filter (where ${leads.status} = 'booked')::int`;
  const revenue = sql<number>`coalesce(sum(${leads.bookingValue}) filter (where ${leads.status} = 'booked'), 0)::int`;
  const qualifiedPlus = sql<number>`count(*) filter (where ${leads.status} in ('qualified','quotation_sent','negotiation','booked'))::int`;
  const junk = sql<number>`count(*) filter (where ${leads.status} = 'junk')::int`;
  const contactedFast = sql<number>`count(*) filter (where ${leads.firstContactedAt} is not null and ${leads.firstContactedAt} - ${leads.createdAt} <= interval '1 hour')::int`;
  const medianFirstContactMin = sql<number | null>`(percentile_cont(0.5) within group (order by extract(epoch from (${leads.firstContactedAt} - ${leads.createdAt})) / 60) filter (where ${leads.firstContactedAt} is not null))::int`;
  const metrics = { leads: sql<number>`count(*)::int`, qualifiedPlus, booked, revenue, junk };

  const [totals] = await db.select({ ...metrics, contactedFast, medianFirstContactMin }).from(leads).where(inRange);

  const byChannel = await db.select({ channel: leads.channel, ...metrics }).from(leads).where(inRange).groupBy(leads.channel).orderBy(desc(sql`count(*)`));

  const byCampaign = await db
    .select({ campaign: sql<string>`coalesce(${campaign}, '(none)')`, ...metrics })
    .from(leads)
    .leftJoin(leadAttribution, eq(leadAttribution.leadId, leads.id))
    .where(inRange)
    .groupBy(sql`1`)
    .orderBy(desc(sql`count(*)`));

  const byRep = await db
    .select({ repId: leads.assignedTo, repName: assignee.name, ...metrics, contactedFast, medianFirstContactMin })
    .from(leads)
    .leftJoin(assignee, eq(assignee.id, leads.assignedTo))
    .where(inRange)
    .groupBy(leads.assignedTo, assignee.name)
    .orderBy(desc(sql`count(*)`));

  const istDate = sql<string>`to_char(${leads.createdAt} at time zone 'Asia/Kolkata', 'YYYY-MM-DD')`;
  const daily = await db.select({ day: istDate, leads: sql<number>`count(*)::int`, booked }).from(leads).where(inRange).groupBy(sql`1`).orderBy(sql`1`);

  const lostReasons = await db
    .select({ reason: leads.lostReason, n: sql<number>`count(*)::int` })
    .from(leads)
    .where(and(inRange, eq(leads.status, "lost")))
    .groupBy(leads.lostReason)
    .orderBy(desc(sql`count(*)`));

  return { totals, byChannel, byCampaign, byRep, daily, lostReasons };
}

/** Call-guide playbooks that apply to this lead, with their items and this lead's answers. */
export async function getPlaybooksForLead(db: Db, lead: Parameters<typeof playbookMatches>[1] & { id: string }) {
  const all = await db.select().from(playbooks).where(eq(playbooks.active, true)).orderBy(asc(playbooks.position), asc(playbooks.name));
  const matching = all.filter((p) => playbookMatches(p.conditions, lead));
  if (!matching.length) return [];
  const items = await db
    .select()
    .from(playbookItems)
    .where(
      inArray(
        playbookItems.playbookId,
        matching.map((p) => p.id),
      ),
    )
    .orderBy(asc(playbookItems.position));
  const answers = await db.select().from(leadAnswers).where(eq(leadAnswers.leadId, lead.id));
  const answerOf = new Map(answers.map((a) => [a.itemId, a]));
  return matching.map((p) => ({
    ...p,
    items: items.filter((i) => i.playbookId === p.id).map((i) => ({ ...i, answer: answerOf.get(i.id) ?? null })),
  }));
}

/** Team members for assignment pickers and filters. */
export async function getTeam(db: Db) {
  return db
    .select({ id: profiles.id, name: profiles.name, role: profiles.role, active: profiles.active, inRotation: profiles.inRotation })
    .from(profiles)
    .orderBy(desc(profiles.active), asc(profiles.name));
}
