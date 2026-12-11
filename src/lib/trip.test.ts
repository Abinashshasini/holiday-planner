import { describe, expect, it } from "vitest";
import { formatTravellers, parseCount, travelMonthOptions } from "./trip";

describe("trip helpers", () => {
  it("lists 12 months from the current IST month, across the year end", () => {
    const opts = travelMonthOptions(new Date("2026-11-30T19:00:00Z")); // 1 Dec 2026, 00:30 IST
    expect(opts).toHaveLength(12);
    expect(opts[0]).toBe("Dec 2026");
    expect(opts[1]).toBe("Jan 2027");
    expect(opts[11]).toBe("Nov 2027");
  });
  it("formats travellers, falling back to free text", () => {
    expect(formatTravellers(2, 1)).toBe("2 adults, 1 child");
    expect(formatTravellers(1, 0)).toBe("1 adult");
    expect(formatTravellers(4, 3)).toBe("4 adults, 3 children");
    expect(formatTravellers(null, null, "Family of 5")).toBe("Family of 5");
    expect(formatTravellers(undefined, undefined)).toBe("");
  });
  it("parses count boxes", () => {
    expect(parseCount("")).toBeUndefined();
    expect(parseCount(" 3 ")).toBe(3);
    expect(parseCount("-1")).toBeNaN();
    expect(parseCount("2.5")).toBeNaN();
    expect(parseCount("501")).toBeNaN();
  });
});
