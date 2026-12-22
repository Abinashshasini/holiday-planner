import { beforeAll, describe, expect, it, vi } from "vitest";
import type { Db } from "@/lib/db/types";
import { createTestDb } from "@/lib/test/db";

const alerts = vi.hoisted(() => [] as { name: string; id: string; repeat?: boolean }[]);
vi.mock("next/server", () => ({ after: (fn: () => unknown) => fn() }));
vi.mock("./website-leads-alert", () => ({
  alertWebsiteLead: async (l: { name: string; id: string }, repeat?: boolean) => void alerts.push({ name: l.name, id: l.id, repeat }),
}));

const { saveAdFormLead } = await import("./ad-form-save");

let db: Db;
beforeAll(async () => {
  db = (await createTestDb()).db;
});

/** A database that is down: any query (db.select().from()…) fails when awaited. */
const down: object = new Proxy(() => {}, {
  get: (_, key) =>
    key === "then"
      ? (_ok: unknown, fail: (e: Error) => void) => fail(Object.assign(new Error("connect ECONNREFUSED"), { name: "ConnectionError" }))
      : () => down,
});
const downDb = down as Db;

describe("saving an ad-form lead", () => {
  const lead = { kind: "form" as const, name: "Asha", phone: "+919437111222", trigger: "meta_form" as const, externalId: "meta:42" };

  it("saves once and alerts once, however often the platform sends it", async () => {
    alerts.length = 0;
    expect(await saveAdFormLead(db, lead)).toBe("saved");
    expect(await saveAdFormLead(db, lead)).toBe("duplicate");
    expect(alerts).toHaveLength(1);
  });

  it("asks the platform to retry when the database is down, and still alerts the team", async () => {
    alerts.length = 0;
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await saveAdFormLead(downDb, { ...lead, externalId: "meta:43" })).toBe("unsaved");
    expect(alerts).toEqual([{ name: "Asha", id: "unsaved", repeat: undefined }]);
    // Nothing personal in the log line.
    expect(JSON.stringify(err.mock.calls)).not.toMatch(/Asha|9437111222/);
    err.mockRestore();
  });

  it("refuses (no retry) a number we can't call", async () => {
    expect(await saveAdFormLead(db, { ...lead, phone: "12345", externalId: "meta:44" })).toBe("invalid");
  });
});
