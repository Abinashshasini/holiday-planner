import { describe, expect, it } from "vitest";
import { prepareAnswer } from "./answers";

const q = (over: Partial<Parameters<typeof prepareAnswer>[0]>) => ({ kind: "question" as const, text: "Q", answerType: "text" as const, options: null, mapsTo: null, ...over });

describe("prepareAnswer", () => {
  it("checks times and fills the pickup time", () => {
    expect(prepareAnswer(q({ answerType: "time", mapsTo: "pickup_time" }), "07:30")).toMatchObject({ ok: true, field: { pickupTime: "07:30" } });
    expect(prepareAnswer(q({ answerType: "time" }), "7.30 am")).toEqual({ ok: false, error: "Enter a time." });
    expect(prepareAnswer(q({ answerType: "time" }), "24:00")).toEqual({ ok: false, error: "Enter a time." });
  });
  it("needs at least one day for a car", () => {
    expect(prepareAnswer(q({ answerType: "number", mapsTo: "trip_days" }), "0")).toEqual({ ok: false, error: "At least 1 day." });
    expect(prepareAnswer(q({ answerType: "number", mapsTo: "trip_days" }), "3")).toMatchObject({ ok: true, field: { tripDays: 3 } });
  });
  it("keeps people as text when it fills group size", () => {
    expect(prepareAnswer(q({ answerType: "number", mapsTo: "group_size" }), "5")).toMatchObject({ ok: true, field: { groupSize: "5" } });
  });
  it("fills the drop place", () => {
    expect(prepareAnswer(q({ mapsTo: "drop_city" }), "Konark")).toMatchObject({ ok: true, field: { dropCity: "Konark" } });
  });
});
