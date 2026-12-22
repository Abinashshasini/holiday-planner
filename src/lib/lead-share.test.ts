import { describe, expect, it } from "vitest";
import { leadsCsv, leadShareText, leadsShareText, tripLine } from "./lead-share";
import type { WebsiteLead } from "./website-leads";

const lead = {
  id: "11111111-1111-1111-1111-111111111111",
  createdAt: new Date("2026-12-12T03:50:00Z"),
  lastTapAt: new Date("2026-12-12T04:10:00Z"),
  repeatCount: 0,
  kind: "whatsapp",
  name: "Mita Das",
  phoneE164: "+919861100021",
  service: "package",
  packageName: "Gangasagar Mela 2027",
  page: "/gangasagar-mela-2027",
  utmSource: "google",
  utmMedium: "cpc",
  utmCampaign: "mela",
  gclid: "g1",
  trigger: "timer",
  travelMonth: "Jan 2027",
  adults: 4,
  children: 1,
  fromCity: "Kolkata",
  hotel: "3 star",
  message: '=HYPERLINK("x") "wheelchair"',
} as unknown as WebsiteLead;

describe("sharing leads with the sales person", () => {
  it("writes one lead as a WhatsApp message", () => {
    const t = leadShareText(lead);
    expect(t).toContain("Name: Mita Das");
    expect(t).toContain("Mobile: +91 98611 00021");
    expect(t).toContain("Interested in: Gangasagar Mela 2027");
    expect(t).toContain("Trip: Jan 2027 · 4 adults, 1 child · from Kolkata · hotel: 3 star");
    expect(t).toContain("Came from: Google ad · mela");
    expect(t).toContain("WhatsApp: https://wa.me/919861100021");
  });

  it("numbers several leads in one message", () => {
    const t = leadsShareText([lead, { ...lead, name: "Ravi" } as WebsiteLead], new Date("2026-12-13T05:00:00Z"));
    expect(t.startsWith("*2 leads · Holiday Planner · 13 Dec*")).toBe(true);
    expect(t).toContain("*1. Mita Das*");
    expect(t).toContain("*2. Ravi*");
  });

  it("leaves the trip line empty when there are no trip details", () => {
    expect(tripLine({ travelMonth: null, adults: null, children: null, fromCity: null, hotel: null })).toBe("");
  });

  it("makes a CSV that Excel opens safely", () => {
    const csv = leadsCsv([lead]);
    expect(csv.startsWith("﻿")).toBe(true);
    const [head, row] = csv.slice(1).split("\r\n");
    expect(head).toContain('"Status","Sales notes"');
    expect(head).toContain('"Keyword","Google click ID"');
    expect(row).toContain('"98611 00021"');
    expect(row).toContain('"Trip form (3-second pop-up)"');
    expect(row).toContain(`"'=HYPERLINK(""x"") ""wheelchair"""`); // formula neutralised, quotes escaped
  });
});
