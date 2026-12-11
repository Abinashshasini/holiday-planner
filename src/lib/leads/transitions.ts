import "server-only";
import { and, eq, inArray, isNotNull } from "drizzle-orm";
import { crmSettings, leadActivity, leadAnswers, leads, playbookItems, playbooks, type Lead, type LeadStatus, type PlaybookConditions } from "@/lib/db/schema";
import type { Db } from "@/lib/db/types";

/** The single place that decides which status moves are allowed and what each needs. */

export const PIPELINE: LeadStatus[] = ["new", "contacted", "qualified", "quotation_sent", "negotiation", "booked"];
export const OPEN_STATUSES: LeadStatus[] = ["new", "contacted", "qualified", "quotation_sent", "negotiation"];
export const CLOSED_STATUSES: LeadStatus[] = ["booked", "lost", "junk"];

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  quotation_sent: "Quotation sent",
  negotiation: "Negotiation",
  booked: "Booked",
  lost: "Lost",
  junk: "Junk",
};

export type Role = "admin" | "sales";

/** Statuses a lead can move to. Forward through the pipeline, or Lost/Junk; only an admin can reopen Lost/Junk. */
export function allowedNext(status: LeadStatus, role: Role): LeadStatus[] {
  if (status === "booked") return [];
  if (status === "lost" || status === "junk") return role === "admin" ? ["contacted"] : [];
  const i = PIPELINE.indexOf(status);
  return [...PIPELINE.slice(i + 1), "lost", "junk"];
}

export type TransitionInput = {
  to: LeadStatus;
  reason?: string; // Lost / Junk
  bookingValue?: number; // Booked, whole rupees
  travelDate?: string; // Booked, YYYY-MM-DD
  nextFollowUpAt?: Date; // every open status except New
  note?: string;
};

/** Side effects the caller runs after a successful move (Step 7 wires these to Meta / Google). */
export type SideEffect = "report_qualified" | "report_booked";

export type TransitionCheck =
  | { ok: true; patch: Partial<typeof leads.$inferInsert>; sideEffects: SideEffect[] }
  | { ok: false; error: string; missingAnswers?: string[] };

/**
 * Pure rule check: given the lead, who is moving it, the input and any unanswered required
 * call-guide questions, either refuses with a reason or returns the exact fields to write.
 */
export function checkTransition(
  lead: Pick<Lead, "status" | "firstContactedAt">,
  role: Role,
  input: TransitionInput,
  opts: { now: Date; lostReasons: string[]; junkReasons: string[]; missingAnswers: string[] },
): TransitionCheck {
  const { to } = input;
  if (to === lead.status) return { ok: false, error: `The lead is already ${STATUS_LABEL[to]}.` };
  if (!allowedNext(lead.status, role).includes(to)) {
    const reopen = (lead.status === "lost" || lead.status === "junk") && role !== "admin";
    return { ok: false, error: reopen ? "Only an admin can reopen a lost or junk lead." : `Can't move from ${STATUS_LABEL[lead.status]} to ${STATUS_LABEL[to]}.` };
  }
  if (opts.missingAnswers.length) {
    return { ok: false, error: `Answer the required call-guide questions before ${STATUS_LABEL[to]}.`, missingAnswers: opts.missingAnswers };
  }

  const patch: Partial<typeof leads.$inferInsert> = { status: to };
  const sideEffects: SideEffect[] = [];

  if (to === "lost" || to === "junk") {
    const reasons = to === "lost" ? opts.lostReasons : opts.junkReasons;
    const reason = input.reason?.trim();
    if (!reason) return { ok: false, error: "Choose a reason." };
    if (reasons.length && !reasons.includes(reason)) return { ok: false, error: "Choose one of the listed reasons." };
    if (to === "lost") patch.lostReason = reason;
    else patch.junkReason = reason;
    patch.nextFollowUpAt = null;
  } else if (to === "booked") {
    const v = input.bookingValue;
    if (v === undefined || !Number.isFinite(v) || v <= 0) return { ok: false, error: "Enter the booking value in rupees." };
    if (!input.travelDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.travelDate)) return { ok: false, error: "Enter the travel date." };
    patch.bookingValue = Math.round(v);
    patch.travelDate = input.travelDate;
    patch.nextFollowUpAt = null;
    sideEffects.push("report_booked");
  } else {
    // Open statuses (and reopening) always need a next step.
    if (!input.nextFollowUpAt) return { ok: false, error: "Set the next follow-up." };
    if (input.nextFollowUpAt.getTime() < opts.now.getTime() - 60_000) return { ok: false, error: "The follow-up must be in the future." };
    patch.nextFollowUpAt = input.nextFollowUpAt;
    if (lead.status === "lost" || lead.status === "junk") {
      patch.lostReason = null;
      patch.junkReason = null;
    }
    if (to === "qualified") sideEffects.push("report_qualified");
  }

  if (lead.status === "new" && !lead.firstContactedAt) patch.firstContactedAt = opts.now;
  return { ok: true, patch, sideEffects };
}

/** Does a playbook's condition set match this lead? Empty list = any. */
export function playbookMatches(conditions: PlaybookConditions, lead: Pick<Lead, "channel" | "status" | "tripType" | "service">): boolean {
  if (conditions.services?.length && !conditions.services.includes(lead.service)) return false;
  if (conditions.channels.length && !conditions.channels.includes(lead.channel)) return false;
  if (conditions.statuses.length && !conditions.statuses.includes(lead.status)) return false;
  if (conditions.tripTypes.length && !(lead.tripType && conditions.tripTypes.includes(lead.tripType))) return false;
  return true;
}

/** Required call-guide questions (for moving to `to`) that this lead hasn't answered yet. */
export async function missingRequiredAnswers(db: Db, lead: Lead, to: LeadStatus): Promise<string[]> {
  const rows = await db
    .select({ itemId: playbookItems.id, text: playbookItems.text, conditions: playbooks.conditions })
    .from(playbookItems)
    .innerJoin(playbooks, eq(playbooks.id, playbookItems.playbookId))
    .where(and(eq(playbooks.active, true), eq(playbookItems.requiredForStatus, to), isNotNull(playbookItems.requiredForStatus)));
  const relevant = rows.filter((r) => playbookMatches(r.conditions, lead));
  if (!relevant.length) return [];
  const answered = await db
    .select({ itemId: leadAnswers.itemId })
    .from(leadAnswers)
    .where(
      and(
        eq(leadAnswers.leadId, lead.id),
        inArray(
          leadAnswers.itemId,
          relevant.map((r) => r.itemId),
        ),
      ),
    );
  const done = new Set(answered.map((a) => a.itemId));
  return relevant.filter((r) => !done.has(r.itemId)).map((r) => r.text);
}

export type ChangeStatusResult = { ok: true; lead: Lead; sideEffects: SideEffect[] } | { ok: false; error: string; missingAnswers?: string[] };

/** Moves a lead to a new status: locks the row, checks every rule, writes the lead and the timeline entry together. */
export async function changeStatus(
  db: Db,
  leadId: string,
  actor: { id: string; role: Role },
  input: TransitionInput,
  now: Date = new Date(),
): Promise<ChangeStatusResult> {
  return db.transaction(async (tx) => {
    const [lead] = await tx.select().from(leads).where(eq(leads.id, leadId)).for("update");
    if (!lead) return { ok: false, error: "Lead not found." };

    const [settings] = await tx.select().from(crmSettings).where(eq(crmSettings.id, 1));
    const missing = PIPELINE.includes(input.to) ? await missingRequiredAnswers(tx, lead, input.to) : [];
    const check = checkTransition(lead, actor.role, input, {
      now,
      lostReasons: settings?.lostReasons ?? [],
      junkReasons: settings?.junkReasons ?? [],
      missingAnswers: missing,
    });
    if (!check.ok) return check;

    const [updated] = await tx.update(leads).set(check.patch).where(eq(leads.id, leadId)).returning();
    const detail =
      input.to === "lost" || input.to === "junk"
        ? ` · ${input.reason}`
        : input.to === "booked"
          ? ` · ₹${updated.bookingValue?.toLocaleString("en-IN")} · travelling ${updated.travelDate}`
          : "";
    await tx.insert(leadActivity).values({
      leadId,
      actorId: actor.id,
      type: "status",
      body: `${STATUS_LABEL[lead.status]} → ${STATUS_LABEL[input.to]}${detail}${input.note ? ` — ${input.note}` : ""}`,
      fromStatus: lead.status,
      toStatus: input.to,
      createdAt: now,
    });
    return { ok: true, lead: updated, sideEffects: check.sideEffects };
  });
}
