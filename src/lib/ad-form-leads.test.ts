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
    expect(leadFromGoogle(googleLeadSchema.parse({ lead_id: "L1", user_column_data: [{ column_id: "FULL_NAME", string_value: "X Y" }] }))).toBeNull();
    expect(leadFromGoogle(googleLeadSchema.parse({ lead_id: "L1" }))).toBeNull();
  });

  it("takes the package from a custom question when Google's own ones aren't on the form", () => {
    const l = leadFromGoogle(
      googleLeadSchema.parse({
        lead_id: "L2",
        user_column_data: [
          { column_id: "PHONE_NUMBER", string_value: "9437000123" },
          { column_id: "what_package?", column_name: "Which tour package?", string_value: "Gangasagar" },
          { column_id: "q2", column_name: "Budget per person", string_value: "10000" },
        ],
      }),
    )!;
    expect(l).toMatchObject({ packageName: "Gangasagar", service: "package", message: "Budget per person: 10000", name: "Google lead" });
  });

  it("doesn't refuse a lead because of empty or over-long fields, or missing campaign details", () => {
    const parsed = googleLeadSchema.safeParse({
      lead_id: "L3",
      google_key: "secret",
      campaign_id: null,
      form_id: null,
      gcl_id: null,
      is_test: null,
      user_column_data: [
        { column_id: "PHONE_NUMBER", string_value: "9437000123" },
        { column_id: "q1", column_name: "Anything else?", string_value: "x".repeat(5000) },
        { column_id: null, string_value: null },
      ],
    });
    expect(parsed.success).toBe(true);
    const l = leadFromGoogle(parsed.data!)!;
    expect(l).toMatchObject({ utmSource: "google", utmCampaign: undefined, gclid: undefined, externalId: "google:L3" });
    expect(l.message!.length).toBeLessThanOrEqual(1000);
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
      utmSource: "instagram",
      utmCampaign: "Puri Dec",
      utmContent: "Video 1",
      externalId: "meta:998877",
      message: "When do you want to travel: January; Form: Puri 3 days",
    });
    // The form's name is our own label, not what the customer asked for.
    expect(l.packageName).toBeUndefined();
    expect(l.service).toBeUndefined();
  });

  it("reads flat fields and answers", () => {
    const l = leadFromMeta(metaLeadSchema.parse({ name: "Raj", phone: "9861100021", answers: { "Number of people": 4 } }))!;
    expect(l).toMatchObject({ name: "Raj", phone: "9861100021", utmSource: "facebook", message: "Number of people: 4" });
    expect(l.externalId).toBeUndefined();
  });

  it("reads every field Make can send, flat fields winning over field_data", () => {
    const l = leadFromMeta(
      metaLeadSchema.parse({
        leadId: 1234567890123,
        name: "Raj Kumar",
        phone: "+919861100021",
        email: "raj@example.com",
        city: "Cuttack",
        formName: "Winter form",
        campaignName: "Winter",
        adsetName: "Odisha 25-45",
        adName: "Carousel",
        platform: "facebook",
        answers: { "Which package are you interested in?": "Darjeeling 5 days" },
        field_data: [
          { name: "full_name", values: ["Someone Else"] },
          { name: "phone_number", values: ["+919000000000"] },
          { name: "how_many_people?", values: ["4"] },
        ],
      }),
    )!;
    expect(l).toMatchObject({
      name: "Raj Kumar",
      phone: "+919861100021",
      email: "raj@example.com",
      fromCity: "Cuttack",
      packageName: "Darjeeling 5 days",
      service: "package",
      utmSource: "facebook",
      utmMedium: "lead_form",
      utmCampaign: "Winter",
      utmTerm: "Odisha 25-45",
      utmContent: "Carousel",
      externalId: "meta:1234567890123",
      message: "How many people: 4; Form: Winter form",
    });
  });

  it("takes the package from the customer's answer, whatever the question is called", () => {
    const pkg = (name: string) => leadFromMeta(metaLeadSchema.parse({ phone: "9861100021", field_data: [{ name, values: ["Puri"] }] }))!.packageName;
    for (const q of ["destination", "which_package?", "tour_package", "interested_destination", "travel_destination", "where_do_you_want_to_go?", "Which place do you want to visit?"]) {
      expect(pkg(q), q).toBe("Puri");
    }
    for (const q of ["travelling_from", "when_do_you_want_to_travel?", "package_budget", "tour_date", "how_many_people_on_the_tour?"]) {
      expect(pkg(q), q).toBeUndefined();
    }
  });

  it("keeps unknown questions in the note, with several choices joined", () => {
    const l = leadFromMeta(metaLeadSchema.parse({ phone: "9861100021", field_data: [{ name: "hotel_type", values: ["3 star", "4 star"] }, { name: "needs_cab", values: [true as unknown as string] }] }))!;
    expect(l.message).toBe("Hotel type: 3 star, 4 star; Needs cab: true");
  });

  it("doesn't refuse a lead because of empty or over-long fields", () => {
    const parsed = metaLeadSchema.safeParse({
      leadId: null,
      name: "A".repeat(500),
      phone: "9861100021",
      email: null,
      city: "",
      formName: null,
      campaignName: null,
      adsetName: undefined,
      platform: null,
      answers: { "Anything else?": "x".repeat(5000), Empty: null },
      field_data: [{ name: "full_name", values: null }, { values: ["no question name"] }],
    });
    expect(parsed.success).toBe(true);
    const l = leadFromMeta(parsed.data!)!;
    expect(l.name).toHaveLength(60);
    expect(l.message!.length).toBeLessThanOrEqual(1000);
    expect(l).toMatchObject({ utmSource: "facebook", utmCampaign: undefined, externalId: undefined, email: undefined });
  });

  it("knows Instagram from Facebook", () => {
    const src = (platform?: string) => leadFromMeta(metaLeadSchema.parse({ phone: "9861100021", platform }))!.utmSource;
    expect(src("ig")).toBe("instagram");
    expect(src("Instagram")).toBe("instagram");
    expect(src("fb")).toBe("facebook");
    expect(src("facebook")).toBe("facebook");
    expect(src(undefined)).toBe("facebook");
  });

  it("needs a phone number", () => {
    expect(leadFromMeta(metaLeadSchema.parse({ name: "Raj" }))).toBeNull();
    expect(leadFromMeta(metaLeadSchema.parse({ name: "Raj", phone: null, field_data: [{ name: "phone_number", values: [] }] }))).toBeNull();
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
