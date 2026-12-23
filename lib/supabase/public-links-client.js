import { browserSupabase } from "./browser";
import { currentUser } from "./drafts";
import {
  DEFAULT_TRIAL_DAYS,
  computeExpiryIso,
  isValidPortfolioSlug,
  normalizePortfolioSlug,
} from "../public-links.mjs";

const SELECT_COLS_BASE = "id, draft_id, slug, is_published, plan_status, expires_at, renewal_provider, last_payment_ref, updated_at";
const SELECT_COLS = `${SELECT_COLS_BASE}, view_count, last_viewed_at`;

function isMissingViewColumn(error) {
  const msg = String(error?.message || "");
  return msg.includes("view_count") || msg.includes("last_viewed_at");
}

export async function listMyPublicLinks() {
  const client = browserSupabase();
  const user = await currentUser();
  if (!client || !user) return { signedIn: false, links: [] };
  let { data, error } = await client
    .from("public_portfolio_links")
    .select(SELECT_COLS)
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });
  if (error && isMissingViewColumn(error)) {
    ({ data, error } = await client
      .from("public_portfolio_links")
      .select(SELECT_COLS_BASE)
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false }));
  }
  if (error) throw Error(error.message);
  return { signedIn: true, links: data || [] };
}

export async function getPublicLinkForDraft(draftId) {
  if (!draftId) return null;
  const client = browserSupabase();
  const user = await currentUser();
  if (!client || !user) return null;
  let { data, error } = await client
    .from("public_portfolio_links")
    .select(SELECT_COLS)
    .eq("draft_id", draftId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error && isMissingViewColumn(error)) {
    ({ data, error } = await client
      .from("public_portfolio_links")
      .select(SELECT_COLS_BASE)
      .eq("draft_id", draftId)
      .eq("user_id", user.id)
      .maybeSingle());
  }
  if (error) throw Error(error.message);
  return data || null;
}

export async function publishDraftLink({ draftId, slug }) {
  const client = browserSupabase();
  const user = await currentUser();
  if (!client || !user) throw Error("Sign in to publish your portfolio link.");
  if (!draftId) throw Error("Save your private draft first before publishing.");

  const cleanSlug = normalizePortfolioSlug(slug);
  if (!isValidPortfolioSlug(cleanSlug)) {
    throw Error("Use 3–64 lowercase letters, numbers, or hyphens for your link slug.");
  }

  const existing = await getPublicLinkForDraft(draftId);
  const nowIso = new Date().toISOString();

  if (existing) {
    const keepExpiry =
      existing.expires_at &&
      Date.parse(existing.expires_at) > Date.now() &&
      existing.plan_status !== "expired";
    const { data, error } = await client
      .from("public_portfolio_links")
      .update({
        slug: cleanSlug,
        is_published: true,
        plan_status: keepExpiry ? existing.plan_status : "trial",
        expires_at: keepExpiry ? existing.expires_at : computeExpiryIso(DEFAULT_TRIAL_DAYS),
        updated_at: nowIso,
      })
      .eq("id", existing.id)
      .eq("user_id", user.id)
      .select(SELECT_COLS)
      .single();
    if (error) {
      if (error.code === "23505") throw Error("That link slug is already taken. Try another one.");
      throw Error(error.message);
    }
    return data;
  }

  const { data, error } = await client
    .from("public_portfolio_links")
    .insert({
      user_id: user.id,
      draft_id: draftId,
      slug: cleanSlug,
      is_published: true,
      plan_status: "trial",
      expires_at: computeExpiryIso(DEFAULT_TRIAL_DAYS),
      updated_at: nowIso,
    })
    .select(SELECT_COLS)
    .single();
  if (error) {
    if (error.code === "23505") throw Error("That link slug is already taken. Try another one.");
    throw Error(error.message);
  }
  return data;
}

export async function unpublishDraftLink(draftId) {
  const client = browserSupabase();
  const user = await currentUser();
  if (!client || !user) throw Error("Sign in to manage your public link.");
  const { data, error } = await client
    .from("public_portfolio_links")
    .update({ is_published: false, updated_at: new Date().toISOString() })
    .eq("draft_id", draftId)
    .eq("user_id", user.id)
    .select(SELECT_COLS)
    .single();
  if (error) throw Error(error.message);
  return data;
}

export async function deletePublicLink(linkId) {
  const client = browserSupabase();
  const user = await currentUser();
  if (!client || !user) throw Error("Sign in to delete a public link.");
  const { error } = await client
    .from("public_portfolio_links")
    .delete()
    .eq("id", linkId)
    .eq("user_id", user.id);
  if (error) throw Error(error.message);
  return true;
}
