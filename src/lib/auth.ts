import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Who may sign in to /dashboard: Supabase Auth users whose email is in ADMIN_EMAILS
 * (comma-separated, in .env.local and Vercel). Turn off public sign-ups in Supabase;
 * add the admin in Supabase → Authentication → Users → Add user.
 */
export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}

export type Admin = { id: string; email: string };

/** The signed-in admin, or null. Verified token (getClaims), cached per request. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub;
  const email = typeof data?.claims?.email === "string" ? data.claims.email : null;
  return id && isAdminEmail(email) ? { id, email: email! } : null;
});

/** Every dashboard page and action starts with this. Not an admin → the login page. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/dashboard/admin");
  return admin;
}
