import { beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { leads, profiles, crmSettings } from "@/lib/db/schema";
import { addRep, createTestDb } from "@/lib/test/db";
import { assignRep, pickRep, type Candidate } from "./assign";

const c = (name: string, load: number, last?: string): Candidate => ({ id: name, name, load, lastAssignedAt: last ? new Date(last) : null });

describe("pickRep (pure)", () => {
  it("picks the least-loaded rep", () => {
    expect(pickRep([c("A", 3), c("B", 1), c("C", 2)], 5).rep?.name).toBe("B");
  });
  it("skips reps at the cap", () => {
    expect(pickRep([c("A", 5), c("B", 4)], 5)).toMatchObject({ rep: { name: "B" }, overloaded: false });
  });
  it("when everyone is capped, picks the lowest and flags overload", () => {
    expect(pickRep([c("A", 7), c("B", 6)], 5)).toMatchObject({ rep: { name: "B" }, overloaded: true });
  });
  it("breaks ties by least recently assigned, never-assigned first", () => {
    expect(pickRep([c("A", 1, "2026-12-08T05:00Z"), c("B", 1, "2026-12-08T04:00Z")], 5).rep?.name).toBe("B");
    expect(pickRep([c("A", 1, "2026-12-08T05:00Z"), c("B", 1)], 5).rep?.name).toBe("B");
  });
  it("returns nobody for an empty pool", () => {
    expect(pickRep([], 5)).toEqual({ rep: null, overloaded: false });
  });
});

describe("assignRep (database)", () => {
  let t: Awaited<ReturnType<typeof createTestDb>>;
  beforeEach(async () => {
    t = await createTestDb();
  });

  const giveNew = async (repId: string, n: number) => {
    for (let i = 0; i < n; i++) {
      await t.db.insert(leads).values({ refCode: `T-${repId.slice(-4)}-${i}`, channel: "manual", name: "x", phoneE164: `+9198765${String(i).padStart(5, "0")}`, assignedTo: repId });
    }
  };

  it("counts only New leads as load and excludes inactive / out-of-rotation reps", async () => {
    const a = await addRep(t.db, t.client, { name: "Asha" });
    const b = await addRep(t.db, t.client, { name: "Bikash" });
    await addRep(t.db, t.client, { name: "Off", active: false });
    await addRep(t.db, t.client, { name: "Aaa NoRotation", inRotation: false });
    await giveNew(a.id, 2);
    await giveNew(b.id, 1);
    await t.db.update(leads).set({ status: "contacted", nextFollowUpAt: new Date() }).where(eq(leads.assignedTo, a.id)); // Asha's leads no longer count
    const r = await t.db.transaction((tx) => assignRep(tx));
    expect(r).toMatchObject({ repId: a.id, overloaded: false });
    const [p] = await t.db.select().from(profiles).where(eq(profiles.id, a.id));
    expect(p.lastAssignedAt).not.toBeNull();
  });

  it("uses the cap from settings", async () => {
    await t.db.update(crmSettings).set({ newLeadCap: 2 });
    const a = await addRep(t.db, t.client, { name: "Asha" });
    const b = await addRep(t.db, t.client, { name: "Bikash" });
    await giveNew(a.id, 2);
    await giveNew(b.id, 3);
    expect(await t.db.transaction((tx) => assignRep(tx))).toMatchObject({ repId: a.id, overloaded: true });
  });

  it("returns unassigned when nobody is in rotation", async () => {
    await addRep(t.db, t.client, { inRotation: false });
    expect(await t.db.transaction((tx) => assignRep(tx))).toEqual({ repId: null, repName: null, overloaded: false });
  });
});
