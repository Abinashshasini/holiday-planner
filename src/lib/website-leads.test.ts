import { beforeAll, describe, expect, it } from "vitest";
import type { Db } from "@/lib/db/types";
import { createTestDb } from "@/lib/test/db";
import { leadStats, listWebsiteLeads, saveWebsiteLead, sourceLabel, WebsiteLeadError } from "./website-leads";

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

  it("counts a second tap from the same number as a repeat, not a new row", async () => {
    const r = await saveWebsiteLead(db, { kind: "call", name: "Ravi", phone: "+91 98611 51591" }, new Date(NOW.getTime() + 3600_000));
    expect(r.kind).toBe("repeat");
    expect(r.lead.repeatCount).toBe(1);
    const { total } = await listWebsiteLeads(db, {}, NOW);
    expect(total).toBe(1);
  });

  it("starts a new row after 24 hours", async () => {
    const r = await saveWebsiteLead(db, { kind: "call", name: "Ravi", phone: "9861151591" }, new Date(NOW.getTime() + 26 * 3600_000));
    expect(r.kind).toBe("new");
  });

  it("refuses a bad number", async () => {
    await expect(saveWebsiteLead(db, { kind: "call", name: "X Y", phone: "1234567890" })).rejects.toBeInstanceOf(WebsiteLeadError);
  });

  it("filters by type, search and date", async () => {
    await saveWebsiteLead(db, { kind: "call", name: "Meena Sahu", phone: "9437000012" }, NOW);
    expect((await listWebsiteLeads(db, { kind: "call" }, new Date(NOW.getTime() + 30 * 3600_000))).total).toBe(2);
    expect((await listWebsiteLeads(db, { q: "meena" }, NOW)).rows[0].name).toBe("Meena Sahu");
    expect((await listWebsiteLeads(db, { q: "94370" }, NOW)).total).toBe(1);
    expect((await listWebsiteLeads(db, { range: "today" }, NOW)).total).toBe(2);
    const s = await leadStats(db, NOW);
    expect(s.today).toBe(2);
    expect(s.weekFromAds).toBe(1);
  });

  it("labels the source", () => {
    expect(sourceLabel({ utmSource: "facebook", utmMedium: "paid", utmCampaign: "gangasagar", gclid: null, fbclid: null, referrer: null })).toBe("Meta ad · gangasagar");
    expect(sourceLabel({ utmSource: null, utmMedium: null, utmCampaign: null, gclid: "abc", fbclid: null, referrer: null })).toBe("Google ad");
    expect(sourceLabel({ utmSource: null, utmMedium: null, utmCampaign: null, gclid: null, fbclid: null, referrer: "https://www.justdial.com/x" })).toBe("justdial.com");
    expect(sourceLabel({ utmSource: null, utmMedium: null, utmCampaign: null, gclid: null, fbclid: null, referrer: null })).toBe("Direct / search");
  });
});
