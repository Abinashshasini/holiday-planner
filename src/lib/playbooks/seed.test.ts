import { describe, expect, it } from "vitest";
import { asc, eq } from "drizzle-orm";
import { leadAnswers, playbookItems, playbooks } from "@/lib/db/schema";
import { addRep, createTestDb } from "@/lib/test/db";
import { createLead } from "@/lib/leads/create-lead";
import { saveAnswer } from "@/lib/leads/mutations";
import { seed } from "../../../scripts/seed-data";
import { DEFAULT_PLAYBOOKS } from "./defaults";

describe("seed", () => {
  it("inserts the default playbooks with translations, and --reset-playbooks replaces edited ones", async () => {
    const { db, client } = await createTestDb();
    expect(await seed(db)).toMatchObject({ playbooks: DEFAULT_PLAYBOOKS.length, removed: 0 });
    expect(await seed(db)).toMatchObject({ playbooks: 0 }); // idempotent

    const rows = await db.select().from(playbookItems).orderBy(asc(playbookItems.position));
    expect(rows).toHaveLength(DEFAULT_PLAYBOOKS.reduce((n, p) => n + p.items.length, 0));
    const kit = rows.find((r) => r.text === "Welcome kit ready in the car")!;
    expect(kit).toMatchObject({ kind: "task", options: ["Welcome drinks", "2 water bottles (500 ml)", "Jagannath photo", "Flower bouquet"] });
    expect(kit.i18n.or?.text).toBe("ଗାଡ଼ିରେ ୱେଲକମ୍ କିଟ୍ ପ୍ରସ୍ତୁତ");

    // an answer against an old item goes with it on reset
    const rep = await addRep(db, client);
    const lead = (await createLead(db, { channel: "manual", name: "Ravi", phone: "9000000041" })).lead;
    expect(await saveAnswer(db, lead.id, rep, kit.id, "Jagannath photo")).toMatchObject({ ok: true });
    await db.update(playbooks).set({ name: "Edited" });

    expect(await seed(db, { resetPlaybooks: true })).toMatchObject({ removed: DEFAULT_PLAYBOOKS.length, playbooks: DEFAULT_PLAYBOOKS.length });
    expect((await db.select().from(playbooks)).map((p) => p.name).sort()).toEqual(DEFAULT_PLAYBOOKS.map((p) => p.name).sort());
    expect(await db.select().from(leadAnswers).where(eq(leadAnswers.leadId, lead.id))).toHaveLength(0);
  });
});
