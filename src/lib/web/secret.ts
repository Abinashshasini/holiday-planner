import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

/** Compares a secret from a request with the expected one without leaking it through timing. */
export function sameSecret(given: string | null | undefined, expected: string | undefined): boolean {
  if (!given || !expected) return false;
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}
