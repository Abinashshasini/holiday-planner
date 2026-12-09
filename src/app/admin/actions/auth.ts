"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { checkNewPassword } from "@/lib/auth/password";
import { db, profiles } from "@/lib/db";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type FormState = { error?: string } | undefined;

const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
  next: z.string().optional(),
});

/** Only allow redirects back into the CRM (blocks ?next=https://evil.example). */
function safeNext(next: string | undefined): string {
  return next && next.startsWith("/admin/") && !next.startsWith("//") ? next : "/admin/today";
}

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.password });
  if (error || !data.user) {
    return { error: error?.status === 429 ? "Too many attempts. Wait a minute and try again." : "Wrong email or password." };
  }

  const [profile] = await db.select().from(profiles).where(eq(profiles.id, data.user.id)).limit(1);
  if (!profile || !profile.active) {
    await supabase.auth.signOut();
    return { error: profile ? "Your access has been turned off. Ask the admin." : "This login has no CRM access. Ask the admin to add you." };
  }

  redirect(profile.mustChangePassword ? "/admin/change-password" : safeNext(parsed.data.next));
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser({ allowPasswordChange: true });
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const problem = checkNewPassword(password, confirm);
  if (problem) return { error: problem };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { error: /different|same/i.test(error.message) ? "Choose a password different from the temporary one." : "Couldn't save the new password. Try again." };
  }
  await db.update(profiles).set({ mustChangePassword: false }).where(eq(profiles.id, user.id));
  redirect("/admin/today?password=changed");
}
