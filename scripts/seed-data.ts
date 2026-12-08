import { sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "../src/lib/db/schema";
import type { PlaybookConditions } from "../src/lib/db/schema";

type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

type SeedItem = Omit<typeof schema.playbookItems.$inferInsert, "playbookId" | "position">;

const PLAYBOOKS: { name: string; position: number; conditions: PlaybookConditions; items: SeedItem[] }[] = [
  {
    name: "First call — every new lead",
    position: 0,
    conditions: { channels: [], statuses: ["new", "contacted"], tripTypes: [] },
    items: [
      { kind: "section", text: "Open: “Hi {name}, I'm calling from Holiday Planner about the {package} enquiry you sent. Is this a good time for 2 minutes?”" },
      { kind: "question", text: "When are you planning to travel?", answerType: "text", mapsTo: "travel_month", requiredForStatus: "qualified", tip: "If they say “just checking”, ask about dates first; it shows how serious they are." },
      { kind: "question", text: "How many people, and any children or seniors?", answerType: "text", mapsTo: "group_size", requiredForStatus: "qualified" },
      { kind: "question", text: "Which hotel category do you prefer?", answerType: "choice", options: ["3★", "4★", "5★", "Not sure"], mapsTo: "hotel_category" },
      { kind: "question", text: "Where will you start from (city / station / airport)?", answerType: "text", mapsTo: "pickup_city" },
      { kind: "question", text: "Roughly what budget per person?", answerType: "choice", options: ["Under ₹8,000", "₹8,000–15,000", "₹15,000–25,000", "Above ₹25,000"], mapsTo: "budget", requiredForStatus: "qualified" },
      { kind: "section", text: "Close: agree the next step and a time. “I'll WhatsApp you the itinerary and price by 6 PM today.” Set the follow-up before hanging up." },
    ],
  },
  {
    name: "Gangasagar pilgrims",
    position: 1,
    conditions: { channels: [], statuses: [], tripTypes: ["Pilgrimage"] },
    items: [
      { kind: "question", text: "Are you coming for the Makar Sankranti Mela dates or another time?", answerType: "choice", options: ["Mela dates", "Before Mela", "After Mela"] },
      { kind: "question", text: "Any senior citizens who need help with walking or the ferry?", answerType: "text" },
      { kind: "section", text: "Mela week fills up early: mention that hotels near the ghat are limited and offer to hold rooms with an advance." },
    ],
  },
  {
    name: "Negotiation — price objections",
    position: 2,
    conditions: { channels: [], statuses: ["quotation_sent", "negotiation"], tripTypes: [] },
    items: [
      { kind: "question", text: "Which other quote are you comparing with, and what does it include?", answerType: "text" },
      { kind: "section", text: "“Too expensive”: compare like for like (hotel category, private AC car, sightseeing, darshan help). Offer 3★ instead of 4★ before any discount." },
      { kind: "question", text: "When will you decide?", answerType: "date" },
    ],
  },
];

const DEFAULT_SETTINGS: typeof schema.crmSettings.$inferInsert = {
  id: 1,
  businessHoursStart: "09:00",
  businessHoursEnd: "21:00",
  newLeadCap: 5,
  lostReasons: ["Price", "Dates changed", "Booked elsewhere", "No response", "Just exploring", "Other"],
  junkReasons: ["Spam", "Test", "Wrong number", "Duplicate", "Not a real enquiry"],
  whatsappTemplate: "Hi {name}, this is {rep} from Holiday Planner about your {package} enquiry ({ref}). When is a good time to talk?",
};

/**
 * Safe to run any number of times:
 * - settings row is inserted only if missing (existing edits are kept)
 * - playbooks are inserted only if there are none yet
 */
export async function seed(db: Db): Promise<{ settings: "created" | "kept"; playbooks: number }> {
  return db.transaction(async (tx) => {
    const inserted = await tx.insert(schema.crmSettings).values(DEFAULT_SETTINGS).onConflictDoNothing().returning({ id: schema.crmSettings.id });

    const [{ count }] = await tx.select({ count: sql<number>`count(*)::int` }).from(schema.playbooks);
    let created = 0;
    if (count === 0) {
      for (const pb of PLAYBOOKS) {
        const [row] = await tx
          .insert(schema.playbooks)
          .values({ name: pb.name, position: pb.position, conditions: pb.conditions, active: true })
          .returning({ id: schema.playbooks.id });
        await tx.insert(schema.playbookItems).values(pb.items.map((it, i) => ({ ...it, playbookId: row.id, position: i })));
        created++;
      }
    }
    return { settings: inserted.length ? "created" : "kept", playbooks: created };
  });
}
