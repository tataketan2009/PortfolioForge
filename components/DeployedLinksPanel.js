"use client";
import { useEffect, useState } from "react";
import { evaluateLinkStatus, publicPortfolioPath } from "../lib/public-links.mjs";
import { browserSupabase } from "../lib/supabase/browser";
import { deletePublicLink, listMyPublicLinks } from "../lib/supabase/public-links-client";

export default function DeployedLinksPanel({ onOpenDraft, onOpenAccount, onClose }) {
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [links, setLinks] = useState([]);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const supabaseReady = Boolean(browserSupabase());

  async function refresh() {
    if (!supabaseReady) { setLoading(false); return; }
    setLoading(true);
    setError("");
    try {
      const result = await listMyPublicLinks();
      setSignedIn(result.signedIn);
      setLinks(result.links);
    } catch (err) {
      setError(err.message || "Could not load your deployed portfolios.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabaseReady]);

  async function handleCopy(row) {
    try {
      const fullUrl = `${window.location.origin}${publicPortfolioPath(row.slug)}`;
      await navigator.clipboard.writeText(fullUrl);
      setCopiedId(row.id);
      setTimeout(() => setCopiedId(""), 1800);
    } catch {
      setError("Copy failed — open the link and copy it from your browser bar.");
    }
  }

  async function handleDelete(row) {
    const path = publicPortfolioPath(row.slug);
    if (!window.confirm(`Delete live link ${path}? Your saved draft in Studio will stay safe.`)) return;
    setDeletingId(row.id);
    setError("");
    try {
      await deletePublicLink(row.id);
      setLinks((current) => current.filter((item) => item.id !== row.id));
    } catch (err) {
      setError(err.message || "Could not delete this live link.");
    } finally {
      setDeletingId("");
    }
  }

  if (!supabaseReady) {
    return (
      <section className="site-settings deployed-links-panel" aria-label="Deployed portfolios">
        <h3>Deployed portfolios</h3>
        <p>Connect Supabase in <code>.env.local</code> to view your live public portfolio links.</p>
      </section>
    );
  }

  return (
    <section className="site-settings deployed-links-panel" aria-label="Deployed portfolios">
      <div className="deployed-links-head">
        <h3>Deployed portfolios</h3>
        <button type="button" className="text-button" onClick={refresh} disabled={loading}>
          {loading ? "Loading…" : "Refresh"}
        </button>
      </div>

      {error && <p className="studio-error" role="alert">{error}</p>}

      {!loading && !signedIn ? (
        <div className="deployed-empty">
          <p>Sign in to see the portfolios you&apos;ve published.</p>
          <button type="button" className="studio-button" onClick={onOpenAccount}>Go to Account</button>
        </div>
      ) : !loading && links.length === 0 ? (
        <div className="deployed-empty">
          <p>No deployed portfolios yet. Open a portfolio in Studio and click <strong>Publish live link (6 mo)</strong>.</p>
        </div>
      ) : (
        <ul className="deployed-links-list">
          {links.map((row) => {
            const st = evaluateLinkStatus(row);
            const path = publicPortfolioPath(row.slug);
            const expiry = row.expires_at
              ? new Date(row.expires_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
              : "";
            return (
              <li key={row.id} className="deployed-link-card">
                <div className="deployed-link-top">
                  <strong>{path}</strong>
                  <span className={`publish-badge is-${st.status}`}>
                    {st.isLive ? `Live · ${st.daysLeft}d` : st.status === "expired" ? "Expired" : "Private"}
                  </span>
                </div>
                <p className="deployed-link-meta">
                  <strong>{Number(row.view_count || 0)} {Number(row.view_count || 0) === 1 ? "view" : "views"}</strong>
                  {row.last_viewed_at
                    ? ` · Last viewed ${new Date(row.last_viewed_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`
                    : ""}
                  {expiry ? ` · ${st.isLive ? `Expires ${expiry}` : `Ended ${expiry}`}` : ""}
                </p>
                <div className="deployed-link-actions">
                  <a href={path} target="_blank" rel="noreferrer" className="studio-button secondary" onClick={onClose}>
                    Open ↗
                  </a>
                  <button type="button" className="studio-button secondary" onClick={() => handleCopy(row)}>
                    {copiedId === row.id ? "Copied ✓" : "Copy"}
                  </button>
                  <button
                    type="button"
                    className="studio-button secondary"
                    onClick={async () => {
                      await onOpenDraft?.(row.draft_id, true);
                      onClose?.();
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="studio-button secondary deployed-delete-btn"
                    disabled={deletingId === row.id}
                    onClick={() => handleDelete(row)}
                  >
                    {deletingId === row.id ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
