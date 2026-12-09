import { describe, expect, it } from "vitest";
import { checkNewPassword, generateTempPassword } from "./password";

describe("generateTempPassword", () => {
  it("makes readable passwords that pass the password rules", () => {
    for (let i = 0; i < 200; i++) {
      const p = generateTempPassword();
      expect(p).toMatch(/^[A-Z][a-z]{3}-\d{4}-[A-Z][a-z]{2}$/);
      expect(p).not.toMatch(/[0O1lI]/);
      expect(checkNewPassword(p, p)).toBeNull();
    }
  });
});

describe("checkNewPassword", () => {
  it("rejects short, letters-only, digits-only and mismatched passwords", () => {
    expect(checkNewPassword("ab12", "ab12")).toMatch(/at least/);
    expect(checkNewPassword("abcdefgh", "abcdefgh")).toMatch(/letters and numbers/);
    expect(checkNewPassword("12345678", "12345678")).toMatch(/letters and numbers/);
    expect(checkNewPassword("abcd1234", "abcd1235")).toMatch(/match/);
    expect(checkNewPassword("abcd1234", "abcd1234")).toBeNull();
  });
});
