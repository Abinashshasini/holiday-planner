/**
 * Normalises an Indian mobile number to E.164 (+91XXXXXXXXXX), or returns null.
 * Accepts "98611 51591", "+91-9861151591", "09861151591", "919861151591".
 */
export function normalizeIndianPhone(input: string): string | null {
  const d = input.replace(/\D/g, "");
  const ten = d.length === 12 && d.startsWith("91") ? d.slice(2) : d.length === 11 && d.startsWith("0") ? d.slice(1) : d;
  return /^[6-9]\d{9}$/.test(ten) ? `+91${ten}` : null;
}

/**
 * Indian mobile → +91XXXXXXXXXX; otherwise an international number written with "+" (lead forms in
 * Google and Meta ads can come from abroad) → +<digits>. Null if neither.
 */
export function normalizePhone(input: string): string | null {
  const indian = normalizeIndianPhone(input);
  if (indian) return indian;
  const t = input.trim();
  const d = t.replace(/\D/g, "");
  return t.startsWith("+") && !d.startsWith("91") && /^[1-9]\d{7,14}$/.test(d) ? `+${d}` : null;
}

/** "+919861151591" → "+91 98611 51591" (other countries are shown as stored) */
export function formatPhone(e164: string | null | undefined): string {
  if (!e164) return "";
  if (!e164.startsWith("+91")) return e164;
  const d = e164.replace(/\D/g, "").slice(-10);
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
}
