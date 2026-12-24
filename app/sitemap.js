const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://portfolioforge.vercel.app").replace(/\/+$/, "");

export default function sitemap() {
  const now = new Date();
  const routes = [
    { path: "", priority: 1.0, changeFrequency: "weekly" },
    { path: "/sample", priority: 0.9, changeFrequency: "monthly" },
    { path: "/sample/about", priority: 0.6, changeFrequency: "monthly" },
    { path: "/sample/projects", priority: 0.7, changeFrequency: "monthly" },
    { path: "/sample/contact", priority: 0.5, changeFrequency: "monthly" },
    { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
    { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
