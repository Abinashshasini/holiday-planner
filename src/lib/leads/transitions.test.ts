import { beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { leadActivity, leads, playbookItems, playbooks } from "@/lib/db/schema";
import { addRep, createTestDb } from "@/lib/test/db";
import { createLead } from "./create-lead";
import { saveAnswer } from "./mutations";
import { allowedNext, changeStatus, checkTransition } from "./transitions";

const now = new Date("2026-12-08T06:00:00Z");
const later = new Date("2026-12-09T06:00:00Z");
const opts = { now, lostReasons: ["Price", "Other"], junkReasons: ["Spam"], missingAnswers: [] as string[] };
const newLead = { status: "new" as const, firstContactedAt: null };

describe("allowedNext", () => {
  it("moves forward or to lost/junk", () => {
    expect(allowedNext("contacted", "sales")).toEqual(["qualified", "quotation_sent", "negotiation", "booked", "lost", "junk"]);
  });
  it("booked is final; only admins reopen lost/junk", () => {
    expect(allowedNext("booked", "admin")).toEqual([]);
    expect(allowedNext("lost", "sales")).toEqual([]);
    expect(allowedNext("junk", "admin")).toEqual(["contacted"]);
  });
});

describe("checkTransition (pure)", () => {
  it("refuses backwards and same-status moves", () => {
    expect(checkTransition({ status: "qualified", firstContactedAt: now }, "admin", { to: "contacted", nextFollowUpAt: later }, opts).ok).toBe(false);
    expect(checkTransition(newLead, "sales", { to: "new" }, opts).ok).toBe(false);
  });
  it("needs a follow-up in the future for open statuses", () => {
    expect(checkTransition(newLead, "sales", { to: "contacted" }, opts)).toMatchObject({ ok: false, error: "Set the next follow-up." });
    expect(checkTransition(newLead, "sales", { to: "contacted", nextFollowUpAt: new Date("2026-12-07T06:00:00Z") }, opts).ok).toBe(false);
    const ok = checkTransition(newLead, "sales", { to: "contacted", nextFollowUpAt: later }, opts);
    expect(ok).toMatchObject({ ok: true, patch: { status: "contacted", nextFollowUpAt: later, firstContactedAt: now } });
  });
  it("needs a listed reason for lost/junk and clears the follow-up", () => {
    expect(checkTransition(newLead, "sales", { to: "lost" }, opts).ok).toBe(false);
    expect(checkTransition(newLead, "sales", { to: "lost", reason: "Made up" }, opts).ok).toBe(false);
    expect(checkTransition(newLead, "sales", { to: "junk", reason: "Spam" }, opts)).toMatchObject({ ok: true, patch: { junkReason: "Spam", nextFollowUpAt: null } });
  });
  it("needs a value and travel date for booked, and reports it", () => {
    const lead = { status: "negotiation" as const, firstContactedAt: now };
    expect(checkTransition(lead, "sales", { to: "booked", bookingValue: 0, travelDate: "2027-01-10" }, opts).ok).toBe(false);
    expect(checkTransition(lead, "sales", { to: "booked", bookingValue: 45000 }, opts).ok).toBe(false);
    expect(checkTransition(lead, "sales", { to: "booked", bookingValue: 45000.4, travelDate: "2027-01-10" }, opts)).toMatchObject({
      ok: true,
      patch: { bookingValue: 45000, travelDate: "2027-01-10" },
      sideEffects: ["report_booked"],
    });
  });
  it("blocks on missing required answers", () => {
    const r = checkTransition({ status: "contacted", firstContactedAt: now }, "sales", { to: "qualified", nextFollowUpAt: later }, { ...opts, missingAnswers: ["Travel month?"] });
    expect(r).toMatchObject({ ok: false, missingAnswers: ["Travel month?"] });
  });
  it("reopening clears the old reason", () => {
    expect(checkTransition({ status: "lost", firstContactedAt: now }, "admin", { to: "contacted", nextFollowUpAt: later }, opts)).toMatchObject({
      ok: true,
      patch: { lostReason: null, junkReason: null },
    });
  });
});

describe("changeStatus (database)", () => {
  let t: Awaited<ReturnType<typeof createTestDb>>;
  let rep: Awaited<ReturnType<typeof addRep>>;
  let leadId: string;
  beforeEach(async () => {
    t = await createTestDb();
    rep = await addRep(t.db, t.client);
    leadId = (await createLead(t.db, { channel: "meta_form", name: "Ravi", phone: "9876543210", tripType: "Family" })).lead.id;
  });
  const actor = () => ({ id: rep.id, role: "sales" as const });

  it("writes the lead and a status activity together", async () => {
    const r = await changeStatus(t.db, leadId, actor(), { to: "contacted", nextFollowUpAt: later, note: "Wants Puri" }, now);
    expect(r).toMatchObject({ ok: true, lead: { status: "contacted", firstContactedAt: now } });
    const [act] = await t.db.select().from(leadActivity).where(eq(leadActivity.type, "status"));
    expect(act).toMatchObject({ fromStatus: "new", toStatus: "contacted", actorId: rep.id });
    expect(act.body).toContain("Wants Puri");
  });

  it("enforces required call-guide answers from matching playbooks only", async () => {
    const [pb] = await t.db.insert(playbooks).values({ name: "Meta", conditions: { channels: ["meta_form"], statuses: [], tripTypes: [] } }).returning();
    const [q] = await t.db.insert(playbookItems).values({ playbookId: pb.id, kind: "question", text: "Travel month?", answerType: "text", mapsTo: "travel_month", requiredForStatus: "qualified" }).returning();
    const [other] = await t.db.insert(playbooks).values({ name: "Website", conditions: { channels: ["website_form"], statuses: [], tripTypes: [] } }).returning();
    await t.db.insert(playbookItems).values({ playbookId: other.id, kind: "question", text: "Not for Meta", answerType: "text", requiredForStatus: "qualified" });

    await changeStatus(t.db, leadId, actor(), { to: "contacted", nextFollowUpAt: later }, now);
    const blocked = await changeStatus(t.db, leadId, actor(), { to: "qualified", nextFollowUpAt: later }, now);
    expect(blocked).toMatchObject({ ok: false, missingAnswers: ["Travel month?"] });

    expect(await saveAnswer(t.db, leadId, actor(), q.id, "January")).toEqual({ ok: true, data: null });
    const [l] = await t.db.select().from(leads).where(eq(leads.id, leadId));
    expect(l.travelMonth).toBe("January"); // maps_to filled the lead field
    const ok = await changeStatus(t.db, leadId, actor(), { to: "qualified", nextFollowUpAt: later }, now);
    expect(ok).toMatchObject({ ok: true, sideEffects: ["report_qualified"] });
  });

  it("satisfies the database rules for booked", async () => {
    const r = await changeStatus(t.db, leadId, actor(), { to: "booked", bookingValue: 38500, travelDate: "2027-01-12" }, now);
    expect(r).toMatchObject({ ok: true, lead: { status: "booked", bookingValue: 38500, nextFollowUpAt: null } });
    expect(await changeStatus(t.db, leadId, { id: rep.id, role: "admin" }, { to: "contacted", nextFollowUpAt: later }, now)).toMatchObject({ ok: false });
  });

  it("returns an error for an unknown lead", async () => {
    expect(await changeStatus(t.db, "00000000-0000-4000-8000-999999999999", actor(), { to: "junk", reason: "Spam" })).toEqual({ ok: false, error: "Lead not found." });
  });
});
