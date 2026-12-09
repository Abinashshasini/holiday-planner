import { beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { leadActivity, leadAttribution, leads } from "@/lib/db/schema";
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
    const r = await createLead(t.db, { ...base, attribution: { utmSource: "google", utmCampaign: "odisha-winter", gclid: "abc" } }, null);
    expect(r.kind).toBe("created");
    if (r.kind !== "created") return;
    expect(r.lead).toMatchObject({ phoneE164: "+919876543210", status: "new", assignedTo: asha.id, name: "Ravi Kumar" });
    expect(r.lead.refCode).toMatch(/^HP-\d{4}-0001$/);
    expect(r.assignedToName).toBe("Asha");
    const [attr] = await t.db.select().from(leadAttribution).where(eq(leadAttribution.leadId, r.lead.id));
    expect(attr).toMatchObject({ utmCampaign: "odisha-winter", gclid: "abc" });
    const acts = await t.db.select().from(leadActivity).where(eq(leadActivity.leadId, r.lead.id));
    expect(acts.map((a) => a.type).sort()).toEqual(["assign", "created"]);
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
});
