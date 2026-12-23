"use server";
import { serverSupabase } from "../../lib/supabase/server";
import { siteOrigin } from "../../lib/supabase/site";

export async function getStudioAccount() {
  const client = await serverSupabase();
  if (!client) return { configured: false };
  try {
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) return { configured: true, user: null, drafts: [] };
    const { data: drafts, error: draftError } = await client.from("portfolio_drafts")
      .select("id,title,updated_at").eq("user_id", data.user.id).order("updated_at", { ascending: false });
    return { configured: true, user: { email: data.user.email }, drafts: drafts || [], draftError: Boolean(draftError) };
  } catch { return { configured: true, error: "Could not load your account. Please try again." }; }
}
export async function studioAuthenticate(form) {
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  const signup = form.get("intent") === "signup";
  const acceptedLegal = form.get("acceptedLegal") === "on";
  if (!/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(email) || password.length < 8 || password.length > 256) {
    return { error: "Enter a valid email and a password of at least 8 characters." };
  }
  if (signup && !acceptedLegal) {
    return { error: "Please agree to the Terms of Service and Privacy Policy before creating an account." };
  }
  const client = await serverSupabase();
  if (!client) return { error: "Supabase is not configured." };
  try {
    const result = signup
      ? await client.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: siteOrigin() + "/auth/callback",
            data: { accepted_legal_at: new Date().toISOString() },
          },
        })
      : await client.auth.signInWithPassword({ email, password });
    if (result.error) {
      if (result.error.status === 429) return { error: "Email rate limit reached. Please try again later." };
      if (result.error.code === "email_not_confirmed") return { error: "Confirm your email before signing in." };
      return { error: signup ? "Could not create the account. Check your details and try again." : "Could not sign in. Check your email and password." };
    }
    return { ok: true, confirm: signup && !result.data.session };
  } catch { return { error: "Could not connect to authentication. Please try again." }; }
}
export async function studioSignOut() {
  const client = await serverSupabase();
  if (!client) return { error: "Supabase is not configured." };
  try {
    const { error } = await client.auth.signOut({ scope: "local" });
    return error ? { error: "Could not sign out. Please try again." } : { ok: true };
  } catch { return { error: "Could not sign out. Please try again." }; }
}


export async function studioResend(form) {
  const email = String(form.get("email") || "").trim();
  if (!/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(email)) return { error: "Enter a valid email." };
  const client = await serverSupabase();
  if (!client) return { error: "Supabase is not configured." };
  try {
    const { error } = await client.auth.resend({ type: "signup", email, options: { emailRedirectTo: siteOrigin() + "/auth/callback" } });
    if (error) return { error: error.status === 429 ? "Email rate limit reached. Try again later." : "Could not request a confirmation email." };
    return { ok: true };
  } catch { return { error: "Could not request a confirmation email." }; }
}
