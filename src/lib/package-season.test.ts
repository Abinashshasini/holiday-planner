import { describe, expect, it } from "vitest";
import { inSeasonFirst, indiaMonth, isInSeason, isSeasonalNow, monthRange, nextOpenMonth, priceFor } from "./package-season";

describe("package seasons", () => {
  it("reads the month in India time", () => {
    // 31 Dec 20:00 UTC is already 1 Jan in India.
    expect(indiaMonth(new Date("2026-12-31T20:00:00Z"))).toBe(1);
  });

  it("treats no months as all year", () => {
    expect(isInSeason({}, 7)).toBe(true);
    expect(isSeasonalNow({}, 7)).toBe(false);
    expect(nextOpenMonth({}, 7)).toBeNull();
  });

  it("shows a winter package only in its months and finds when it opens next", () => {
    const p = { availableMonths: [11, 12, 1] };
    expect(isInSeason(p, 12)).toBe(true);
    expect(isInSeason(p, 6)).toBe(false);
    expect(nextOpenMonth(p, 6)).toBe(11);
    expect(nextOpenMonth(p, 2)).toBe(11);
  });

  it("labels month ranges, wrapping round the new year", () => {
    expect(monthRange([11, 12, 1])).toBe("Nov–Jan");
    expect(monthRange([10, 11, 12, 1, 2])).toBe("Oct–Feb");
    expect(monthRange([6, 7, 12])).toBe("Jun–Jul, Dec");
    expect(monthRange([])).toBe("All year");
    expect(monthRange([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).toBe("All year");
  });

  it("uses a seasonal price in its months and the main price otherwise", () => {
    const p = { discountedPrice: 9999, seasonalPrices: [{ label: "Peak", months: [12, 1], price: 12999 }] };
    expect(priceFor(p, 12)).toBe(12999);
    expect(priceFor(p, 7)).toBe(9999);
  });

  it("puts in-season specials first and keeps the order otherwise", () => {
    const list = [{ id: "a" }, { id: "b", availableMonths: [12] }, { id: "c" }, { id: "d", availableMonths: [6] }];
    expect(inSeasonFirst(list, 12).map((p) => p.id)).toEqual(["b", "a", "c", "d"]);
  });
});
