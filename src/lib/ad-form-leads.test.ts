import { describe, expect, it } from "vitest";
import { googleLeadSchema, leadFromGoogle, leadFromMeta, metaLeadSchema } from "./ad-form-leads";
import { websiteLeadMessage } from "./website-leads-alert";
import { unsavedLead } from "./website-leads";

describe("Google lead form webhook", () => {
  const payload = googleLeadSchema.parse({
    lead_id: "TeSter-123",
    api_version: "1.0",
    form_id: 40000,
    campaign_id: 123456,
    google_key: "secret",
    is_test: false,
    gcl_id: "gclid-1",
    user_column_data: [
      { column_id: "FULL_NAME", string_value: "Ankit Roy" },
      { column_id: "PHONE_NUMBER", string_value: "+919437000123" },
      { column_id: "EMAIL", string_value: "ankit@example.com" },
      { column_id: "DEPARTURE_CITY", string_value: "Kolkata" },
      { column_id: "DEPARTURE_DATE", string_value: "2027-01-12" },
      { column_id: "NUMBER_OF_TRAVELERS", string_value: "5" },
      { column_id: "DESTINATION_CITY", string_value: "Puri" },
      { column_id: "VEHICLE_TYPE", column_name: "Which car?", string_value: "Innova" },
    ],
  });

  it("maps Google's columns to a lead", () => {
    const l = leadFromGoogle(payload)!;
    expect(l).toMatchObject({
      kind: "form",
      trigger: "google_form",
      name: "Ankit Roy",
      phone: "+919437000123",
      email: "ankit@example.com",
      fromCity: "Kolkata",
      travelMonth: "2027-01-12",
      adults: 5,
      packageName: "Trip to Puri",
      gclid: "gclid-1",
      utmSource: "google",
      utmCampaign: "campaign 123456",
      externalId: "google:TeSter-123",
      message: "Which car?: Innova",
    });
  });

  it("needs a phone number", () => {
    expect(leadFromGoogle({ ...payload, user_column_data: [{ column_id: "FULL_NAME", string_value: "X Y" }] })).toBeNull();
  });
});

describe("Meta lead via Make.com", () => {
  it("reads Meta's own field_data", () => {
    const l = leadFromMeta(
      metaLeadSchema.parse({
        leadId: "998877",
        formName: "Puri 3 days",
        campaignName: "Puri Dec",
        adName: "Video 1",
        platform: "ig",
        field_data: [
          { name: "full_name", values: ["Sima Das"] },
          { name: "phone_number", values: ["+91 98765 43210"] },
          { name: "email", values: ["not-an-email"] },
          { name: "when_do_you_want_to_travel?", values: ["January"] },
        ],
      }),
    )!;
    expect(l).toMatchObject({
      kind: "form",
      trigger: "meta_form",
      name: "Sima Das",
      phone: "+91 98765 43210",
      packageName: "Puri 3 days",
      utmSource: "instagram",
      utmCampaign: "Puri Dec",
      utmContent: "Video 1",
      externalId: "meta:998877",
      message: "When do you want to travel: January",
    });
  });

  it("reads flat fields and answers", () => {
    const l = leadFromMeta(metaLeadSchema.parse({ name: "Raj", phone: "9861100021", answers: { "Number of people": 4 } }))!;
    expect(l).toMatchObject({ name: "Raj", phone: "9861100021", utmSource: "facebook", message: "Number of people: 4" });
    expect(l.externalId).toBeUndefined();
  });

  it("needs a phone number", () => {
    expect(leadFromMeta(metaLeadSchema.parse({ name: "Raj" }))).toBeNull();
  });

  it("alerts Telegram as an ad form lead", () => {
    const m = websiteLeadMessage(unsavedLead({ kind: "form", trigger: "meta_form", name: "Raj", phoneE164: "+919861100021", email: "raj@example.com", utmSource: "facebook", utmMedium: "lead_form" }));
    expect(m).toContain("Meta ad lead form");
    expect(m).toContain("raj@example.com");
    expect(m).toContain("Came from: Meta lead form");
    expect(m).toContain("Call them now");
    expect(m).not.toContain("Page:");
  });
});
