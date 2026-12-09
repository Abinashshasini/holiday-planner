import { describe, expect, it } from "vitest";
import { formatPhone, normalizeIndianPhone } from "./phone";

describe("normalizeIndianPhone", () => {
  it.each(["98611 51591", "+91-9861151591", "09861151591", "919861151591", "+91 98611 51591"])("%s → +919861151591", (input) => {
    expect(normalizeIndianPhone(input)).toBe("+919861151591");
  });
  it.each(["12345", "5861151591", "98611515910", ""])("rejects %s", (input) => {
    expect(normalizeIndianPhone(input)).toBeNull();
  });
  it("formats for display", () => {
    expect(formatPhone("+919861151591")).toBe("+91 98611 51591");
  });
});
