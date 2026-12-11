import "server-only";
import { and, desc, eq, gte, inArray, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { leadActivity, leadAnswers, leadAttribution, leadChannel, leadService, leads, playbookItems, refCounters, type Lead } from "@/lib/db/schema";
import type { Db } from "@/lib/db/types";
import { normalizeIndianPhone } from "@/lib/phone";
import { istYearMonth } from "@/lib/time";
import { formatTravellers } from "@/lib/trip";
import { prepareAnswer } from "./answers";
import { assignChosenRep, assignRep } from "./assign";

/** Every lead in the CRM is created through createLead(): website, Meta webhook, CSV import, manual entry. */

export const CHANNEL_LABEL: Record<(typeof leadChannel.enumValues)[number], string> = {
  meta_form: "Instagram form",
  website_form: "Website form",
  whatsapp: "WhatsApp",
  manual: "Manual entry",
};

const DUPLICATE_WINDOW_DAYS = 30;
const OPEN_OR_BOOKED = ["new", "contacted", "qualified", "quotation_sent", "negotiation", "booked"] as const;

const optionalText = (max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

export const attributionSchema = z
  .object({
    utmSource: optionalText(200),
    utmMedium: optionalText(200),
    utmCampaign: optionalText(300),
    utmTerm: optionalText(300),
    utmContent: optionalText(300),
    gclid: optionalText(500),
    fbclid: optionalText(500),
    fbp: optionalText(200),
    fbc: optionalText(500),
    landingPage: optionalText(1000),
    referrer: optionalText(1000),
    firstTouch: z.record(z.string(), z.string()).optional(),
    metaLeadId: optionalText(100),
    metaFormId: optionalText(100),
    metaAdId: optionalText(100),
    metaAdsetId: optionalText(100),
    metaCampaignId: optionalText(100),
    metaCampaignName: optionalText(300),
    metaAdName: optionalText(300),
    eventId: optionalText(100),
    ipHash: optionalText(100),
    userAgent: optionalText(500),
  })
  .partial();

export const createLeadSchema = z.object({
  channel: z.enum(leadChannel.enumValues),
  /** Tour package (default) or car rental. */
  service: z.enum(leadService.enumValues).default("package"),
  name: z.string().trim().min(1, "Name is required").max(120),
  phone: z.string().trim().min(1, "Phone is required"),
  email: z.string().trim().toLowerCase().email().max(200).optional().or(z.literal("").transform(() => undefined)),
  foundVia: optionalText(60),
  packageName: optionalText(200),
  packageSlug: optionalText(200),
  tripType: optionalText(60),
  groupSize: optionalText(60),
  adults: z.number().int().min(0).max(500).optional(),
  children: z.number().int().min(0).max(500).optional(),
  travelMonth: optionalText(60),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  budget: optionalText(60),
  message: optionalText(2000),
  formAnswers: z.record(z.string(), z.string()).optional(),
  consentAt: z.date().optional(),
  createdAt: z.date().optional(), // imports keep the original enquiry time
  attribution: attributionSchema.optional(),
  /** Give the lead to this team member instead of the automatic rotation. */
  assignTo: z.string().uuid().optional(),
  /** The person adding it already spoke to the customer: save as Contacted with this follow-up. */
  contacted: z.object({ nextFollowUpAt: z.date() }).optional(),
  /** Call-guide answers taken on that call: playbook item id → value (same rules as the lead page). */
  answers: z.record(z.string().uuid(), z.string().max(500)).optional(),
});

export type CreateLeadInput = z.input<typeof createLeadSchema>;

export type CreateLeadResult =
  | { kind: "created"; lead: Lead; assignedTo: string | null; assignedToName: string | null; overloaded: boolean }
  | { kind: "duplicate"; lead: Lead; reason: "same_phone_recent" } // added to an existing open/booked lead
  | { kind: "already_imported"; lead: Lead }; // same Meta lead id seen before (webhook retry, re-import)

export class LeadInputError extends Error {}

/** Next ref code for the IST month of `at`, e.g. HP-2612-0042. Atomic: safe under concurrent creates. */
async function nextRefCode(tx: Db, at: Date): Promise<string> {
  const month = istYearMonth(at);
  const [row] = await tx
    .insert(refCounters)
    .values({ month, last: 1 })
    .onConflictDoUpdate({ target: refCounters.month, set: { last: sql`${refCounters.last} + 1` } })
    .returning({ last: refCounters.last });
  return `HP-${month}-${String(row.last).padStart(4, "0")}`;
}

function describeEnquiry(i: z.output<typeof createLeadSchema>): string {
  const bits = [CHANNEL_LABEL[i.channel], i.service === "cab" ? "Car rental" : undefined, i.packageName, i.travelMonth && `travel ${i.travelMonth}`, (i.adults != null || i.groupSize) && formatTravellers(i.adults, i.children, i.groupSize)].filter(Boolean);
  return bits.join(" · ") + (i.message ? ` — “${i.message.slice(0, 200)}”` : "");
}

/**
 * Creates a lead in one transaction: lead + attribution + timeline + assignment.
 * - Same Meta lead id again → returns the existing lead (idempotent webhook / import).
 * - Same phone within 30 days and that lead is open or booked → no new lead; the enquiry is logged on it.
 * - Same phone but that lead was Lost/Junk → a new lead, linked to the old one with duplicate_of.
 * Callers send alerts based on the result (outside the transaction).
 */
export async function createLead(db: Db, rawInput: CreateLeadInput, actorId: string | null = null): Promise<CreateLeadResult> {
  const parsed = createLeadSchema.safeParse(rawInput);
  if (!parsed.success) throw new LeadInputError(parsed.error.issues[0]?.message ?? "Invalid lead");
  const input = parsed.data;
  const phoneE164 = normalizeIndianPhone(input.phone);
  if (!phoneE164) throw new LeadInputError("Enter a valid 10-digit Indian mobile number");
  const createdAt = input.createdAt ?? new Date();
  if (input.contacted && input.contacted.nextFollowUpAt.getTime() < Date.now() - 60_000) {
    throw new LeadInputError("The follow-up must be in the future.");
  }
  const metaLeadId = input.attribution?.metaLeadId;

  const findByMetaId = async (tx: Db) => {
    if (!metaLeadId) return undefined;
    const [row] = await tx
      .select({ lead: leads })
      .from(leadAttribution)
      .innerJoin(leads, eq(leads.id, leadAttribution.leadId))
      .where(eq(leadAttribution.metaLeadId, metaLeadId))
      .limit(1);
    return row?.lead;
  };

  try {
    return await db.transaction(async (tx) => {
      const seen = await findByMetaId(tx);
      if (seen) return { kind: "already_imported", lead: seen } as const;

      const since = new Date(createdAt.getTime() - DUPLICATE_WINDOW_DAYS * 86_400_000);
      const [recent] = await tx
        .select()
        .from(leads)
        .where(and(eq(leads.phoneE164, phoneE164), gte(leads.createdAt, since), isNull(leads.anonymisedAt)))
        .orderBy(desc(leads.createdAt))
        .limit(1);

      if (recent && (OPEN_OR_BOOKED as readonly string[]).includes(recent.status)) {
        await tx.insert(leadActivity).values({
          leadId: recent.id,
          actorId,
          type: "duplicate",
          body: `Enquired again: ${describeEnquiry(input)}`,
          meta: { channel: input.channel, attribution: input.attribution ?? {}, formAnswers: input.formAnswers ?? {} },
        });
        await tx.update(leads).set({ updatedAt: new Date() }).where(eq(leads.id, recent.id));
        return { kind: "duplicate", lead: recent, reason: "same_phone_recent" } as const;
      }

      const refCode = await nextRefCode(tx, createdAt);
      const chosen = input.assignTo ? await assignChosenRep(tx, input.assignTo) : null;
      if (input.assignTo && !chosen) throw new LeadInputError("Choose an active team member.");
      const assignment = chosen ?? (await assignRep(tx));

      // Answers taken on the call: check them all before writing anything.
      const prepared: { itemId: string; stored: string; field: Partial<typeof leads.$inferInsert> | null; log: string }[] = [];
      const answerIds = Object.keys(input.answers ?? {}).filter((id) => input.answers![id].trim());
      if (answerIds.length) {
        const items = await tx.select().from(playbookItems).where(inArray(playbookItems.id, answerIds));
        for (const id of answerIds) {
          const item = items.find((i) => i.id === id);
          if (!item) throw new LeadInputError("A call-guide question no longer exists; reload the page.");
          const p = prepareAnswer(item, input.answers![id]);
          if (!p.ok) throw new LeadInputError(`${item.text}: ${p.error}`);
          if (p.stored) prepared.push({ itemId: id, ...p });
        }
      }
      const fromAnswers = Object.assign({}, ...prepared.map((p) => p.field ?? {})) as Partial<typeof leads.$inferInsert>;

      const [lead] = await tx
        .insert(leads)
        .values({
          refCode,
          service: input.service,
          channel: input.channel,
          foundVia: input.foundVia,
          name: input.name,
          phoneE164,
          email: input.email,
          packageName: input.packageName,
          packageSlug: input.packageSlug,
          tripType: input.tripType,
          groupSize: input.groupSize,
          adults: input.adults,
          children: input.children,
          travelMonth: input.travelMonth,
          preferredDate: input.preferredDate,
          budget: input.budget,
          message: input.message,
          formAnswers: input.formAnswers ?? {},
          ...fromAnswers,
          status: input.contacted ? "contacted" : "new",
          firstContactedAt: input.contacted ? createdAt : null,
          lastContactedAt: input.contacted ? createdAt : null,
          nextFollowUpAt: input.contacted?.nextFollowUpAt ?? null,
          assignedTo: assignment.repId,
          duplicateOf: recent?.id ?? null,
          consentAt: input.consentAt,
          createdAt,
          updatedAt: createdAt,
        })
        .returning();

      if (prepared.length) {
        await tx.insert(leadAnswers).values(prepared.map((p) => ({ leadId: lead.id, itemId: p.itemId, value: p.stored, answeredBy: actorId, answeredAt: createdAt })));
      }

      if (input.attribution && Object.values(input.attribution).some((v) => v !== undefined)) {
        await tx.insert(leadAttribution).values({ leadId: lead.id, ...input.attribution });
      }

      await tx.insert(leadActivity).values([
        {
          leadId: lead.id,
          actorId,
          type: "created",
          body: `Lead created · ${describeEnquiry(input)}${input.foundVia ? ` · found via ${input.foundVia}` : ""}`,
          createdAt,
        },
        {
          leadId: lead.id,
          actorId: null,
          type: "assign",
          body: chosen
            ? `Assigned to ${assignment.repName} (chosen when adding)`
            : assignment.repId
              ? `Assigned to ${assignment.repName}${assignment.overloaded ? " (everyone is at the new-lead cap)" : ""}`
              : "Not assigned: nobody is in the lead rotation",
          meta: { overloaded: assignment.overloaded, chosen: Boolean(chosen) },
          createdAt: new Date(createdAt.getTime() + 1),
        },
        ...(prepared.length
          ? [
              {
                leadId: lead.id,
                actorId,
                type: "answer" as const,
                body: `Call guide on the first call:\n${prepared.map((p) => p.log).join("\n")}`,
                meta: { itemIds: prepared.map((p) => p.itemId) },
                createdAt: new Date(createdAt.getTime() + 3),
              },
            ]
          : []),
        ...(input.contacted
          ? [
              {
                leadId: lead.id,
                actorId,
                type: "status" as const,
                body: "New → Contacted (spoke to them when adding the lead)",
                fromStatus: "new" as const,
                toStatus: "contacted" as const,
                createdAt: new Date(createdAt.getTime() + 4),
              },
            ]
          : []),
        ...(recent
          ? [
              {
                leadId: lead.id,
                actorId: null,
                type: "duplicate" as const,
                body: `Same number as earlier lead ${recent.refCode} (${recent.status}), started fresh`,
                createdAt: new Date(createdAt.getTime() + 2),
              },
            ]
          : []),
      ]);

      return { kind: "created", lead, assignedTo: assignment.repId, assignedToName: assignment.repName, overloaded: assignment.overloaded } as const;
    });
  } catch (err) {
    // Two deliveries of the same Meta lead raced: the unique index stopped the second one.
    if (metaLeadId && /lead_attribution_meta_lead_id_key/.test(String((err as { cause?: unknown }).cause ?? err))) {
      const seen = await findByMetaId(db);
      if (seen) return { kind: "already_imported", lead: seen };
    }
    throw err;
  }
}
