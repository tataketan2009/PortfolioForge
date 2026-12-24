"use client";
import { useEffect, useMemo, useState } from "react";
import { evaluateAtsReadiness } from "../lib/ats-readiness.mjs";
import {
  evaluateLinkStatus,
  isValidCustomDomain,
  normalizeCustomDomain,
  normalizePortfolioSlug,
  publicPortfolioPath,
} from "../lib/public-links.mjs";
import { browserSupabase } from "../lib/supabase/browser";
import {
  getPublicLinkForDraft,
  publishDraftLink,
  unpublishDraftLink,
} from "../lib/supabase/public-links-client";

export default function PublishPortfolioPanel({ draft, draftName, savedId, onEnsureSaved }) {
  const [slug, setSlug] = useState(() => normalizePortfolioSlug(draftName || "portfolio"));
  const [linkRow, setLinkRow] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [customDomain, setCustomDomain] = useState("");
  const supabaseReady = Boolean(browserSupabase());

  useEffect(() => {
    if (!linkRow && draftName) setSlug(normalizePortfolioSlug(draftName));
  }, [draftName, linkRow]);

  useEffect(() => {
    let active = true;
    if (!supabaseReady || !savedId) {
      setLinkRow(null);
      return undefined;
    }
    getPublicLinkForDraft(savedId)
      .then((row) => {
        if (!active) return;
        setLinkRow(row);
        if (row?.slug) setSlug(row.slug);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [savedId, supabaseReady]);

  const readiness = useMemo(
    () => evaluateAtsReadiness(draft || { basics: { full_name: draftName || "" } }, jobDescription),
    [draft, draftName, jobDescription]
  );

  const normalizedDomain = normalizeCustomDomain(customDomain);
  const domainValid = !normalizedDomain || isValidCustomDomain(normalizedDomain);

  const statusInfo = linkRow ? evaluateLinkStatus(linkRow) : null;
  const sharePath = linkRow ? publicPortfolioPath(linkRow.slug) : publicPortfolioPath(slug);
  const expiryLabel = linkRow?.expires_at
    ? new Date(linkRow.expires_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "";

  async function handlePublish() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const id = savedId || (await onEnsureSaved?.());
      if (!id) throw Error("Save your private draft first before publishing.");
      const row = await publishDraftLink({ draftId: id, slug });
      setLinkRow(row);
      setSlug(row.slug);
      setNotice("Public link is live for 6 months.");
    } catch (err) {
      setError(err.message || "Could not publish your link.");
    } finally {
      setBusy(false);
    }
  }

  async function handleUnpublish() {
    if (!savedId) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const row = await unpublishDraftLink(savedId);
      setLinkRow(row);
      setNotice("Public link is now private.");
    } catch (err) {
      setError(err.message || "Could not unpublish your link.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCopy() {
    try {
      const fullUrl = `${window.location.origin}${sharePath}`;
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Copy failed — select the link manually.");
    }
  }

  async function handleRenewStub() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/public-links/renew", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: linkRow?.slug || slug, provider: "upi", days: 180, amountInr: 199 }),
      });
      const data = await res.json();
      setNotice(data.note || "Renewal checkout will be connected next.");
    } catch {
      setError("Could not reach the renewal endpoint.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="studio-panel publish-panel">
      <div className="publish-head">
        <div>
          <p className="studio-kicker">Public share link · 6 months</p>
          <h3>Publish your portfolio</h3>
        </div>
        {statusInfo && (
          <span className={`publish-badge is-${statusInfo.status}`}>
            {statusInfo.isLive
              ? `Live · ${statusInfo.daysLeft}d left`
              : statusInfo.status === "expired"
                ? "Expired"
                : "Private"}
          </span>
        )}
      </div>

      <details className="ats-readiness" open={readiness.score < 85}>
        <summary className="ats-summary">
          <span>ATS &amp; publish readiness</span>
          <span className={`ats-score-pill ${readiness.score >= 85 ? "is-good" : readiness.score >= 60 ? "is-mid" : "is-low"}`}>
            {readiness.score}/100 · {readiness.label}
          </span>
        </summary>
        <div className="ats-body">
          <div className="ats-meter" aria-hidden="true">
            <div
              className={`ats-meter-fill ${readiness.score >= 85 ? "is-good" : readiness.score >= 60 ? "is-mid" : "is-low"}`}
              style={{ width: `${readiness.score}%` }}
            />
          </div>
          {readiness.score < 100 && (
            <div className="ats-fixes">
              <strong>Top fixes to reach 100/100</strong>
              <ul>
                {readiness.checks
                  .filter((c) => c.points < c.maxPoints)
                  .sort((a, b) => (b.maxPoints - b.points) - (a.maxPoints - a.points))
                  .slice(0, 3)
                  .map((item) => (
                    <li key={item.id}>
                      <span className="ats-gain">+{item.maxPoints - item.points} pts</span>{" "}
                      <span>{item.label}: {item.hint}</span>
                    </li>
                  ))}
              </ul>
            </div>
          )}
          <ul className="ats-check-list">
            {readiness.checks.map((item) => (
              <li key={item.id} className={item.passed ? "is-pass" : "is-warn"}>
                <span className="ats-check-mark" aria-hidden="true">{item.passed ? "✓" : "!"}</span>
                <div>
                  <strong>{item.label}</strong>
                  <span className="ats-check-hint">{item.hint} ({item.points}/{item.maxPoints})</span>
                </div>
              </li>
            ))}
          </ul>
          <label className="studio-field ats-jd-field">
            <span>Optional: paste a target job description to check keywords</span>
            <textarea
              rows={2}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste role requirements (e.g. React, PostgreSQL, Docker, REST APIs)..."
            />
          </label>
          {readiness.keywordMatch && (
            <div className="ats-keywords">
              <p className="control-hint">
                Keyword match: <strong>{readiness.keywordMatch.matchPercent}%</strong> ({readiness.keywordMatch.matched.length}/{readiness.keywordMatch.total})
              </p>
              {readiness.keywordMatch.missing.length > 0 && (
                <p className="ats-missing">
                  Missing: {readiness.keywordMatch.missing.slice(0, 8).join(", ")}
                </p>
              )}
            </div>
          )}
        </div>
      </details>

      {!supabaseReady ? (
        <p className="studio-note">Connect Supabase in <code>.env.local</code> and apply the <code>public_portfolio_links</code> migration to enable live public links.</p>
      ) : (
        <>
          <label className="studio-field publish-slug-field">
            <span>Custom link address</span>
            <div className="publish-slug-input">
              <span>/p/</span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(normalizePortfolioSlug(e.target.value))}
                placeholder="your-name"
                disabled={busy}
                maxLength={64}
              />
            </div>
          </label>

          <label className="studio-field custom-domain-field">
            <span>Custom domain <small>(coming soon)</small></span>
            <input
              type="text"
              value={customDomain}
              onChange={(e) => setCustomDomain(e.target.value)}
              placeholder="yourname.com"
              disabled={busy}
              maxLength={253}
            />
            {!domainValid ? (
              <span className="ats-domain-error">Enter a valid hostname like <code>yourname.com</code>.</span>
            ) : normalizedDomain ? (
              <span className="control-hint">
                Format looks good. DNS verification and domain attachment for <code>{normalizedDomain}</code> will unlock after launch.
              </span>
            ) : (
              <span className="control-hint">
                Optional custom domain support is prepped and will connect via DNS verification later.
              </span>
            )}
          </label>

          {expiryLabel && (
            <p className="control-hint">
              {statusInfo?.isLive ? `Active until ${expiryLabel}.` : `Ended on ${expiryLabel}.`}
            </p>
          )}

          {error && <p className="studio-error" role="alert">{error}</p>}
          {notice && <p role="status" className="publish-notice">{notice}</p>}

          <div className="studio-actions">
            <button type="button" className="studio-button" disabled={busy} onClick={handlePublish}>
              {busy ? "Updating…" : linkRow && statusInfo?.isLive ? "Update public link" : "Publish live link (6 mo)"}
            </button>
            {linkRow && statusInfo?.isLive && (
              <>
                <button type="button" className="studio-button secondary" onClick={handleCopy}>
                  {copied ? "Copied ✓" : "Copy link"}
                </button>
                <a href={sharePath} target="_blank" rel="noreferrer" className="studio-button secondary">
                  Open ↗
                </a>
                <button type="button" className="studio-button secondary" disabled={busy} onClick={handleUnpublish}>
                  Unpublish
                </button>
              </>
            )}
            {statusInfo?.status === "expired" && (
              <button type="button" className="studio-button secondary" disabled={busy} onClick={handleRenewStub}>
                Renew (UPI / Razorpay)
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
