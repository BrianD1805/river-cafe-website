import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { authCookieOptions, supabaseConfig } from "./lib/supabase/config";

// Refresh sessions on admin routes only. Every protected page and mutation
// still validates the user and database membership; this is not authorization.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  response.headers.set("Cache-Control", "private, no-store");
  let config;
  try { config = supabaseConfig(); } catch { return response; }
  if (!config) return response;
  const supabase = createServerClient(config.url, config.key, {
    cookieOptions: authCookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values) {
        for (const { name, value } of values) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        response.headers.set("Cache-Control", "private, no-store");
        for (const { name, value, options } of values) response.cookies.set(name, value, options);
      },
    },
  });
  try { await supabase.auth.getUser(); } catch { /* Protected routes fail closed. */ }
  return response;
}

export const config = { matcher: ["/admin/:path*"] };
