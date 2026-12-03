import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";

function redirectWithCookies(
  targetPath: string,
  request: NextRequest,
  sourceResponse: NextResponse
): NextResponse {
  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = targetPath;
  redirectUrl.search = "";

  const redirectResponse = NextResponse.redirect(redirectUrl);
  sourceResponse.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });

  return redirectResponse;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Verify session securely via Auth server (never use getSession() here)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isLoginRoute = pathname === "/login";
  const isAuthCallbackRoute = pathname.startsWith("/auth/callback");
  const isOnboardingRoute = pathname === "/onboarding";

  if (!user) {
    if (!isLoginRoute && !isAuthCallbackRoute) {
      return redirectWithCookies("/login", request, supabaseResponse);
    }
    return supabaseResponse;
  }

  if (isAuthCallbackRoute) {
    return supabaseResponse;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("whatsapp")
    .eq("id", user.id)
    .maybeSingle();

  const hasWhatsapp = Boolean(profile?.whatsapp?.trim());

  if (!hasWhatsapp) {
    if (!isOnboardingRoute) {
      return redirectWithCookies("/onboarding", request, supabaseResponse);
    }
    return supabaseResponse;
  }

  if (isLoginRoute || isOnboardingRoute) {
    return redirectWithCookies("/", request, supabaseResponse);
  }

  return supabaseResponse;
}
