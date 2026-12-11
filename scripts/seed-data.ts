import { sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "../src/lib/db/schema";
import { DEFAULT_PLAYBOOKS } from "../src/lib/playbooks/defaults";

type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

// The agency's call process in English, Hindi, Hinglish and Odia (edit in /admin/playbooks once seeded).
const PLAYBOOKS = DEFAULT_PLAYBOOKS;

const DEFAULT_SETTINGS: typeof schema.crmSettings.$inferInsert = {
  id: 1,
  businessHoursStart: "09:00",
  businessHoursEnd: "21:00",
  newLeadCap: 5,
  lostReasons: ["Price", "Dates changed", "Booked elsewhere", "No response", "Just exploring", "Other"],
  junkReasons: ["Spam", "Test", "Wrong number", "Duplicate", "Not a real enquiry"],
  whatsappTemplate: "Hi {name}, this is {rep} from Holiday Planner about your {package} enquiry ({ref}). When is a good time to talk?",
};

async function insertPlaybooks(tx: Db): Promise<number> {
  for (const [position, pb] of PLAYBOOKS.entries()) {
    const [row] = await tx
      .insert(schema.playbooks)
      .values({ name: pb.name, position, conditions: pb.conditions, active: true })
      .returning({ id: schema.playbooks.id });
    await tx.insert(schema.playbookItems).values(
      pb.items.map((it, i) => ({
        playbookId: row.id,
        position: i,
        kind: it.kind,
        text: it.text,
        tip: it.tip,
        answerType: it.answerType,
        options: it.options,
        mapsTo: it.mapsTo,
        requiredForStatus: it.requiredForStatus,
        i18n: it.i18n,
      })),
    );
  }
  return PLAYBOOKS.length;
}

/**
 * Safe to run any number of times:
 * - settings row is inserted only if missing (existing edits are kept)
 * - playbooks are inserted only if there are none yet
 * With `resetPlaybooks`, ALL playbooks (and the answers saved against them) are deleted and the defaults
 * inserted again. Only for setup, before the team relies on saved answers.
 */
export async function seed(db: Db, opts: { resetPlaybooks?: boolean } = {}): Promise<{ settings: "created" | "kept"; playbooks: number; removed: number }> {
  return db.transaction(async (tx) => {
    const inserted = await tx.insert(schema.crmSettings).values(DEFAULT_SETTINGS).onConflictDoNothing().returning({ id: schema.crmSettings.id });

    let removed = 0;
    if (opts.resetPlaybooks) {
      removed = (await tx.delete(schema.playbooks).returning({ id: schema.playbooks.id })).length;
    }
    const [{ count }] = await tx.select({ count: sql<number>`count(*)::int` }).from(schema.playbooks);
    const created = count === 0 ? await insertPlaybooks(tx) : 0;
    return { settings: inserted.length ? "created" : "kept", playbooks: created, removed };
  });
}
