import { NextResponse } from "next/server";
import { serverSupabase } from "../../../lib/supabase/server";
import { siteOrigin } from "../../../lib/supabase/site";

export async function GET(request) {
  const tokenHash = new URL(request.url).searchParams.get("token_hash");
  const client = await serverSupabase();
  if (tokenHash && tokenHash.length <= 512 && client) {
    try {
      const { error } = await client.auth.verifyOtp({ token_hash: tokenHash, type: "email" });
      if (!error) return NextResponse.redirect(new URL("/studio", siteOrigin()));
    } catch { /* Show the recovery page below. */ }
  }
  return NextResponse.redirect(new URL("/?confirmation=failed", siteOrigin()));
}
