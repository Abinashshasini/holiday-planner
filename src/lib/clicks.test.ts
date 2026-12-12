import { beforeAll, describe, expect, it } from "vitest";
import type { Db } from "@/lib/db/types";
import { createTestDb } from "@/lib/test/db";
import { clickStats, recordClick } from "./clicks";

let db: Db;
const NOW = new Date("2026-12-11T10:00:00Z"); // 15:30 IST

beforeAll(async () => {
  db = (await createTestDb()).db;
  await recordClick(db, { type: "whatsapp", outcome: "lead", page: "/", utmSource: "facebook", utmCampaign: "dec" }, NOW);
  await recordClick(db, { type: "whatsapp", outcome: "skipped", page: "/", fbclid: "x" }, NOW);
  await recordClick(db, { type: "call", outcome: "closed", page: "/car-booking", gclid: "g" }, NOW);
  await recordClick(db, { type: "call", outcome: "lead", page: "/car-booking" }, new Date(NOW.getTime() - 3 * 86_400_000));
});

describe("click stats", () => {
  it("counts today's taps by outcome and type", async () => {
    const s = await clickStats(db, "today", NOW);
    expect(s.totals).toEqual({ taps: 3, leads: 1, skipped: 1, closed: 1, whatsapp: 2, call: 1 });
    expect(s.days).toHaveLength(1);
  });

  it("fills every day of the range and groups by page and source", async () => {
    const s = await clickStats(db, "7d", NOW);
    expect(s.totals.taps).toBe(4);
    expect(s.days).toHaveLength(7);
    expect(s.days.at(-1)).toMatchObject({ day: "2026-12-11", whatsapp: 2, call: 1, leads: 1 });
    expect(s.byPage[0]).toMatchObject({ taps: 2 });
    expect(s.bySource.map((r) => r.label).sort()).toEqual(["Direct / search", "Google", "Meta", "Meta · dec"]);
  });

  it("rejects unknown values", async () => {
    await expect(recordClick(db, { type: "sms" as "call", outcome: "lead" })).rejects.toThrow();
  });
});
