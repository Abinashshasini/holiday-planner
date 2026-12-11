import { beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { leadActivity, leads, playbookItems, playbooks } from "@/lib/db/schema";
import { addRep, createTestDb } from "@/lib/test/db";
import { istAt } from "@/lib/time";
import { createLead } from "./create-lead";
import { addNote, logCall, reassignLead, saveAnswer, setFollowUp, updateTripDetails } from "./mutations";
import { changeStatus } from "./transitions";
import { getLead, getLeads, getOverview, getPlaybooksForLead, getTimeline, getToday } from "./queries";

const now = istAt("2026-12-08", "11:00");

describe("lead actions and queries", () => {
  let t: Awaited<ReturnType<typeof createTestDb>>;
  let asha: Awaited<ReturnType<typeof addRep>>;
  let bikash: Awaited<ReturnType<typeof addRep>>;
  beforeEach(async () => {
    t = await createTestDb();
    asha = await addRep(t.db, t.client, { name: "Asha" });
    bikash = await addRep(t.db, t.client, { name: "Bikash", inRotation: false });
  });
  const mk = (phone: string, over: Record<string, unknown> = {}) =>
    createLead(t.db, { channel: "website_form", name: `Lead ${phone}`, phone, createdAt: istAt("2026-12-08", "09:30"), ...over }).then((r) => r.lead);

  it("logCall: answered moves New → Contacted and needs a follow-up", async () => {
    const l = await mk("9000000001");
    expect(await logCall(t.db, l.id, asha, { outcome: "answered" }, now)).toEqual({ ok: false, error: "Set the next follow-up." });
    const r = await logCall(t.db, l.id, asha, { outcome: "answered", nextFollowUpAt: istAt("2026-12-09", "11:00") }, now);
    expect(r).toMatchObject({ ok: true, data: { status: "contacted", firstContactedAt: now, lastContactedAt: now } });
    const nr = await mk("9000000002");
    const r2 = await logCall(t.db, nr.id, asha, { outcome: "no_answer" }, now);
    expect(r2).toMatchObject({ ok: true, data: { status: "new", firstContactedAt: now } });
  });

  it("notes, follow-ups, reassign and trip details all land on the timeline", async () => {
    const l = await mk("9000000003");
    expect(await addNote(t.db, l.id, asha, "  ")).toMatchObject({ ok: false });
    await addNote(t.db, l.id, asha, "Prefers sea-view hotel");
    expect(await setFollowUp(t.db, l.id, asha, istAt("2026-12-01", "10:00"), now)).toMatchObject({ ok: false });
    await setFollowUp(t.db, l.id, asha, istAt("2026-12-10", "10:00"), now);
    expect(await reassignLead(t.db, l.id, asha, bikash.id)).toMatchObject({ ok: true, data: { assignedTo: bikash.id } });
    expect(await updateTripDetails(t.db, l.id, asha, { adults: -1 })).toMatchObject({ ok: false });
    const trip = await updateTripDetails(t.db, l.id, asha, { adults: 4, children: 1, travelMonth: "Jan 2027", email: "" });
    expect(trip).toMatchObject({ ok: true, data: { adults: 4, children: 1, travelMonth: "Jan 2027" } });
    const tl = await getTimeline(t.db, l.id);
    const bodies = tl.map((a) => a.body).join(" | ");
    expect(bodies).toContain("Prefers sea-view hotel");
    expect(bodies).toContain("Follow-up set");
    expect(bodies).toContain("Reassigned to Bikash");
    expect(bodies).toContain("Adults → 4, Children → 1, Travel month → Jan 2027");
    expect(bodies).not.toContain("Email"); // unchanged fields are not logged
    expect(tl.find((a) => a.type === "note")?.actorName).toBe("Asha");
  });

  it("saveAnswer validates choice options and upserts", async () => {
    const l = await mk("9000000004");
    const [pb] = await t.db.insert(playbooks).values({ name: "All" }).returning();
    const [q] = await t.db.insert(playbookItems).values({ playbookId: pb.id, kind: "question", text: "Hotel?", answerType: "choice", options: ["3 star", "4 star"], mapsTo: "hotel_category" }).returning();
    expect(await saveAnswer(t.db, l.id, asha, q.id, "7 star")).toMatchObject({ ok: false });
    await saveAnswer(t.db, l.id, asha, q.id, "3 star");
    await saveAnswer(t.db, l.id, asha, q.id, "4 star");
    const pbs = await getPlaybooksForLead(t.db, l);
    expect(pbs[0].items[0].answer?.value).toBe("4 star");
    expect((await getLead(t.db, l.id))?.lead.hotelCategory).toBe("4 star");
  });

  it("getLeads filters by status, search, campaign and pages", async () => {
    const a = await mk("9876500001", { name: "Sunita Das", attribution: { utmCampaign: "puri-dec" } });
    await mk("9876500002", { name: "Rahul Sen", channel: "meta_form", attribution: { metaCampaignName: "puri-dec" } });
    await mk("9876500003", { name: "Mina" });
    await changeStatus(t.db, a.id, { id: asha.id, role: "sales" }, { to: "junk", reason: "Spam" }, now);

    expect((await getLeads(t.db)).total).toBe(3);
    expect((await getLeads(t.db, { status: "open" })).total).toBe(2);
    expect((await getLeads(t.db, { q: "sunita" })).rows[0].name).toBe("Sunita Das");
    expect((await getLeads(t.db, { q: "500002" })).rows[0].name).toBe("Rahul Sen");
    expect((await getLeads(t.db, { q: "+91 98765 00003" })).rows[0].name).toBe("Mina");
    expect((await getLeads(t.db, { q: "100%" })).total).toBe(0);
    const camp = await getLeads(t.db, { campaign: "puri-dec" });
    expect(camp.total).toBe(2);
    expect(camp.rows.every((r) => r.campaign === "puri-dec")).toBe(true);
    const p2 = await getLeads(t.db, { pageSize: 2, page: 2 });
    expect(p2.rows).toHaveLength(1);
    expect(p2.rows[0].assignedToName).toBe("Asha");
  });

  it("getToday splits fresh, overdue and due-today in IST", async () => {
    const fresh = await mk("9000000011");
    const overdue = await mk("9000000012");
    const today = await mk("9000000013");
    const tomorrow = await mk("9000000014");
    const ac = { id: asha.id, role: "sales" as const };
    await changeStatus(t.db, overdue.id, ac, { to: "contacted", nextFollowUpAt: istAt("2026-12-08", "10:00") }, istAt("2026-12-07", "10:00"));
    await t.db.update(leads).set({ nextFollowUpAt: istAt("2026-12-07", "18:00") }).where(eq(leads.id, overdue.id));
    await changeStatus(t.db, today.id, ac, { to: "contacted", nextFollowUpAt: istAt("2026-12-08", "23:30") }, now);
    await changeStatus(t.db, tomorrow.id, ac, { to: "contacted", nextFollowUpAt: istAt("2026-12-09", "00:30") }, now);
    const r = await getToday(t.db, { repId: asha.id, now });
    expect(r.fresh.map((l) => l.id)).toEqual([fresh.id]);
    expect(r.overdue.map((l) => l.id)).toEqual([overdue.id]);
    expect(r.today.map((l) => l.id)).toEqual([today.id]);
    expect((await getToday(t.db, { repId: bikash.id, now })).fresh).toHaveLength(0);
  });

  it("getOverview totals, splits and speed-to-contact", async () => {
    const a = await mk("9000000021", { attribution: { utmCampaign: "c1" } });
    const b = await mk("9000000022", { channel: "meta_form" });
    await mk("9000000023");
    const ac = { id: asha.id, role: "sales" as const };
    await logCall(t.db, a.id, asha, { outcome: "answered", nextFollowUpAt: istAt("2026-12-09", "10:00") }, istAt("2026-12-08", "09:50")); // 20 min
    await changeStatus(t.db, a.id, ac, { to: "booked", bookingValue: 40000, travelDate: "2027-01-05" }, now);
    await changeStatus(t.db, b.id, ac, { to: "lost", reason: "Price" }, istAt("2026-12-08", "12:30")); // 3h
    const o = await getOverview(t.db, { from: istAt("2026-12-01", "00:00"), to: istAt("2027-01-01", "00:00") });
    expect(o.totals).toMatchObject({ leads: 3, booked: 1, revenue: 40000, qualifiedPlus: 1, contactedFast: 1 });
    expect(o.byChannel.find((c) => c.channel === "website_form")?.leads).toBe(2);
    expect(o.byCampaign.find((c) => c.campaign === "c1")?.revenue).toBe(40000);
    expect(o.byRep[0]).toMatchObject({ repName: "Asha", leads: 3 });
    expect(o.daily).toEqual([{ day: "2026-12-08", leads: 3, booked: 1 }]);
    expect(o.lostReasons).toEqual([{ reason: "Price", n: 1 }]);
    const acts = await t.db.select().from(leadActivity).where(eq(leadActivity.leadId, b.id));
    expect(acts.some((x) => x.toStatus === "lost")).toBe(true);
  });
});

describe("call-guide answers: tasks, numbers and dates", () => {
  let t: Awaited<ReturnType<typeof createTestDb>>;
  let rep: Awaited<ReturnType<typeof addRep>>;
  beforeEach(async () => {
    t = await createTestDb();
    rep = await addRep(t.db, t.client);
  });

  it("ticks tasks and sub-ticks, and unticking removes the answer", async () => {
    const l = (await createLead(t.db, { channel: "manual", name: "Ravi", phone: "9000000031" })).lead;
    const [pb] = await t.db.insert(playbooks).values({ name: "After booking" }).returning();
    const [simple] = await t.db.insert(playbookItems).values({ playbookId: pb.id, kind: "task", text: "Collect advance" }).returning();
    const [kit] = await t.db.insert(playbookItems).values({ playbookId: pb.id, kind: "task", text: "Welcome kit", options: ["Drinks", "Water", "Photo"] }).returning();

    expect(await saveAnswer(t.db, l.id, rep, simple.id, "yes")).toMatchObject({ ok: false });
    expect(await saveAnswer(t.db, l.id, rep, simple.id, "done")).toEqual({ ok: true, data: null });
    expect(await saveAnswer(t.db, l.id, rep, kit.id, "Photo | Drinks")).toEqual({ ok: true, data: null });
    expect(await saveAnswer(t.db, l.id, rep, kit.id, "Cake")).toMatchObject({ ok: false });

    let pbs = await getPlaybooksForLead(t.db, l);
    expect(pbs[0].items.map((i) => i.answer?.value)).toEqual(["done", "Drinks | Photo"]); // admin's order kept

    await saveAnswer(t.db, l.id, rep, simple.id, "");
    pbs = await getPlaybooksForLead(t.db, l);
    expect(pbs[0].items[0].answer).toBeNull();
    const tl = (await getTimeline(t.db, l.id)).map((a) => a.body);
    expect(tl).toContain("Welcome kit → 2/3 done (Drinks | Photo)");
    expect(tl).toContain("Collect advance → unticked");
  });

  it("fills adults/children as numbers and the arrival date as a date", async () => {
    const l = (await createLead(t.db, { channel: "manual", name: "Ravi", phone: "9000000032" })).lead;
    const [pb] = await t.db.insert(playbooks).values({ name: "First call" }).returning();
    const [adults] = await t.db.insert(playbookItems).values({ playbookId: pb.id, kind: "question", text: "Adults?", answerType: "number", mapsTo: "adults" }).returning();
    const [arrive] = await t.db.insert(playbookItems).values({ playbookId: pb.id, kind: "question", text: "Arrival?", answerType: "date", mapsTo: "preferred_date" }).returning();
    const [place] = await t.db.insert(playbookItems).values({ playbookId: pb.id, kind: "question", text: "Places?", answerType: "text", mapsTo: "package_name" }).returning();

    expect(await saveAnswer(t.db, l.id, rep, adults.id, "two")).toMatchObject({ ok: false, error: "Enter a whole number." });
    expect(await saveAnswer(t.db, l.id, rep, arrive.id, "next week")).toMatchObject({ ok: false, error: "Enter a date." });
    await saveAnswer(t.db, l.id, rep, adults.id, "3");
    await saveAnswer(t.db, l.id, rep, arrive.id, "2027-01-14");
    await saveAnswer(t.db, l.id, rep, place.id, "Puri, Konark");
    const lead = (await getLead(t.db, l.id))!.lead;
    expect(lead).toMatchObject({ adults: 3, preferredDate: "2027-01-14", packageName: "Puri, Konark" });
  });
});
