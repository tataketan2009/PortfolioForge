"use server";
import { redirect } from "next/navigation";
import { serverSupabase } from "../../lib/supabase/server";
import { siteOrigin } from "../../lib/supabase/site";

function accountError(error) {
  const message = String(error?.message || "").toLowerCase();
  if (message.includes("email not confirmed")) return "unconfirmed";
  if (message.includes("invalid login credentials")) return "credentials";
  if (error?.status === 429) return "rate";
  if (message.includes("password")) return "password";
  return "auth";
}
export async function authenticate(form) {
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  const intent = form.get("intent") === "signup" ? "signup" : "login";
  if (!/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(email) || password.length < 8 || password.length > 256) {
    redirect("/account?notice=invalid");
  }
  const siteUrl = siteOrigin();
  let result;
  try {
    const client = await serverSupabase();
    if (!client) redirect("/account?notice=setup");
    result = intent === "signup"
      ? await client.auth.signUp({
          email, password,
          options: { emailRedirectTo: siteUrl + "/auth/callback" },
        })
      : await client.auth.signInWithPassword({ email, password });
  } catch (error) {
    // Next.js redirects must be allowed to propagate.
    if (error?.digest?.startsWith("NEXT_REDIRECT")) throw error;
    redirect("/account?notice=auth");
  }
  if (result.error) redirect("/account?notice=" + accountError(result.error));
  redirect(intent === "signup" && !result.data.session ? "/account?notice=confirm" : "/account");
}
export async function signOut() {
  const client = await serverSupabase();
  if (client) await client.auth.signOut({ scope: "local" });
  redirect("/account");
}


export async function resendConfirmation(form) {
  const email = String(form.get("email") || "").trim();
  if (!/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(email)) redirect("/account?notice=invalid");
  const client = await serverSupabase();
  if (!client) redirect("/account?notice=setup");
  let error;
  try {
    ({ error } = await client.auth.resend({
      type: "signup", email, options: { emailRedirectTo: siteOrigin() + "/auth/callback" },
    }));
  } catch { redirect("/account?notice=auth"); }
  redirect(error ? "/account?notice=" + accountError(error) : "/account?notice=resent");
}
