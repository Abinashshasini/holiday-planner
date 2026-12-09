import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabasePublishableKey, supabaseUrl } from "./env";

const PUBLIC_ADMIN_PATHS = ["/admin/login"]; // signed-in users are sent on to the CRM
const OPEN_ADMIN_PATHS = ["/admin/signout"]; // reachable signed in or out

/**
 * Runs on every /admin request (see src/proxy.ts):
 * 1. refreshes the Supabase session cookie, 2. sends signed-out visitors to the login page.
 * It is a convenience, not the security check: every page and action still calls requireUser().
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
  const matches = (list: string[]) => list.some((p) => path === p || path.startsWith(p + "/"));
  if (matches(OPEN_ADMIN_PATHS)) return response;
  const isPublic = matches(PUBLIC_ADMIN_PATHS);

  if (!signedIn && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = path === "/admin" ? "" : `?next=${encodeURIComponent(path + request.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  if (signedIn && isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/today";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return response;
}
