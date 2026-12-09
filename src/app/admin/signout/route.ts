import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// Used when a signed-in login has no CRM access (no profile, or deactivated):
// clears the session cookie, then shows the reason on the login page.
export async function GET(request: NextRequest) {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  const reason = request.nextUrl.searchParams.get("reason");
  const url = new URL("/admin/login", request.url);
  if (reason === "no-access" || reason === "inactive") url.searchParams.set("error", reason);
  return NextResponse.redirect(url);
}
