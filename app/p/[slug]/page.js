import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import PublicPortfolioView from "../../../components/PublicPortfolioView";
import { serverSupabase } from "../../../lib/supabase/server";
import { parseSavedPayload } from "../../../lib/supabase/draft-format.mjs";
import { SAMPLE_PORTRAIT } from "../../../lib/portfolio-draft.mjs";
import { evaluateLinkStatus, isValidPortfolioSlug } from "../../../lib/public-links.mjs";

export const dynamic = "force-dynamic";

function StatusCard({ kicker, title, body, ctaHref = "/studio", ctaLabel = "Open Portfolio Studio" }) {
  return (
    <main className="studio">
      <div className="studio-top">
        <Link href="/" className="studio-brand">PortfolioForge<span>.</span></Link>
      </div>
      <div className="studio-wrap" style={{ maxWidth: 640, paddingTop: 48 }}>
        <section className="studio-panel" style={{ textAlign: "left" }}>
          <p className="studio-kicker">{kicker}</p>
          <h1 style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", margin: "8px 0 12px" }}>{title}</h1>
          <p style={{ marginBottom: 20, lineHeight: 1.6 }}>{body}</p>
          <div className="studio-actions">
            <Link href={ctaHref} className="studio-button">{ctaLabel}</Link>
            <Link href="/sample" className="studio-button secondary">View sample portfolio</Link>
          </div>
        </section>
      </div>
    </main>
  );
}

function adminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

export default async function PublicPortfolioPage({ params }) {
  const { slug } = await params;
  if (!isValidPortfolioSlug(slug)) {
    return (
      <StatusCard
        kicker="404 · Not found"
        title="Portfolio link not found"
        body="This link doesn't match a valid PortfolioForge address. Double-check the URL or build your own portfolio in Studio."
      />
    );
  }

  const admin = adminSupabase();
  if (!admin) {
    // Graceful fallback when SUPABASE_SERVICE_ROLE_KEY is not set yet.
    const anon = await serverSupabase();
    const { data: meta } = anon
      ? await anon.from("public_portfolio_links").select("slug, is_published, plan_status, expires_at").eq("slug", slug).maybeSingle()
      : { data: null };
    if (!meta) {
      return (
        <StatusCard
          kicker="Not available"
          title="Portfolio unavailable"
          body="This public link isn't active yet, or the server needs SUPABASE_SERVICE_ROLE_KEY configured in .env.local to serve saved drafts publicly."
        />
      );
    }
    const check = evaluateLinkStatus(meta);
    if (!check.isLive) {
      return (
        <StatusCard
          kicker={check.status === "expired" ? "Expired link" : "Private"}
          title={check.status === "expired" ? "This portfolio link has expired" : "This portfolio is private"}
          body={
            check.status === "expired"
              ? "Its 6-month hosting period has ended. If you own this portfolio, sign in to Portfolio Studio to renew it."
              : "The owner has temporarily unpublished this link."
          }
        />
      );
    }
    return (
      <StatusCard
        kicker="Setup required"
        title="Almost live"
        body={`The link /p/${slug} is active (${check.daysLeft} days left). Add SUPABASE_SERVICE_ROLE_KEY to .env.local to render the full public portfolio.`}
      />
    );
  }

  const { data: link, error: linkErr } = await admin
    .from("public_portfolio_links")
    .select("id, user_id, draft_id, slug, is_published, plan_status, expires_at")
    .eq("slug", slug)
    .maybeSingle();

  if (linkErr) {
    return (
      <StatusCard
        kicker="Database error"
        title="Could not check this portfolio link"
        body={`Supabase returned: ${linkErr.message}. Double-check SUPABASE_SERVICE_ROLE_KEY in .env.local and restart the dev server.`}
      />
    );
  }

  if (!link) {
    return (
      <StatusCard
        kicker="404 · Not found"
        title="Portfolio link not found"
        body="No portfolio is published at this address. It may have been removed or renamed by its owner."
      />
    );
  }

  const check = evaluateLinkStatus(link);
  if (!check.isLive) {
    return (
      <StatusCard
        kicker={check.status === "expired" ? "Expired · 6-month window ended" : "Private"}
        title={check.status === "expired" ? "This portfolio link has expired" : "This portfolio is currently private"}
        body={
          check.status === "expired"
            ? "The 6-month hosting period for this link has ended. If this is your portfolio, sign in to Portfolio Studio to renew and restore it instantly."
            : "The owner has unpublished this portfolio link."
        }
        ctaLabel={check.status === "expired" ? "Renew in Portfolio Studio" : "Open Portfolio Studio"}
      />
    );
  }

  const { data: draftRow, error: draftErr } = await admin
    .from("portfolio_drafts")
    .select("payload")
    .eq("id", link.draft_id)
    .eq("user_id", link.user_id)
    .maybeSingle();

  if (draftErr || !draftRow?.payload) {
    return (
      <StatusCard
        kicker="Unavailable"
        title="Draft could not be loaded"
        body="The portfolio linked to this address is missing or could not be opened."
      />
    );
  }

  const payload = parseSavedPayload(draftRow.payload, link.user_id);
  const bucket = "portfolio-draft-images";

  async function resolveImage(path) {
    if (!path || path === SAMPLE_PORTRAIT) return path || "";
    const { data } = await admin.storage.from(bucket).createSignedUrl(path, 3600);
    return data?.signedUrl || "";
  }

  const portrait = await resolveImage(payload.portrait);
  const projects = [];
  for (const project of payload.draft.projects || []) {
    projects.push(project.image ? { ...project, image: await resolveImage(project.image) } : project);
  }

  // Record a lightweight view count without blocking or breaking rendering if the migration isn't applied yet.
  try {
    await admin.rpc("increment_public_link_view", { target_link_id: link.id });
  } catch { /* Safe to ignore before the view-counter migration is run. */ }

  return (
    <PublicPortfolioView
      draft={{ ...payload.draft, projects }}
      theme={payload.theme}
      presentation={payload.presentation}
      portrait={portrait}
      showEmail={payload.showEmail}
      showLinks={payload.showLinks}
    />
  );
}
