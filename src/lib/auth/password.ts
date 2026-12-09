import { randomInt } from "node:crypto";

export const MIN_PASSWORD_LENGTH = 8;

// No look-alike characters (0/O, 1/l/I), so a password read out on a call or WhatsApp is typed correctly.
const LOWER = "abcdefghjkmnpqrstuvwxyz";
const UPPER = "ABCDEFGHJKMNPQRSTUVWXYZ";
const DIGITS = "23456789";

const pick = (set: string) => set[randomInt(set.length)];

/** A readable temporary password like "Kmtp-4827-Hzq". The user must change it at first login. */
export function generateTempPassword(): string {
  const word = (n: number) => pick(UPPER) + Array.from({ length: n - 1 }, () => pick(LOWER)).join("");
  const digits = Array.from({ length: 4 }, () => pick(DIGITS)).join("");
  return `${word(4)}-${digits}-${word(3)}`;
}

/** Returns an error message, or null if the password is acceptable. */
export function checkNewPassword(password: string, confirm: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return "Use both letters and numbers.";
  if (password !== confirm) return "The two passwords don't match.";
  return null;
}
