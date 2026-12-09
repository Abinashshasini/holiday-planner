// Creates a CRM login + profile from the terminal. Use it for the FIRST admin; after that,
// admins add people from "Manage users" in the CRM.
//
//   npm run user:create -- --email owner@example.com --name "Owner Name" --phone 9861151591
//   npm run user:create -- --email rep@example.com --name "Priya" --role sales
//
// You'll be asked for a password. Leave it empty to get a temporary one (they must change it at first login).
// If the email already has a Supabase login (e.g. made in the dashboard), it is reused.
import "./load-env";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { createClient } from "@supabase/supabase-js";
import { createDb } from "../src/lib/db/client";
import { profiles } from "../src/lib/db/schema";
import { checkNewPassword, generateTempPassword } from "../src/lib/auth/password";
import { normalizeIndianPhone } from "../src/lib/phone";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

function need(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is not set in .env.local`);
  return v;
}

async function main() {
  const email = arg("email")?.trim().toLowerCase();
  const name = arg("name")?.trim();
  const role = (arg("role") ?? "admin") as "admin" | "sales";
  const phoneArg = arg("phone");
  if (!email || !name) throw new Error('Usage: npm run user:create -- --email you@example.com --name "Your Name" [--role admin|sales] [--phone 98xxxxxxxx]');
  if (role !== "admin" && role !== "sales") throw new Error("--role must be admin or sales");
  const phone = phoneArg ? normalizeIndianPhone(phoneArg) : null;
  if (phoneArg && !phone) throw new Error("--phone must be a valid 10-digit Indian mobile number");

  const rl = createInterface({ input: stdin, output: stdout });
  let password = (await rl.question("Password (leave empty for a temporary one): ")).trim();
  let temporary = false;
  if (password) {
    const confirm = (await rl.question("Type it again: ")).trim();
    const problem = checkNewPassword(password, confirm);
    if (problem) throw new Error(problem);
  } else {
    password = generateTempPassword();
    temporary = true;
  }
  rl.close();

  const supabase = createClient(need("NEXT_PUBLIC_SUPABASE_URL"), need("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Reuse an existing login with this email, else create one.
  let userId: string | undefined;
  for (let page = 1; !userId; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    userId = data.users.find((u) => u.email?.toLowerCase() === email)?.id;
    if (data.users.length < 200) break;
  }
  if (userId) {
    const { error } = await supabase.auth.admin.updateUserById(userId, { password, email_confirm: true, ban_duration: "none" });
    if (error) throw error;
    console.log("Existing login found; password updated.");
  } else {
    const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name } });
    if (error || !data.user) throw error ?? new Error("Could not create the login");
    userId = data.user.id;
  }

  const { db, sql } = createDb(need("DATABASE_URL"), { max: 1 });
  try {
    await db
      .insert(profiles)
      .values({ id: userId, name, email, phone, role, active: true, inRotation: role === "sales", mustChangePassword: temporary })
      .onConflictDoUpdate({
        target: profiles.id,
        set: { name, email, phone, role, active: true, mustChangePassword: temporary },
      });
  } finally {
    await sql.end();
  }

  console.log(`\n✓ ${name} <${email}> can sign in as ${role}.`);
  if (temporary) console.log(`  Temporary password: ${password}\n  (They must change it at first login.)`);
  console.log("  Sign in at http://localhost:3000/admin/login\n");
}

main().catch((err) => {
  console.error("\n✗", err instanceof Error ? err.message : err);
  process.exit(1);
});
