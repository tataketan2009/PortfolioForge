export const DEFAULT_TRIAL_DAYS = 180; // ~6 months
export const PLAN_STATUSES = ["trial", "active", "expired", "cancelled"];
export const RENEWAL_PROVIDERS = ["razorpay", "upi"];

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,62}[a-z0-9])$/;

/**
 * Turns a candidate name or custom label into a safe URL slug for /p/[slug].
 */
export function normalizePortfolioSlug(raw = "") {
  const base = String(raw)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
    .replace(/-+$/g, "");
  return base || "portfolio";
}

export function isValidPortfolioSlug(slug) {
  return typeof slug === "string" && SLUG_RE.test(slug);
}

/**
 * Computes an expiry ISO timestamp `days` from `fromDate` (defaults to 180 days / ~6 months).
 */
export function computeExpiryIso(days = DEFAULT_TRIAL_DAYS, fromDate = new Date()) {
  const safeDays = Number.isFinite(days) && days > 0 ? Math.min(Math.floor(days), 365) : DEFAULT_TRIAL_DAYS;
  const startMs = fromDate instanceof Date ? fromDate.getTime() : Date.parse(fromDate);
  const base = Number.isFinite(startMs) ? startMs : Date.now();
  return new Date(base + safeDays * 86_400_000).toISOString();
}

/**
 * Evaluates whether a public link record is currently live, expired, or unpublished.
 */
export function evaluateLinkStatus(record, now = new Date()) {
  if (!record || typeof record !== "object") return { status: "missing", isLive: false, daysLeft: 0 };
  if (!record.is_published) return { status: "unpublished", isLive: false, daysLeft: 0 };
  if (record.plan_status === "cancelled") return { status: "cancelled", isLive: false, daysLeft: 0 };

  const nowMs = now instanceof Date ? now.getTime() : Date.parse(now);
  const expiryMs = Date.parse(record.expires_at);
  if (!Number.isFinite(expiryMs) || expiryMs <= nowMs || record.plan_status === "expired") {
    return { status: "expired", isLive: false, daysLeft: 0 };
  }

  const daysLeft = Math.ceil((expiryMs - nowMs) / 86_400_000);
  const status = record.plan_status === "active" ? "active" : "trial";
  return { status, isLive: true, daysLeft };
}

/**
 * Builds the public share path for a given slug.
 */
export function publicPortfolioPath(slug) {
  const clean = normalizePortfolioSlug(slug);
  return `/p/${clean}`;
}

/**
 * Stub payload builder for tomorrow's Razorpay / UPI renewal checkout endpoint.
 */
export function buildRenewalOrderStub({ slug, provider = "upi", days = 30, amountInr = 99 } = {}) {
  const cleanSlug = normalizePortfolioSlug(slug);
  const safeProvider = RENEWAL_PROVIDERS.includes(provider) ? provider : "upi";
  return {
    ready: false,
    provider: safeProvider,
    slug: cleanSlug,
    durationDays: Math.max(1, Math.min(365, Math.floor(Number(days) || 30))),
    currency: "INR",
    amountInr: Math.max(1, Math.floor(Number(amountInr) || 99)),
    note: "Wire live Razorpay/UPI order creation and webhook signature verification before enabling charges.",
  };
}

const DOMAIN_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;

/**
 * Strips protocol/path/whitespace from a candidate custom domain (e.g. "https://Me.dev/" -> "me.dev").
 */
export function normalizeCustomDomain(raw = "") {
  return String(raw)
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "");
}

/**
 * Validates whether a normalized hostname is safe to attach as a future custom domain.
 */
export function isValidCustomDomain(raw = "") {
  const clean = normalizeCustomDomain(raw);
  return clean.length > 0 && clean.length <= 253 && DOMAIN_RE.test(clean);
}
