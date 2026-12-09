import "server-only";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { leadActivity, leadAnswers, leads, playbookItems, profiles, type Lead, type LeadAnswerField } from "@/lib/db/schema";
import type { Db } from "@/lib/db/types";
import { OPEN_STATUSES } from "./transitions";

/** Everyday lead changes. Each one writes the lead and its timeline entry in one transaction. */

type Actor = { id: string };
export type MutationResult<T = Lead> = { ok: true; data: T } | { ok: false; error: string };

const fmt = (d: Date) => d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

async function getLead(tx: Db, leadId: string) {
  const [lead] = await tx.select().from(leads).where(eq(leads.id, leadId)).for("update");
  return lead;
}

export async function addNote(db: Db, leadId: string, actor: Actor, text: string): Promise<MutationResult<null>> {
  const body = text.trim();
  if (!body) return { ok: false, error: "Write something first." };
  if (body.length > 4000) return { ok: false, error: "Keep notes under 4,000 characters." };
  return db.transaction(async (tx) => {
    const lead = await getLead(tx, leadId);
    if (!lead) return { ok: false, error: "Lead not found." };
    await tx.insert(leadActivity).values({ leadId, actorId: actor.id, type: "note", body });
    await tx.update(leads).set({ updatedAt: new Date() }).where(eq(leads.id, leadId));
    return { ok: true, data: null };
  });
}

export const CALL_OUTCOMES = ["answered", "no_answer", "busy", "wrong_number"] as const;
export type CallOutcome = (typeof CALL_OUTCOMES)[number];
const OUTCOME_LABEL: Record<CallOutcome, string> = { answered: "Answered", no_answer: "No answer", busy: "Busy / call back", wrong_number: "Wrong number" };

/**
 * Logs a call. An answered call on a New lead moves it to Contacted (needs a follow-up, like any open status).
 * Any call counts as contact for "called within 1 hour" (first_contacted_at).
 */
export async function logCall(
  db: Db,
  leadId: string,
  actor: Actor,
  input: { outcome: CallOutcome; nextFollowUpAt?: Date; note?: string },
  now: Date = new Date(),
): Promise<MutationResult> {
  if (!CALL_OUTCOMES.includes(input.outcome)) return { ok: false, error: "Choose how the call went." };
  if (input.nextFollowUpAt && input.nextFollowUpAt.getTime() < now.getTime() - 60_000) return { ok: false, error: "The follow-up must be in the future." };
  return db.transaction(async (tx) => {
    const lead = await getLead(tx, leadId);
    if (!lead) return { ok: false, error: "Lead not found." };
    const toContacted = lead.status === "new" && input.outcome === "answered";
    if (toContacted && !input.nextFollowUpAt) return { ok: false, error: "Set the next follow-up." };

    const patch: Partial<typeof leads.$inferInsert> = { lastContactedAt: now };
    if (!lead.firstContactedAt) patch.firstContactedAt = now;
    if (input.nextFollowUpAt && OPEN_STATUSES.includes(lead.status)) patch.nextFollowUpAt = input.nextFollowUpAt;
    if (toContacted) patch.status = "contacted";
    const [updated] = await tx.update(leads).set(patch).where(eq(leads.id, leadId)).returning();

    await tx.insert(leadActivity).values({
      leadId,
      actorId: actor.id,
      type: "call",
      body: `Call — ${OUTCOME_LABEL[input.outcome]}${input.nextFollowUpAt ? ` · follow up ${fmt(input.nextFollowUpAt)}` : ""}${input.note ? ` — ${input.note.trim()}` : ""}`,
      meta: { outcome: input.outcome },
      createdAt: now,
    });
    if (toContacted) {
      await tx.insert(leadActivity).values({ leadId, actorId: actor.id, type: "status", body: "New → Contacted", fromStatus: "new", toStatus: "contacted", createdAt: new Date(now.getTime() + 1) });
    }
    return { ok: true, data: updated };
  });
}

/** WhatsApp opened from the CRM (we can't see whether a message was sent). */
export async function logWhatsApp(db: Db, leadId: string, actor: Actor, now: Date = new Date()): Promise<MutationResult<null>> {
  return db.transaction(async (tx) => {
    const lead = await getLead(tx, leadId);
    if (!lead) return { ok: false, error: "Lead not found." };
    await tx.insert(leadActivity).values({ leadId, actorId: actor.id, type: "whatsapp", body: "WhatsApp opened with the message template", createdAt: now });
    await tx.update(leads).set({ lastContactedAt: now, ...(lead.firstContactedAt ? {} : { firstContactedAt: now }) }).where(eq(leads.id, leadId));
    return { ok: true, data: null };
  });
}

export async function setFollowUp(db: Db, leadId: string, actor: Actor, at: Date, now: Date = new Date()): Promise<MutationResult> {
  if (at.getTime() < now.getTime() - 60_000) return { ok: false, error: "The follow-up must be in the future." };
  return db.transaction(async (tx) => {
    const lead = await getLead(tx, leadId);
    if (!lead) return { ok: false, error: "Lead not found." };
    if (!OPEN_STATUSES.includes(lead.status)) return { ok: false, error: "Closed leads don't need a follow-up." };
    const [updated] = await tx.update(leads).set({ nextFollowUpAt: at }).where(eq(leads.id, leadId)).returning();
    await tx.insert(leadActivity).values({ leadId, actorId: actor.id, type: "follow_up", body: `Follow-up set for ${fmt(at)}` });
    return { ok: true, data: updated };
  });
}

export async function reassignLead(db: Db, leadId: string, actor: Actor, toRepId: string): Promise<MutationResult> {
  return db.transaction(async (tx) => {
    const lead = await getLead(tx, leadId);
    if (!lead) return { ok: false, error: "Lead not found." };
    if (lead.assignedTo === toRepId) return { ok: true, data: lead };
    const [rep] = await tx.select({ name: profiles.name, active: profiles.active }).from(profiles).where(eq(profiles.id, toRepId));
    if (!rep || !rep.active) return { ok: false, error: "Choose an active team member." };
    const [updated] = await tx.update(leads).set({ assignedTo: toRepId }).where(eq(leads.id, leadId)).returning();
    await tx.insert(leadActivity).values({ leadId, actorId: actor.id, type: "assign", body: `Reassigned to ${rep.name}`, meta: { from: lead.assignedTo, to: toRepId } });
    return { ok: true, data: updated };
  });
}

export async function setChatReceived(db: Db, leadId: string, actor: Actor, received: boolean): Promise<MutationResult> {
  return db.transaction(async (tx) => {
    const lead = await getLead(tx, leadId);
    if (!lead) return { ok: false, error: "Lead not found." };
    const [updated] = await tx.update(leads).set({ chatReceived: received }).where(eq(leads.id, leadId)).returning();
    await tx.insert(leadActivity).values({ leadId, actorId: actor.id, type: "whatsapp", body: received ? "Marked: customer messaged on WhatsApp" : "Unmarked: customer messaged on WhatsApp" });
    return { ok: true, data: updated };
  });
}

const tripSchema = z
  .object({
    packageName: z.string().trim().max(200),
    packageSlug: z.string().trim().max(200),
    tripType: z.string().trim().max(60),
    groupSize: z.string().trim().max(60),
    travelMonth: z.string().trim().max(60),
    budget: z.string().trim().max(60),
    hotelCategory: z.string().trim().max(60),
    pickupCity: z.string().trim().max(120),
    email: z.union([z.string().trim().toLowerCase().email(), z.literal("")]),
  })
  .partial();

const TRIP_LABEL: Record<keyof z.infer<typeof tripSchema>, string> = {
  packageName: "Package",
  packageSlug: "Package",
  tripType: "Trip type",
  groupSize: "Group size",
  travelMonth: "Travel month",
  budget: "Budget",
  hotelCategory: "Hotel",
  pickupCity: "Pickup",
  email: "Email",
};

export async function updateTripDetails(db: Db, leadId: string, actor: Actor, input: z.input<typeof tripSchema>): Promise<MutationResult> {
  const parsed = tripSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the details." };
  const entries = Object.entries(parsed.data) as [keyof typeof TRIP_LABEL, string][];
  if (!entries.length) return { ok: false, error: "Nothing to save." };
  return db.transaction(async (tx) => {
    const lead = await getLead(tx, leadId);
    if (!lead) return { ok: false, error: "Lead not found." };
    const patch = Object.fromEntries(entries.map(([k, v]) => [k, v === "" ? null : v]));
    const changed = entries.filter(([k, v]) => (lead[k] ?? "") !== v);
    if (!changed.length) return { ok: true, data: lead };
    const [updated] = await tx.update(leads).set(patch).where(eq(leads.id, leadId)).returning();
    await tx.insert(leadActivity).values({
      leadId,
      actorId: actor.id,
      type: "note",
      body: `Trip details: ${changed.map(([k, v]) => `${TRIP_LABEL[k]} → ${v || "—"}`).join(", ")}`,
      meta: { kind: "trip_update" },
    });
    return { ok: true, data: updated };
  });
}

/** Call-guide answer fields → lead columns. */
const ANSWER_FIELD: Record<LeadAnswerField, keyof Lead> = {
  travel_month: "travelMonth",
  group_size: "groupSize",
  budget: "budget",
  hotel_category: "hotelCategory",
  pickup_city: "pickupCity",
  trip_type: "tripType",
};

/** Saves a call-guide answer; if the question fills a lead field, updates that field too. */
export async function saveAnswer(db: Db, leadId: string, actor: Actor, itemId: string, value: string): Promise<MutationResult<null>> {
  const v = value.trim();
  if (!v) return { ok: false, error: "Type an answer." };
  if (v.length > 500) return { ok: false, error: "Keep answers under 500 characters." };
  return db.transaction(async (tx) => {
    const lead = await getLead(tx, leadId);
    if (!lead) return { ok: false, error: "Lead not found." };
    const [item] = await tx.select().from(playbookItems).where(and(eq(playbookItems.id, itemId), eq(playbookItems.kind, "question")));
    if (!item) return { ok: false, error: "Question not found." };
    if (item.answerType === "choice" && item.options?.length && !item.options.includes(v)) return { ok: false, error: "Pick one of the options." };

    await tx
      .insert(leadAnswers)
      .values({ leadId, itemId, value: v, answeredBy: actor.id })
      .onConflictDoUpdate({ target: [leadAnswers.leadId, leadAnswers.itemId], set: { value: v, answeredBy: actor.id, answeredAt: new Date() } });
    if (item.mapsTo && ANSWER_FIELD[item.mapsTo]) {
      await tx.update(leads).set({ [ANSWER_FIELD[item.mapsTo]]: v }).where(eq(leads.id, leadId));
    }
    await tx.insert(leadActivity).values({ leadId, actorId: actor.id, type: "answer", body: `${item.text} → ${v}`, meta: { itemId } });
    return { ok: true, data: null };
  });
}
