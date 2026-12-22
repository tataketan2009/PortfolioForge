import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_TRIAL_DAYS,
  normalizePortfolioSlug,
  isValidPortfolioSlug,
  computeExpiryIso,
  evaluateLinkStatus,
  publicPortfolioPath,
  buildRenewalOrderStub,
} from "../lib/public-links.mjs";

test("normalizePortfolioSlug and isValidPortfolioSlug handle safe URL slugs", () => {
  assert.equal(normalizePortfolioSlug("Mira Rao — Portfolio!"), "mira-rao-portfolio");
  assert.equal(isValidPortfolioSlug("mira-rao-2026"), true);
  assert.equal(isValidPortfolioSlug("-bad-slug"), false);
  assert.equal(isValidPortfolioSlug("x"), false);
  assert.equal(publicPortfolioPath("Mira Rao"), "/p/mira-rao");
});

test("computeExpiryIso defaults to 180 days (~6 months) and evaluateLinkStatus flags live vs expired", () => {
  const start = new Date("2026-12-22T00:00:00.000Z");
  const expiresAt = computeExpiryIso(DEFAULT_TRIAL_DAYS, start);
  assert.equal(expiresAt, "2027-06-20T00:00:00.000Z");

  const live = evaluateLinkStatus(
    { is_published: true, plan_status: "trial", expires_at: expiresAt },
    new Date("2027-06-10T00:00:00.000Z")
  );
  assert.deepEqual(live, { status: "trial", isLive: true, daysLeft: 10 });

  const expired = evaluateLinkStatus(
    { is_published: true, plan_status: "trial", expires_at: expiresAt },
    new Date("2027-06-21T00:00:00.000Z")
  );
  assert.deepEqual(expired, { status: "expired", isLive: false, daysLeft: 0 });
});

test("buildRenewalOrderStub normalizes provider and bounds renewal values", () => {
  const stub = buildRenewalOrderStub({ slug: "Mira Rao", provider: "razorpay", days: 30, amountInr: 149 });
  assert.equal(stub.ready, false);
  assert.equal(stub.provider, "razorpay");
  assert.equal(stub.slug, "mira-rao");
  assert.equal(stub.durationDays, 30);
  assert.equal(stub.currency, "INR");
  assert.equal(stub.amountInr, 149);
});
