export function siteOrigin() {
  const configured = process.env.PORTFOLIOFORGE_SITE_URL || "http://127.0.0.1:3000";
  return new URL(configured).origin;
}
