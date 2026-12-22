import { NextResponse } from "next/server";
import { serverSupabase } from "../../../lib/supabase/server";
import { siteOrigin } from "../../../lib/supabase/site";

export async function GET(request) {
  const code = new URL(request.url).searchParams.get("code");
  const client = await serverSupabase();
  if (code && client) {
    try {
      const { error } = await client.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL("/studio", siteOrigin()));
    } catch { /* Show the recovery page below. */ }
  }
  return NextResponse.redirect(new URL("/?confirmation=failed", siteOrigin()));
}
