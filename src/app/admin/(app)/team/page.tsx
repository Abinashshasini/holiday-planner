import { asc, sql } from "drizzle-orm";
import { TeamManager, type TeamMember } from "@/components/admin/team-manager";
import { requireRole } from "@/lib/auth";
import { crmSettings, db, leads, profiles } from "@/lib/db";

export const metadata = { title: "Manage users" };

export default async function TeamPage() {
  const me = await requireRole("admin");

  const [rows, counts, [settings]] = await Promise.all([
    db.select().from(profiles).orderBy(asc(profiles.role), asc(profiles.name)),
    db
      .select({
        assignedTo: leads.assignedTo,
        newCount: sql<number>`count(*) filter (where ${leads.status} = 'new')::int`,
        openCount: sql<number>`count(*) filter (where ${leads.status} not in ('booked','lost','junk'))::int`,
      })
      .from(leads)
      .groupBy(leads.assignedTo),
    db.select({ cap: crmSettings.newLeadCap }).from(crmSettings).limit(1),
  ]);

  const byRep = new Map(counts.map((c) => [c.assignedTo, c]));
  const members: TeamMember[] = rows.map((p) => ({
    id: p.id,
    name: p.name,
    email: p.email,
    phone: p.phone,
    role: p.role,
    active: p.active,
    inRotation: p.inRotation,
    telegramChatId: p.telegramChatId,
    mustChangePassword: p.mustChangePassword,
    newCount: byRep.get(p.id)?.newCount ?? 0,
    openCount: byRep.get(p.id)?.openCount ?? 0,
  }));

  return <TeamManager members={members} currentUserId={me.id} newLeadCap={settings?.cap ?? 5} />;
}
