"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { isAdminEmail } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type FormState = { error?: string } | undefined;

const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = signInSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) {
    return { error: error?.status === 429 ? "Too many attempts. Wait a minute and try again." : "Wrong email or password." };
  }
  if (!isAdminEmail(data.user.email)) {
    await supabase.auth.signOut();
    // The password was right, so it's safe to say which check failed (helps when setting up).
    if (!process.env.ADMIN_EMAILS?.trim()) {
      console.error("[dashboard] ADMIN_EMAILS is not set: add it to .env.local / Vercel and restart the server.");
      return { error: "No admin emails are set up on the server yet (ADMIN_EMAILS)." };
    }
    return { error: `${data.user.email ?? "This login"} is not in the admin list (ADMIN_EMAILS).` };
  }
  redirect("/dashboard");
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/dashboard/admin");
}
