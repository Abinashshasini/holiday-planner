// Validates one call-guide answer (or task ticks) and works out what to store. Pure: no database.
// Used by saveAnswer() on the lead page and by createLead() when answers are taken while adding a lead.
import type { Lead, LeadAnswerField, leads, playbookItems } from "@/lib/db/schema";
import { TASK_SEPARATOR } from "@/lib/playbooks/i18n";

type Item = Pick<typeof playbookItems.$inferSelect, "kind" | "text" | "answerType" | "options" | "mapsTo">;

/** Call-guide answer fields → lead columns. */
export const ANSWER_FIELD: Record<LeadAnswerField, keyof Lead> = {
  package_name: "packageName",
  drop_city: "dropCity",
  pickup_time: "pickupTime",
  trip_days: "tripDays",
  trip_type: "tripType",
  travel_month: "travelMonth",
  preferred_date: "preferredDate",
  adults: "adults",
  children: "children",
  group_size: "groupSize",
  budget: "budget",
  hotel_category: "hotelCategory",
  pickup_city: "pickupCity",
};
const NUMBER_FIELDS: LeadAnswerField[] = ["adults", "children", "trip_days"];
const TIME_FIELDS: LeadAnswerField[] = ["pickup_time"];
const isTime = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const DATE_FIELDS: LeadAnswerField[] = ["preferred_date"];
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

export type PreparedAnswer =
  | {
      ok: true;
      /** Value to store; "" means remove the answer (unticked task). */
      stored: string;
      /** Lead columns to update, when the question fills one. */
      field: Partial<typeof leads.$inferInsert> | null;
      /** Timeline text. */
      log: string;
    }
  | { ok: false; error: string };

/**
 * - question: any text; choice must be one of the options; number = whole number; date = YYYY-MM-DD; time = HH:MM.
 * - task without sub-ticks: "done" ticks it, "" unticks it.
 * - task with sub-ticks: ticked options joined by " | " (stored in the admin's order); "" unticks all.
 */
export function prepareAnswer(item: Item, value: string): PreparedAnswer {
  const v = value.trim();
  if (v.length > 500) return { ok: false, error: "Keep answers under 500 characters." };
  if (item.kind === "section") return { ok: false, error: "Question not found." };

  if (item.kind === "task") {
    if (item.options?.length) {
      const ticked = v ? v.split(TASK_SEPARATOR).map((o) => o.trim()) : [];
      if (ticked.some((o) => !item.options!.includes(o))) return { ok: false, error: "Unknown checklist item." };
      const stored = item.options.filter((o) => ticked.includes(o)).join(TASK_SEPARATOR);
      return { ok: true, stored, field: null, log: `${item.text} → ${stored ? `${ticked.length}/${item.options.length} done (${stored})` : "unticked"}` };
    }
    if (v && v !== "done") return { ok: false, error: "Tasks are either done or not." };
    return { ok: true, stored: v, field: null, log: `${item.text} → ${v ? "done" : "unticked"}` };
  }

  if (!v) return { ok: false, error: "Type an answer." };
  if (item.answerType === "choice" && item.options?.length && !item.options.includes(v)) return { ok: false, error: "Pick one of the options." };
  const numeric = item.answerType === "number" || (item.mapsTo != null && NUMBER_FIELDS.includes(item.mapsTo));
  if (numeric && !/^\d{1,3}$/.test(v)) return { ok: false, error: "Enter a whole number." };
  const dated = item.answerType === "date" || (item.mapsTo != null && DATE_FIELDS.includes(item.mapsTo));
  if (dated && !isDate(v)) return { ok: false, error: "Enter a date." };
  const timed = item.answerType === "time" || (item.mapsTo != null && TIME_FIELDS.includes(item.mapsTo));
  if (timed && !isTime(v)) return { ok: false, error: "Enter a time." };
  if (item.mapsTo === "trip_days" && Number(v) < 1) return { ok: false, error: "At least 1 day." };
  const field: Partial<typeof leads.$inferInsert> | null =
    item.mapsTo && ANSWER_FIELD[item.mapsTo] ? { [ANSWER_FIELD[item.mapsTo]]: NUMBER_FIELDS.includes(item.mapsTo) ? Number(v) : v } : null;
  return { ok: true, stored: v, field, log: `${item.text} → ${v}` };
}
