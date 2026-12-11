import { beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { leadActivity, leadAnswers, leadAttribution, leads, playbookItems, playbooks } from "@/lib/db/schema";
import { addRep, createTestDb } from "@/lib/test/db";
import { createLead, LeadInputError } from "./create-lead";

describe("createLead", () => {
  let t: Awaited<ReturnType<typeof createTestDb>>;
  let asha: Awaited<ReturnType<typeof addRep>>;
  beforeEach(async () => {
    t = await createTestDb();
    asha = await addRep(t.db, t.client, { name: "Asha" });
  });

  const base = { channel: "website_form" as const, name: "Ravi Kumar", phone: "98765 43210", packageName: "Puri Konark 3N" };

  it("creates, normalises the phone, assigns and writes the timeline", async () => {
    const r = await createLead(t.db, { ...base, adults: 2, children: 1, travelMonth: "Jan 2027", attribution: { utmSource: "google", utmCampaign: "odisha-winter", gclid: "abc" } }, null);
    expect(r.kind).toBe("created");
    if (r.kind !== "created") return;
    expect(r.lead).toMatchObject({ phoneE164: "+919876543210", status: "new", assignedTo: asha.id, name: "Ravi Kumar" });
    expect(r.lead).toMatchObject({ adults: 2, children: 1, travelMonth: "Jan 2027" });
    expect(r.lead.refCode).toMatch(/^HP-\d{4}-0001$/);
    expect(r.assignedToName).toBe("Asha");
    const [attr] = await t.db.select().from(leadAttribution).where(eq(leadAttribution.leadId, r.lead.id));
    expect(attr).toMatchObject({ utmCampaign: "odisha-winter", gclid: "abc" });
    const acts = await t.db.select().from(leadActivity).where(eq(leadActivity.leadId, r.lead.id));
    expect(acts.map((a) => a.type).sort()).toEqual(["assign", "created"]);
    expect(acts.find((a) => a.type === "created")?.body).toContain("2 adults, 1 child");
  });

  it("numbers ref codes per IST month", async () => {
    const dec = new Date("2026-12-31T10:00:00Z");
    const jan = new Date("2026-12-31T19:00:00Z"); // 00:30 IST on 1 Jan 2027
    const a = await createLead(t.db, { ...base, phone: "9000000001", createdAt: dec });
    const b = await createLead(t.db, { ...base, phone: "9000000002", createdAt: dec });
    const c = await createLead(t.db, { ...base, phone: "9000000003", createdAt: jan });
    expect([a, b, c].map((r) => r.lead.refCode)).toEqual(["HP-2612-0001", "HP-2612-0002", "HP-2701-0001"]);
  });

  it("rejects an invalid phone and a missing name", async () => {
    await expect(createLead(t.db, { ...base, phone: "12345" })).rejects.toBeInstanceOf(LeadInputError);
    await expect(createLead(t.db, { ...base, name: "  " })).rejects.toThrow("Name is required");
  });

  it("logs a repeat enquiry on an open lead instead of creating a new one", async () => {
    const first = await createLead(t.db, base);
    const again = await createLead(t.db, { ...base, phone: "+91 98765-43210", channel: "meta_form", packageName: "Gangasagar 2N" });
    expect(again).toMatchObject({ kind: "duplicate", lead: { id: first.lead.id } });
    expect(await t.db.select().from(leads)).toHaveLength(1);
    const dup = await t.db.select().from(leadActivity).where(eq(leadActivity.type, "duplicate"));
    expect(dup).toHaveLength(1);
    expect(dup[0].body).toContain("Gangasagar 2N");
  });

  it("starts fresh (linked) when the earlier lead was lost or junk", async () => {
    const first = await createLead(t.db, base);
    await t.db.update(leads).set({ status: "lost", lostReason: "Price" }).where(eq(leads.id, first.lead.id));
    const again = await createLead(t.db, base);
    expect(again.kind).toBe("created");
    expect(again.lead.duplicateOf).toBe(first.lead.id);
  });

  it("treats the same phone after 30 days as a new lead", async () => {
    await createLead(t.db, { ...base, createdAt: new Date("2026-10-01T06:00:00Z") });
    const later = await createLead(t.db, { ...base, createdAt: new Date("2026-11-15T06:00:00Z") });
    expect(later.kind).toBe("created");
    expect(later.lead.duplicateOf).toBeNull();
  });

  it("is idempotent on the Meta lead id (webhook retries, re-imports)", async () => {
    const meta = { ...base, channel: "meta_form" as const, attribution: { metaLeadId: "1234567890", metaCampaignName: "Puri Dec" } };
    const a = await createLead(t.db, meta);
    const b = await createLead(t.db, { ...meta, phone: "9111111111" }); // even with a different phone
    expect(b).toMatchObject({ kind: "already_imported", lead: { id: a.lead.id } });
    expect(await t.db.select().from(leads)).toHaveLength(1);
  });

  it("leaves the lead unassigned when nobody is in rotation", async () => {
    await t.client.query(`update profiles set in_rotation = false`);
    const r = await createLead(t.db, base);
    expect(r).toMatchObject({ kind: "created", assignedTo: null, lead: { assignedTo: null } });
  });

  describe("added after a phone call", () => {
    const later = () => new Date(Date.now() + 3_600_000);

    it("goes to the chosen executive, saved as Contacted with the answers filled in", async () => {
      const rahul = await addRep(t.db, t.client, { name: "Rahul" });
      const [pb] = await t.db.insert(playbooks).values({ name: "First call" }).returning();
      const [adults] = await t.db.insert(playbookItems).values({ playbookId: pb.id, kind: "question", text: "Adults?", answerType: "number", mapsTo: "adults" }).returning();
      const [hotel] = await t.db.insert(playbookItems).values({ playbookId: pb.id, kind: "question", text: "Hotel?", answerType: "choice", options: ["2★", "3★", "4★"], mapsTo: "hotel_category" }).returning();
      const [ages] = await t.db.insert(playbookItems).values({ playbookId: pb.id, kind: "question", text: "Ages?", answerType: "text" }).returning();
      const followUp = later();

      const r = await createLead(
        t.db,
        { ...base, channel: "manual", foundVia: "Phone call", assignTo: rahul.id, contacted: { nextFollowUpAt: followUp }, answers: { [adults.id]: "4", [hotel.id]: "3★", [ages.id]: "6, 9" } },
        asha.id,
      );
      expect(r).toMatchObject({ kind: "created", assignedTo: rahul.id, lead: { status: "contacted", adults: 4, hotelCategory: "3★", nextFollowUpAt: followUp } });
      if (r.kind !== "created") return;
      expect(r.lead.firstContactedAt).toEqual(r.lead.createdAt);
      expect(await t.db.select().from(leadAnswers).where(eq(leadAnswers.leadId, r.lead.id))).toHaveLength(3);
      const acts = await t.db.select().from(leadActivity).where(eq(leadActivity.leadId, r.lead.id));
      expect(acts.find((a) => a.type === "assign")?.body).toBe("Assigned to Rahul (chosen when adding)");
      expect(acts.find((a) => a.type === "status")).toMatchObject({ fromStatus: "new", toStatus: "contacted", actorId: asha.id });
      expect(acts.find((a) => a.type === "answer")?.body).toContain("Hotel? → 3★");
    });

    it("rejects a bad answer or an inactive executive without saving anything", async () => {
      const [pb] = await t.db.insert(playbooks).values({ name: "First call" }).returning();
      const [hotel] = await t.db.insert(playbookItems).values({ playbookId: pb.id, kind: "question", text: "Hotel?", answerType: "choice", options: ["2★", "3★"] }).returning();
      await expect(createLead(t.db, { ...base, answers: { [hotel.id]: "7★" } })).rejects.toThrow("Hotel?: Pick one of the options.");
      const off = await addRep(t.db, t.client, { active: false });
      await expect(createLead(t.db, { ...base, assignTo: off.id })).rejects.toThrow("Choose an active team member.");
      await expect(createLead(t.db, { ...base, contacted: { nextFollowUpAt: new Date(Date.now() - 86_400_000) } })).rejects.toThrow("future");
      expect(await t.db.select().from(leads)).toHaveLength(0);
    });

    it("without a chosen executive, still uses the rotation", async () => {
      const r = await createLead(t.db, { ...base, contacted: { nextFollowUpAt: later() } });
      expect(r).toMatchObject({ kind: "created", assignedTo: asha.id, lead: { status: "contacted" } });
    });
  });

  it("records car rentals as their own service, with the cab call guide only", async () => {
    const { seed } = await import("../../../scripts/seed-data");
    await seed(t.db);
    const r = await createLead(t.db, { ...base, service: "cab", packageName: undefined }, asha.id);
    expect(r).toMatchObject({ kind: "created", lead: { service: "cab" } });
    const { getPlaybooksForLead } = await import("./queries");
    const names = (await getPlaybooksForLead(t.db, r.lead)).map((p) => p.name);
    expect(names).toEqual(["Car rental"]);
    const tour = await createLead(t.db, { ...base, phone: "9000000077" });
    expect((await getPlaybooksForLead(t.db, tour.lead)).map((p) => p.name)).toEqual(["First call — trip details"]);
  });
});
