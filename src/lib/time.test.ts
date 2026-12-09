import { describe, expect, it } from "vitest";
import { businessMinutesBetween, isWithinBusinessHours, istAt, istDay, istDayBounds, istYearMonth } from "./time";

const H = { start: "09:00", end: "21:00" };

describe("IST time helpers", () => {
  it("uses the IST calendar day, not UTC", () => {
    expect(istDay(new Date("2026-12-08T19:00:00Z"))).toBe("2026-12-09"); // 00:30 IST next day
    expect(istYearMonth(new Date("2026-12-31T19:00:00Z"))).toBe("2701");
  });
  it("finds IST midnight bounds", () => {
    const { start, end } = istDayBounds(new Date("2026-12-08T10:00:00Z"));
    expect(start.toISOString()).toBe("2026-12-07T18:30:00.000Z");
    expect(end.toISOString()).toBe("2026-12-08T18:30:00.000Z");
  });
  it("checks business hours (start inclusive, end exclusive)", () => {
    expect(isWithinBusinessHours(istAt("2026-12-08", "08:59"), H)).toBe(false);
    expect(isWithinBusinessHours(istAt("2026-12-08", "09:00"), H)).toBe(true);
    expect(isWithinBusinessHours(istAt("2026-12-08", "20:59"), H)).toBe(true);
    expect(isWithinBusinessHours(istAt("2026-12-08", "21:00"), H)).toBe(false);
  });
  it("counts only business minutes", () => {
    expect(businessMinutesBetween(istAt("2026-12-08", "10:00"), istAt("2026-12-08", "10:45"), H)).toBe(45);
    // 20:30 → next day 09:30 = 30 + 30 minutes
    expect(businessMinutesBetween(istAt("2026-12-08", "20:30"), istAt("2026-12-09", "09:30"), H)).toBe(60);
    // overnight lead (23:00) answered 09:10 → 10 minutes
    expect(businessMinutesBetween(istAt("2026-12-08", "23:00"), istAt("2026-12-09", "09:10"), H)).toBe(10);
    expect(businessMinutesBetween(istAt("2026-12-09", "10:00"), istAt("2026-12-08", "10:00"), H)).toBe(0);
  });
});
