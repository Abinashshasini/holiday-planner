import { beforeAll, describe, expect, it } from "vitest";
import type { Db } from "@/lib/db/types";
import { createTestDb } from "@/lib/test/db";
import { leadStats, listWebsiteLeads, saveWebsiteLead, sourceLabel, unsavedLead, WebsiteLeadError } from "./website-leads";

let db: Db;
const NOW = new Date("2026-12-11T10:00:00Z"); // 15:30 IST

beforeAll(async () => {
  db = (await createTestDb()).db;
});

describe("website leads", () => {
  it("saves a lead with its campaign", async () => {
    const r = await saveWebsiteLead(db, { kind: "whatsapp", name: "Ravi", phone: "98611 51591", page: "/packages/puri", utmSource: "facebook", utmCampaign: "dec" }, NOW);
    expect(r.kind).toBe("new");
    expect(r.lead.phoneE164).toBe("+919861151591");
    expect(r.lead.utmCampaign).toBe("dec");
  });

  it("updates the same row to the latest interest when the number taps again", async () => {
    const r = await saveWebsiteLead(db, { kind: "call", name: "Ravi", phone: "+91 98611 51591", page: "/car-booking", service: "cab" }, new Date(NOW.getTime() + 3600_000));
    expect(r.kind).toBe("repeat");
    expect(r.lead.repeatCount).toBe(1);
    expect(r.lead.kind).toBe("call");
    expect(r.lead.page).toBe("/car-booking");
    expect(r.lead.service).toBe("cab");
    expect(r.lead.packageName).toBeNull(); // the earlier package doesn't stick to the new tap
    expect(r.lead.utmCampaign).toBe("dec"); // the first ad is kept
    const { total } = await listWebsiteLeads(db, { range: "all" }, NOW);
    expect(total).toBe(1);
  });

  it("stores trip details from the trip form and keeps them on a later plain tap", async () => {
    const T = new Date(NOW.getTime() - 60 * 86_400_000); // long ago, so the counts below don't change
    const r = await saveWebsiteLead(
      db,
      { kind: "whatsapp", name: "Mita", phone: "9338000001", trigger: "timer", packageName: "Gangasagar Mela", travelMonth: "Jan 2027", adults: 4, children: 2, fromCity: "Kolkata", hotel: "3 star", message: "Mother uses a wheelchair" },
      T,
    );
    expect(r.lead).toMatchObject({ trigger: "timer", travelMonth: "Jan 2027", adults: 4, children: 2, fromCity: "Kolkata", hotel: "3 star" });
    const tap = await saveWebsiteLead(db, { kind: "call", name: "Mita", phone: "9338000001", page: "/contact" }, new Date(T.getTime() + 60_000));
    expect(tap.kind).toBe("repeat");
    expect(tap.lead).toMatchObject({ trigger: "tap", travelMonth: "Jan 2027", adults: 4, children: 2, message: "Mother uses a wheelchair" });
    const again = await saveWebsiteLead(db, { kind: "whatsapp", name: "Mita", phone: "9338000001", trigger: "rfi", adults: 2, children: 0 }, new Date(T.getTime() + 120_000));
    expect(again.lead).toMatchObject({ trigger: "rfi", adults: 2, children: 0, travelMonth: "Jan 2027" });
  });

  it("is still the same row days later", async () => {
    const r = await saveWebsiteLead(db, { kind: "whatsapp", name: "Ravi", phone: "9861151591", page: "/packages/puri", packageName: "Puri 3 days", gclid: "g1" }, new Date(NOW.getTime() + 5 * 86_400_000));
    expect(r.kind).toBe("repeat");
    expect(r.lead.repeatCount).toBe(2);
    expect(r.lead.packageName).toBe("Puri 3 days");
    expect(r.lead.gclid).toBe("g1"); // came back from a new ad
    expect(r.lead.utmCampaign).toBeNull();
  });

  it("refuses a bad number", async () => {
    await expect(saveWebsiteLead(db, { kind: "call", name: "X Y", phone: "1234567890" })).rejects.toBeInstanceOf(WebsiteLeadError);
  });

  it("filters by type, search and date", async () => {
    await saveWebsiteLead(db, { kind: "call", name: "Meena Sahu", phone: "9437000012" }, NOW);
    expect((await listWebsiteLeads(db, { kind: "call", range: "all" }, NOW)).total).toBe(1);
    expect((await listWebsiteLeads(db, { q: "meena" }, NOW)).rows[0].name).toBe("Meena Sahu");
    expect((await listWebsiteLeads(db, { q: "94370" }, NOW)).total).toBe(1);
    expect((await listWebsiteLeads(db, { range: "today" }, NOW)).total).toBe(1); // Ravi's latest tap is 5 days later
    const s = await leadStats(db, NOW);
    expect(s.today).toBe(2);
  });

  it("labels the source", () => {
    expect(sourceLabel({ utmSource: "facebook", utmMedium: "paid", utmCampaign: "gangasagar", gclid: null, fbclid: null, referrer: null })).toBe("Meta ad · gangasagar");
    expect(sourceLabel({ utmSource: null, utmMedium: null, utmCampaign: null, gclid: "abc", fbclid: null, referrer: null })).toBe("Google ad");
    expect(sourceLabel({ utmSource: null, utmMedium: null, utmCampaign: null, gclid: null, fbclid: null, referrer: "https://www.justdial.com/x" })).toBe("justdial.com");
    expect(sourceLabel({ utmSource: null, utmMedium: null, utmCampaign: null, gclid: null, fbclid: null, referrer: null })).toBe("Direct / search");
  });

  it("saves an ad-form lead once, even if the platform sends it twice", async () => {
    const T = new Date(NOW.getTime() - 90 * 86_400_000);
    const input = { kind: "form" as const, name: "Gita", phone: "+91 77777 00001", trigger: "meta_form" as const, externalId: "meta-123", email: "gita@example.com", utmSource: "facebook", utmCampaign: "puri" };
    const a = await saveWebsiteLead(db, input, T);
    expect(a.kind).toBe("new");
    expect(a.lead).toMatchObject({ kind: "form", trigger: "meta_form", email: "gita@example.com" });
    const b = await saveWebsiteLead(db, input, new Date(T.getTime() + 1000));
    expect(b.kind).toBe("duplicate");
    expect(b.lead.repeatCount).toBe(0);
    expect(sourceLabel(a.lead)).toBe("Meta lead form · puri");
  });

  it("filters by where the lead came from", async () => {
    const meta = await listWebsiteLeads(db, { source: "meta", range: "all" }, NOW);
    expect(meta.rows.every((r) => r.trigger === "meta_form" || r.fbclid || ["facebook", "instagram"].includes(r.utmSource ?? ""))).toBe(true);
    expect(meta.rows.some((r) => r.name === "Gita")).toBe(true);
    const google = await listWebsiteLeads(db, { source: "google", range: "all" }, NOW);
    expect(google.rows.some((r) => r.name === "Gita")).toBe(false);
    const all = (await listWebsiteLeads(db, { range: "all" }, NOW)).total;
    const other = (await listWebsiteLeads(db, { source: "other", range: "all" }, NOW)).total;
    expect(meta.total + google.total + other).toBeGreaterThanOrEqual(all);
  });

  it("saves a lead delivered twice at the same moment only once", async () => {
    const T = new Date(NOW.getTime() - 120 * 86_400_000);
    const meta = { kind: "form" as const, name: "Tara", phone: "+91 77777 00002", trigger: "meta_form" as const, externalId: "meta:555" };
    const a = await Promise.all([saveWebsiteLead(db, meta, T), saveWebsiteLead(db, meta, T), saveWebsiteLead(db, meta, T)]);
    expect(a.map((r) => r.kind).sort()).toEqual(["duplicate", "duplicate", "new"]);
    expect((await listWebsiteLeads(db, { q: "7777700002" })).total).toBe(1);

    // The same person then fills in a Google form: one repeat, even if Google delivers it twice at once.
    const google = { kind: "form" as const, name: "Tara", phone: "7777700002", trigger: "google_form" as const, externalId: "google:777" };
    const b = await Promise.all([saveWebsiteLead(db, google, T), saveWebsiteLead(db, google, T)]);
    expect(b.map((r) => r.kind).sort()).toEqual(["duplicate", "repeat"]);
    const [row] = (await listWebsiteLeads(db, { q: "7777700002" })).rows;
    expect(row).toMatchObject({ repeatCount: 1, externalId: "google:777", trigger: "google_form" });
  });

  it("treats a different lead from the same number as a repeat, not a duplicate", async () => {
    const T = new Date(NOW.getTime() - 120 * 86_400_000);
    const base = { kind: "form" as const, name: "Uma", phone: "7777700003", trigger: "meta_form" as const };
    expect((await saveWebsiteLead(db, { ...base, externalId: "meta:1" }, T)).kind).toBe("new");
    expect((await saveWebsiteLead(db, { ...base, externalId: "meta:2" }, T)).kind).toBe("repeat");
    expect((await saveWebsiteLead(db, { ...base, externalId: "meta:2" }, T)).kind).toBe("duplicate");
    expect((await saveWebsiteLead(db, { kind: "whatsapp", name: "Uma", phone: "7777700003" }, T)).kind).toBe("repeat");
    // Google and Meta ids never collide: same number "1", different platforms.
    expect((await saveWebsiteLead(db, { ...base, trigger: "google_form", externalId: "google:1" }, T)).kind).toBe("repeat");
  });

  it("builds an unsaved lead with every field present", () => {
    const l = unsavedLead({ kind: "form", name: "X", phoneE164: "+919000000000", email: "x@y.z" });
    expect(l.id).toBe("unsaved");
    expect(l.email).toBe("x@y.z");
    expect(l.gclid).toBeNull();
    expect(l.travelMonth).toBeNull();
  });
});
