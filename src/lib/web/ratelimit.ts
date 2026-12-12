import "server-only";

/**
 * Fixed-window rate limit on Upstash Redis, over its REST API (no extra package).
 * Without Upstash keys (local development) every request is allowed.
 * If Upstash is down, requests are allowed too: losing a lead is worse than letting a burst through.
 */
export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return true;
  const bucket = `rl:${key}:${Math.floor(Date.now() / 1000 / windowSeconds)}`;
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify([
        ["INCR", bucket],
        ["EXPIRE", bucket, String(windowSeconds), "NX"],
      ]),
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return true;
    const [incr] = (await res.json()) as [{ result?: number }];
    return (incr?.result ?? 0) <= limit;
  } catch {
    return true;
  }
}

/** The visitor's IP as Vercel reports it, for rate-limit keys and a one-way hash. */
export function clientIp(headers: Headers): string {
  return headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}
