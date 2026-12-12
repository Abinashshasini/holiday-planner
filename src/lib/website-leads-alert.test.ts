import { describe, expect, it } from "vitest";
import type { WebsiteLead } from "./website-leads";
import { websiteLeadMessage } from "./website-leads-alert";

const base = {
  id: "x",
  createdAt: new Date("2026-12-12T03:50:00Z"),
  lastTapAt: new Date("2026-12-12T04:10:00Z"),
  repeatCount: 0,
  kind: "whatsapp",
  name: "Ravi <Kumar>",
  phoneE164: "+919861100021",
  service: "package",
  packageName: "Puri & Konark 3 days",
  page: "/car-booking",
  utmSource: "facebook",
  utmMedium: "paid",
  utmCampaign: "gangasagar",
} as unknown as WebsiteLead;

describe("Telegram lead message", () => {
  it("describes who, what, where from and when", () => {
    const m = websiteLeadMessage(base);
    expect(m).toContain("New website lead");
    expect(m).toContain("WhatsApp button");
    expect(m).toContain("Ravi &lt;Kumar&gt;");
    expect(m).toContain("+91 98611 00021");
    expect(m).toContain("Puri &amp; Konark 3 days");
    expect(m).toContain("Page: Car rental page (/car-booking)");
    expect(m).toContain("Came from: Meta ad · gangasagar");
    expect(m).toContain("12 Dec, 9:20 am");
  });

  it("marks a repeat", () => {
    const m = websiteLeadMessage({ ...base, kind: "call", repeatCount: 1 }, true);
    expect(m).toContain("Returning visitor");
    expect(m).toContain("(tap 2)");
    expect(m).toContain("Call button");
    expect(m).toContain("9:40 am");
  });
});
