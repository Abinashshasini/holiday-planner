import "server-only";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { crmSettings, leads, profiles } from "@/lib/db/schema";
import type { Db } from "@/lib/db/types";

export type Assignment = {
  repId: string | null; // null = nobody is in rotation
  repName: string | null;
  overloaded: boolean; // everyone was at the cap; assigned to the least-loaded anyway
};

export type Candidate = { id: string; name: string; load: number; lastAssignedAt: Date | null };

/**
 * Pure choice, so it can be tested on its own:
 * the rep with the fewest untouched New leads, skipping reps at the cap;
 * ties go to whoever was assigned least recently (never-assigned first), then by name.
 */
export function pickRep(candidates: Candidate[], cap: number): { rep: Candidate | null; overloaded: boolean } {
  if (candidates.length === 0) return { rep: null, overloaded: false };
  const order = (a: Candidate, b: Candidate) =>
    a.load - b.load ||
    (a.lastAssignedAt?.getTime() ?? 0) - (b.lastAssignedAt?.getTime() ?? 0) ||
    a.name.localeCompare(b.name);
  const under = candidates.filter((c) => c.load < cap).sort(order);
  if (under.length) return { rep: under[0], overloaded: false };
  return { rep: [...candidates].sort(order)[0], overloaded: true };
}

/**
 * Chooses the rep for a new lead. MUST run inside the transaction that inserts the lead:
 * the advisory lock makes two leads arriving at the same moment wait for each other,
 * so they can't both see the same "least loaded" rep.
 */
export async function assignRep(tx: Db): Promise<Assignment> {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext('crm_lead_assignment'))`);

  const [settings] = await tx.select({ cap: crmSettings.newLeadCap }).from(crmSettings).where(eq(crmSettings.id, 1));
  const cap = settings?.cap ?? 5;

  const reps = await tx
    .select({ id: profiles.id, name: profiles.name, lastAssignedAt: profiles.lastAssignedAt })
    .from(profiles)
    .where(and(eq(profiles.active, true), eq(profiles.inRotation, true)))
    .orderBy(asc(profiles.name));
  if (reps.length === 0) return { repId: null, repName: null, overloaded: false };

  const loads = await tx
    .select({ repId: leads.assignedTo, load: sql<number>`count(*)::int` })
    .from(leads)
    .where(
      and(
        eq(leads.status, "new"),
        inArray(
          leads.assignedTo,
          reps.map((r) => r.id),
        ),
      ),
    )
    .groupBy(leads.assignedTo);
  const loadOf = new Map(loads.map((l) => [l.repId, l.load]));

  const { rep, overloaded } = pickRep(
    reps.map((r) => ({ ...r, load: loadOf.get(r.id) ?? 0 })),
    cap,
  );
  if (!rep) return { repId: null, repName: null, overloaded: false };

  await tx.update(profiles).set({ lastAssignedAt: new Date() }).where(eq(profiles.id, rep.id));
  return { repId: rep.id, repName: rep.name, overloaded };
}

/** Assigns to a specific team member chosen by the person adding the lead (must be active). */
export async function assignChosenRep(tx: Db, repId: string): Promise<Assignment | null> {
  const [rep] = await tx
    .select({ id: profiles.id, name: profiles.name })
    .from(profiles)
    .where(and(eq(profiles.id, repId), eq(profiles.active, true)));
  if (!rep) return null;
  await tx.update(profiles).set({ lastAssignedAt: new Date() }).where(eq(profiles.id, rep.id));
  return { repId: rep.id, repName: rep.name, overloaded: false };
}
