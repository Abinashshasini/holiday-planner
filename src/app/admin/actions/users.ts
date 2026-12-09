"use server";

// Manage users (admin only): add team members, change roles, turn access off/on, reset passwords.
// Each action checks the admin role itself; the page check alone is not enough.

import { and, eq, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getActionUser } from "@/lib/auth";
import { generateTempPassword } from "@/lib/auth/password";
import { db, profiles } from "@/lib/db";
import { normalizeIndianPhone } from "@/lib/phone";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

type Result<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

const BAN_FOREVER = "876000h"; // ~100 years: Supabase refuses sign-in and token refresh for a banned user
const roleSchema = z.enum(["admin", "sales"]);

const createSchema = z.object({
  name: z.string().trim().min(2, "Enter the person's name.").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  phone: z.string().trim(),
  role: roleSchema,
});

export async function createUserAction(input: z.input<typeof createSchema>): Promise<Result<{ tempPassword: string }>> {
  const auth = await getActionUser("admin");
  if (!auth.ok) return auth;

  const parsed = createSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  const phone = normalizeIndianPhone(parsed.data.phone);
  if (!phone) return { ok: false, error: "Enter a valid 10-digit Indian mobile number." };

  const [existing] = await db.select({ id: profiles.id }).from(profiles).where(sql`lower(${profiles.email}) = ${parsed.data.email}`).limit(1);
  if (existing) return { ok: false, error: "Someone with this email is already in the team." };

  const tempPassword = generateTempPassword();
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: tempPassword,
    email_confirm: true, // admin vouches for the address; no confirmation email needed
    user_metadata: { name: parsed.data.name },
  });
  if (error || !data.user) {
    const taken = /already|registered|exists/i.test(error?.message ?? "");
    return { ok: false, error: taken ? "This email already has a login. Use a different email." : "Couldn't create the login. Try again." };
  }

  try {
    await db.insert(profiles).values({
      id: data.user.id,
      name: parsed.data.name,
      email: parsed.data.email,
      phone,
      role: parsed.data.role,
      inRotation: parsed.data.role === "sales",
      mustChangePassword: true,
    });
  } catch (e) {
    await admin.auth.admin.deleteUser(data.user.id); // don't leave a login without a profile
    console.error("createUserAction: profile insert failed", e);
    return { ok: false, error: "Couldn't save the team member. Try again." };
  }

  revalidatePath("/admin/team");
  return { ok: true, data: { tempPassword } };
}

const updateSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().optional(),
  role: roleSchema.optional(),
  active: z.boolean().optional(),
  inRotation: z.boolean().optional(),
  telegramChatId: z.string().trim().max(40).optional(),
});

export async function updateUserAction(input: z.input<typeof updateSchema>): Promise<Result> {
  const auth = await getActionUser("admin");
  if (!auth.ok) return auth;
  const parsed = updateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  const { id, phone, active, role, ...rest } = parsed.data;

  const [target] = await db.select().from(profiles).where(eq(profiles.id, id)).limit(1);
  if (!target) return { ok: false, error: "Team member not found." };

  const isSelf = id === auth.user.id;
  if (isSelf && active === false) return { ok: false, error: "You can't turn off your own access." };
  if (isSelf && role === "sales") return { ok: false, error: "You can't remove your own admin role. Ask another admin." };

  // Never leave the CRM without an active admin.
  const losingAdmin = target.role === "admin" && target.active && (role === "sales" || active === false);
  if (losingAdmin) {
    const [{ others }] = await db
      .select({ others: sql<number>`count(*)::int` })
      .from(profiles)
      .where(and(eq(profiles.role, "admin"), eq(profiles.active, true), ne(profiles.id, id)));
    if (others === 0) return { ok: false, error: "This is the only admin. Make someone else admin first." };
  }

  const patch: Partial<typeof profiles.$inferInsert> = { ...rest };
  if (rest.telegramChatId !== undefined) patch.telegramChatId = rest.telegramChatId || null;
  if (role) patch.role = role;
  if (phone !== undefined) {
    const e164 = phone ? normalizeIndianPhone(phone) : null;
    if (phone && !e164) return { ok: false, error: "Enter a valid 10-digit Indian mobile number." };
    patch.phone = e164;
  }
  if (active !== undefined) {
    patch.active = active;
    if (!active) patch.inRotation = false;
    // Block (or unblock) the login itself, so a turned-off user is signed out everywhere.
    const { error } = await createSupabaseAdminClient().auth.admin.updateUserById(id, { ban_duration: active ? "none" : BAN_FOREVER });
    if (error) return { ok: false, error: "Couldn't change their login access. Try again." };
  }

  await db.update(profiles).set(patch).where(eq(profiles.id, id));
  revalidatePath("/admin/team");
  return { ok: true, data: undefined };
}

export async function resetPasswordAction(id: string): Promise<Result<{ tempPassword: string }>> {
  const auth = await getActionUser("admin");
  if (!auth.ok) return auth;
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: "Team member not found." };
  if (id === auth.user.id) return { ok: false, error: "Change your own password from your user menu." };

  const tempPassword = generateTempPassword();
  const { error } = await createSupabaseAdminClient().auth.admin.updateUserById(id, { password: tempPassword });
  if (error) return { ok: false, error: "Couldn't reset the password. Try again." };
  await db.update(profiles).set({ mustChangePassword: true }).where(eq(profiles.id, id));
  revalidatePath("/admin/team");
  return { ok: true, data: { tempPassword } };
}
