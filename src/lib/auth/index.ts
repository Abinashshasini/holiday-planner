import "server-only";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, profiles } from "@/lib/db";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type Role = "admin" | "sales";

export type CrmUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  inRotation: boolean;
  mustChangePassword: boolean;
};

export type SignOutReason = "no-access" | "inactive";

/** The signed-in Supabase user id, or null. Verified token (getClaims), cached per request. */
export const getAuthUserId = cache(async (): Promise<string | null> => {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.sub ?? null;
});

/** The signed-in user's CRM profile, or null. Cached per request. */
export const getCurrentUser = cache(async (): Promise<(CrmUser & { active: boolean }) | null> => {
  const id = await getAuthUserId();
  if (!id) return null;
  const [p] = await db.select().from(profiles).where(eq(profiles.id, id)).limit(1);
  if (!p) return null;
  return {
    id: p.id,
    name: p.name,
    email: p.email,
    phone: p.phone,
    role: p.role,
    inRotation: p.inRotation,
    mustChangePassword: p.mustChangePassword,
    active: p.active,
  };
});

/**
 * Every CRM page and server action starts with this.
 * - not signed in → login page
 * - signed in but no profile, or deactivated → signed out with a reason
 * - temporary password → must change it first (unless this IS the change-password page)
 */
export async function requireUser(options: { allowPasswordChange?: boolean } = {}): Promise<CrmUser> {
  const id = await getAuthUserId();
  if (!id) redirect("/admin/login");
  const user = await getCurrentUser();
  if (!user) redirect(`/admin/signout?reason=${"no-access" satisfies SignOutReason}`);
  if (!user.active) redirect(`/admin/signout?reason=${"inactive" satisfies SignOutReason}`);
  if (user.mustChangePassword && !options.allowPasswordChange) redirect("/admin/change-password");
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { active, ...crmUser } = user;
  return crmUser;
}

/** Admin-only pages and actions. Sales users are sent to their Due today page. */
export async function requireRole(role: Role): Promise<CrmUser> {
  const user = await requireUser();
  if (role === "admin" && user.role !== "admin") redirect("/admin/today?denied=1");
  return user;
}

/**
 * Can this user open / change this lead? Decision: every rep can see and update every lead
 * (all actions are logged). Tighten here later without touching callers.
 */
export async function requireLeadAccess(leadId: string): Promise<CrmUser> {
  const user = await requireUser();
  void leadId;
  return user;
}

/** For server actions: same checks, but returns an error instead of redirecting mid-action. */
export async function getActionUser(role?: Role): Promise<{ ok: true; user: CrmUser } | { ok: false; error: string }> {
  const user = await getCurrentUser();
  if (!user || !user.active) return { ok: false, error: "Your session has ended. Please sign in again." };
  if (role === "admin" && user.role !== "admin") return { ok: false, error: "Only an admin can do this." };
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { active, ...crmUser } = user;
  return { ok: true, user: crmUser };
}
