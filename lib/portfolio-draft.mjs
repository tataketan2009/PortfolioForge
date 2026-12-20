export const SAMPLE_PORTRAIT = "/images/sample-portrait.webp";
export function emptyPortfolio() {
  return {
    basics: { full_name: "", headline: "", email: "", phone: "", location: "", linkedin: "", github: "", website: "", summary: "" },
    education: [], skills: [], projects: [], experience: [], achievements: [], extraction_notes: [],
  };
}
export const newEntry = {
  education: () => ({ institution: "", degree: "", field: "", start_year: "", end_year: "", grade: "", source_quote: "" }),
  skills: () => ({ category: "", items: [] }),
  projects: () => ({ title: "", description: "", tech_stack: [], role: "", highlights: [], links: { github: "", live: "" }, source_quote: "" }),
  experience: () => ({ company: "", role: "", start_date: "", end_date: "", highlights: [], source_quote: "" }),
  achievements: () => ({ text: "", source_quote: "" }),
};
export function safeHttpUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : "";
  } catch { return ""; }
}
export function safeEmail(value) {
  return /^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value || "") ? value : "";
}
export function preparePreview(draft, showEmail, showLinks = false) {
  return {
    ...draft,
    basics: { ...draft.basics, email: showEmail ? safeEmail(draft.basics.email) : "", phone: "", linkedin: showLinks ? safeHttpUrl(draft.basics.linkedin) : "", github: showLinks ? safeHttpUrl(draft.basics.github) : "", website: showLinks ? safeHttpUrl(draft.basics.website) : "" },
    projects: draft.projects.filter(p => p.title.trim()).map((p, index) => ({
      ...p,
      slug: (p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "project") + "-" + (index + 1),
      links: { github: safeHttpUrl(p.links?.github), live: safeHttpUrl(p.links?.live) },
      tech_stack: p.tech_stack.filter(Boolean), highlights: p.highlights.filter(Boolean),
    })),
    education: draft.education.filter(e => e.institution.trim()),
    skills: draft.skills.filter(s => s.category.trim()).map(s => ({ ...s, items: s.items.filter(Boolean) })),
    experience: draft.experience.filter(e => e.company.trim()),
    achievements: draft.achievements.filter(a => a.text.trim()),
  };
}
