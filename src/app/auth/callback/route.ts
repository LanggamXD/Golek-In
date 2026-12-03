import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function getSafeRedirectPath(
  nextParam: string | null,
  origin: string
): string {
  if (!nextParam) {
    return "/";
  }

  // Reject leading whitespace, control characters (e.g. \t, \n, \r), and backslashes
  // that could trick URL parsers into treating a path as protocol-relative.
  if (
    nextParam !== nextParam.trimStart() ||
    /[\u0000-\u001F\u007F\\]/.test(nextParam)
  ) {
    return "/";
  }

  // Only allow relative internal paths starting with a single "/"
  if (!nextParam.startsWith("/") || nextParam.startsWith("//")) {
    return "/";
  }

  try {
    const resolvedUrl = new URL(nextParam, origin);
    if (
      resolvedUrl.origin !== origin ||
      !resolvedUrl.pathname.startsWith("/") ||
      resolvedUrl.pathname.startsWith("//")
    ) {
      return "/";
    }

    return `${resolvedUrl.pathname}${resolvedUrl.search}${resolvedUrl.hash}`;
  } catch {
    return "/";
  }
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = getSafeRedirectPath(searchParams.get("next"), origin);

  if (typeof code === "string" && code.trim().length > 0) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(new URL(next, origin));
    }
  }

  return NextResponse.redirect(new URL("/login?error=auth_failed", origin));
}
