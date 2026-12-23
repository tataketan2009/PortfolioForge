const STOP_WORDS = new Set([
  "about", "above", "across", "after", "again", "against", "along", "also", "among", "another",
  "around", "because", "before", "being", "below", "between", "both", "build", "building", "built",
  "could", "create", "creating", "deliver", "design", "develop", "developing", "during", "each",
  "either", "ensure", "every", "experience", "experienced", "following", "from", "good", "great",
  "have", "having", "help", "high", "including", "into", "join", "knowledge", "like", "looking",
  "make", "manage", "more", "most", "must", "need", "other", "over", "part", "please", "plus",
  "position", "preferred", "product", "products", "project", "projects", "related", "required",
  "requirements", "responsibilities", "role", "same", "should", "skills", "some", "strong", "such",
  "support", "team", "teams", "than", "that", "their", "them", "then", "there", "these", "they",
  "this", "those", "through", "time", "tools", "using", "very", "want", "well", "were", "what",
  "when", "where", "which", "while", "will", "with", "within", "without", "work", "working", "would",
  "years", "year", "your",
]);

function flattenDraftText(draft = {}) {
  const parts = [];
  const basics = draft?.basics || {};
  parts.push(basics.full_name, basics.headline, basics.summary, basics.location, basics.email);
  for (const link of draft?.links || []) parts.push(link?.label, link?.url);
  for (const item of draft?.experience || []) {
    parts.push(item?.role, item?.company, item?.summary);
    for (const h of item?.highlights || []) parts.push(h);
  }
  for (const proj of draft?.projects || []) {
    parts.push(proj?.name, proj?.title, proj?.summary, proj?.description, proj?.role);
    for (const t of proj?.tech || proj?.stack || []) parts.push(t);
    for (const h of proj?.highlights || []) parts.push(h);
  }
  for (const edu of draft?.education || []) {
    parts.push(edu?.institution, edu?.school, edu?.degree, edu?.field);
  }
  for (const group of draft?.skills || []) {
    if (typeof group === "string") parts.push(group);
    else {
      parts.push(group?.category, group?.name);
      for (const s of group?.items || []) parts.push(s);
    }
  }
  return parts.filter(Boolean).join(" ").toLowerCase();
}

function countSkills(draft = {}) {
  const set = new Set();
  for (const group of draft?.skills || []) {
    if (typeof group === "string") {
      if (group.trim()) set.add(group.trim().toLowerCase());
    } else {
      for (const item of group?.items || []) {
        if (String(item || "").trim()) set.add(String(item).trim().toLowerCase());
      }
    }
  }
  return set.size;
}

/**
 * Extracts notable keywords from a pasted job description for quick matching.
 */
export function extractKeywords(jobDescription = "", limit = 18) {
  const raw = String(jobDescription || "").toLowerCase();
  if (!raw.trim()) return [];
  const tokens = raw.match(/[a-z][a-z0-9.+#/-]{1,24}/g) || [];
  const counts = new Map();
  for (const tok of tokens) {
    const clean = tok.replace(/[.,/]+$/, "");
    if (clean.length < 3 && !["ui", "ux", "ai", "ml", "go", "js", "ts", "qa", "ci"].includes(clean)) continue;
    if (STOP_WORDS.has(clean)) continue;
    counts.set(clean, (counts.get(clean) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, limit)
    .map(([word]) => word);
}

/**
 * Evaluates section completeness, link hygiene, and optional JD keyword match before publishing.
 */
export function evaluateAtsReadiness(draft = {}, jobDescription = "") {
  const basics = draft?.basics || {};
  const hasName = Boolean(String(basics.full_name || "").trim());
  const hasHeadline = Boolean(String(basics.headline || "").trim());
  const summaryLen = String(basics.summary || "").trim().length;
  const hasContact = Boolean(String(basics.email || "").trim() || String(basics.phone || "").trim());
  const linkCount = (draft?.links || []).filter((l) => String(l?.url || "").trim()).length;
  const projects = (draft?.projects || []).filter((p) => String(p?.name || p?.title || "").trim());
  const projectsWithLinks = projects.filter((p) => String(p?.url || p?.live_url || p?.repo_url || "").trim()).length;
  const hasExpOrEdu = Boolean((draft?.experience || []).length || (draft?.education || []).length);
  const skillCount = countSkills(draft);

  const checks = [
    {
      id: "identity",
      label: "Name & target headline",
      points: hasName && hasHeadline ? 15 : hasName ? 8 : 0,
      maxPoints: 15,
      passed: hasName && hasHeadline,
      hint: hasName && hasHeadline ? "Clear role identity." : "Add both your full name and a short target role headline.",
    },
    {
      id: "summary",
      label: "Short bio / summary",
      points: summaryLen >= 60 ? 15 : summaryLen >= 20 ? 8 : 0,
      maxPoints: 15,
      passed: summaryLen >= 60,
      hint: summaryLen >= 60 ? `${summaryLen} characters.` : "Aim for 1–2 concise sentences (60+ characters).",
    },
    {
      id: "contact",
      label: "Direct contact detail",
      points: hasContact ? 10 : 0,
      maxPoints: 10,
      passed: hasContact,
      hint: hasContact ? "Recruiters can reach you." : "Add an email address (or phone if you want it public).",
    },
    {
      id: "links",
      label: "Profile links (GitHub / LinkedIn)",
      points: linkCount >= 1 ? 10 : 0,
      maxPoints: 10,
      passed: linkCount >= 1,
      hint: linkCount >= 1 ? `${linkCount} profile link${linkCount === 1 ? "" : "s"} added.` : "Add at least one LinkedIn, GitHub, or live profile URL.",
    },
    {
      id: "projects",
      label: "Projects with proof links",
      points: projects.length >= 2 && projectsWithLinks >= 1 ? 20 : projects.length >= 1 ? 12 : 0,
      maxPoints: 20,
      passed: projects.length >= 2 && projectsWithLinks >= 1,
      hint:
        projects.length >= 2 && projectsWithLinks >= 1
          ? `${projects.length} projects (${projectsWithLinks} linked).`
          : "Add at least 2 projects and link a demo or repository.",
    },
    {
      id: "background",
      label: "Experience or education",
      points: hasExpOrEdu ? 15 : 0,
      maxPoints: 15,
      passed: hasExpOrEdu,
      hint: hasExpOrEdu ? "Timeline section populated." : "Add at least one role, internship, or degree.",
    },
    {
      id: "skills",
      label: "Skills list (5+ items)",
      points: skillCount >= 5 ? 15 : skillCount >= 1 ? 8 : 0,
      maxPoints: 15,
      passed: skillCount >= 5,
      hint: skillCount >= 5 ? `${skillCount} skills listed.` : `Only ${skillCount} listed—aim for 5+ specific skills.`,
    },
  ];

  const score = checks.reduce((sum, c) => sum + c.points, 0);
  const label = score >= 85 ? "Ready to publish" : score >= 60 ? "Almost ready" : "Needs polish";

  const keywords = extractKeywords(jobDescription);
  let keywordMatch = null;
  if (keywords.length) {
    const haystack = flattenDraftText(draft);
    const matched = [];
    const missing = [];
    for (const kw of keywords) {
      if (haystack.includes(kw)) matched.push(kw);
      else missing.push(kw);
    }
    const matchPercent = Math.round((matched.length / keywords.length) * 100);
    keywordMatch = { total: keywords.length, matched, missing, matchPercent };
  }

  return { score, label, checks, keywordMatch };
}
