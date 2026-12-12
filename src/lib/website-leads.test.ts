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
});
