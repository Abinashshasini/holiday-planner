import { afterEach, describe, expect, it } from "vitest";
import { isAdminEmail } from "./auth";

describe("isAdminEmail", () => {
  const before = process.env.ADMIN_EMAILS;
  afterEach(() => {
    process.env.ADMIN_EMAILS = before;
  });

  it("allows only listed emails, ignoring case and spaces", () => {
    process.env.ADMIN_EMAILS = "owner@holidayplanner.agency, Friend@Gmail.com";
    expect(isAdminEmail("owner@holidayplanner.agency")).toBe(true);
    expect(isAdminEmail("friend@gmail.com ")).toBe(true);
    expect(isAdminEmail("someone@else.com")).toBe(false);
    expect(isAdminEmail(null)).toBe(false);
  });

  it("allows nobody when the list is empty", () => {
    process.env.ADMIN_EMAILS = "";
    expect(isAdminEmail("owner@holidayplanner.agency")).toBe(false);
  });
});
