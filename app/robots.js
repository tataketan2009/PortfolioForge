const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://portfolioforge.vercel.app").replace(/\/+$/, "");

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/sample", "/terms", "/privacy", "/p/"],
        disallow: ["/studio", "/account", "/api/", "/auth/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
