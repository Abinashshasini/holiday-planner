import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabasePublishableKey, supabaseUrl } from "./env";

const LOGIN = "/dashboard/admin";

/**
 * Runs on every /dashboard request (see src/proxy.ts):
 * 1. refreshes the Supabase session cookie, 2. sends signed-out visitors to the login page.
 * It is a convenience, not the security check: every page and action still calls requireAdmin().
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl(), supabasePublishableKey(), {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet, headers) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Validates the token; don't put code between createServerClient and this call.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);
  const path = request.nextUrl.pathname;
  const onLogin = path === LOGIN || path.startsWith(LOGIN + "/");

  if (!signedIn && !onLogin) {
    const url = request.nextUrl.clone();
    url.pathname = LOGIN;
    url.search = "";
    return NextResponse.redirect(url);
  }
  return response;
}
