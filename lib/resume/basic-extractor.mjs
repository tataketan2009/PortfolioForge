import { emptyPortfolio, newEntry } from "../portfolio-draft.mjs";
import { validatePortfolio } from "./schema.mjs";

const headings = {
  education: /^(education|academic background|academics)$/i,
  skills: /^(skills|technical skills|technologies|skills and tools)$/i,
  projects: /^(projects|personal projects|academic projects|selected projects)$/i,
  experience: /^(experience|work experience|professional experience|internships)$/i,
  achievements: /^(achievements|awards|honors|certifications)$/i,
  summary: /^(summary|profile|about me|professional summary|objective)$/i,
};
const clean = line => line.replace(/^[\s•●▪*-]+/, "").trim();

// Conservative offline extraction. Unrecognized text remains available for review.
export function extractBasicDraft(text) {
  const draft = emptyPortfolio();
  const groups = { header: [] };
  let section = "header";
  for (const raw of String(text).split(/\r?\n/)) {
    const line = clean(raw).slice(0, 4000);
    if (!line) continue;
    const colon = line.indexOf(":");
    if (colon > 0) {
      const inline = Object.entries(headings).find(([, pattern]) => pattern.test(line.slice(0, colon).trim()));
      if (inline) {
        section = inline[0]; groups[section] ||= [];
        if (line.slice(colon + 1).trim()) groups[section].push(line.slice(colon + 1).trim());
        continue;
      }
    }
    const heading = Object.entries(headings).find(([, pattern]) => pattern.test(line.replace(/:$/, "")));
    if (heading) { section = heading[0]; groups[section] ||= []; }
    else (groups[section] ||= []).push(/^\s*[•●▪*-]\s+/.test(raw) && ["projects", "experience"].includes(section) ? `• ${line}` : line);
  }
  const email = String(text).match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || "";
  draft.basics.email = email;
  for (const [key, pattern] of [
    ["linkedin", /https?:\/\/(?:www\.)?linkedin\.com\/[^\s|,]+/i],
    ["github", /https?:\/\/(?:www\.)?github\.com\/[^\s|,]+/i],
  ]) draft.basics[key] = String(text).match(pattern)?.[0]?.replace(/[.)]+$/, "") || "";
  const header = groups.header || [];
  const name = header.find(line => /^[\p{L}][\p{L} .'-]{2,70}$/u.test(line) && !/\b(resume|résumé|curriculum vitae|cv)\b/i.test(line));
  if (name) draft.basics.full_name = name;
  const headline = header.find(line => /\b(student|developer|engineer|designer|analyst|researcher)\b/i.test(line) && line.length < 130);
  if (headline) draft.basics.headline = headline;
  if (groups.summary?.length) draft.basics.summary = groups.summary.join(" ").slice(0, 4000);
  if (groups.skills?.length) {
    const items = groups.skills.join(", ").split(/[,;|]/).map(s => s.trim()).filter(Boolean).slice(0, 50);
    if (items.length) draft.skills.push({ category: "Skills", items });
  }
  for (const line of (groups.achievements || []).slice(0, 50)) {
    draft.achievements.push({ ...newEntry.achievements(), text: line, source_quote: line });
  }
  // Keep each project heading and its following lines together.
  let project;
  for (const line of (groups.projects || []).slice(0, 200)) {
    if (!project || (!line.startsWith("• ") && line.length < 100 && !/[.!?]$/.test(line) && !/^https?:/i.test(line))) {
      if (draft.projects.length >= 50) break;
      project = { ...newEntry.projects(), title: line, source_quote: line };
      draft.projects.push(project);
    } else {
      project.description = [project.description, line.replace(/^• /, "")].filter(Boolean).join(" ").slice(0, 4000);
    }
  }
  let education;
  for (const line of (groups.education || []).slice(0, 200)) {
    const institution = /\b(university|college|institute|school)\b/i.test(line);
    const degree = line.match(/^(B\.?Tech\.?|M\.?Tech\.?|B\.?Sc\.?|M\.?Sc\.?|B\.?A\.?|M\.?A\.?|B\.?E\.?|M\.?E\.?|Ph\.?D\.?)(?:\s+in\s+(.+))?/i);
    const years = line.match(/\b(19\d{2}|20\d{2})\s*[-–—]\s*(19\d{2}|20\d{2}|present)\b/i);
    if (!education || (institution && education.institution) || (degree && education.degree)) {
      if (draft.education.length >= 50) break;
      education = newEntry.education(); draft.education.push(education);
    }
    if (institution) education.institution = line;
    else if (degree) { education.degree = degree[1]; education.field = degree[2] || ""; }
    if (years) { education.start_year = years[1]; education.end_year = years[2]; }
    education.source_quote = [education.source_quote, line].filter(Boolean).join(" ").slice(0, 4000);
  }
  let experience;
  for (const line of (groups.experience || []).slice(0, 200)) {
    if (!experience || !line.startsWith("• ")) {
      if (draft.experience.length >= 50) break;
      const [company, role = ""] = line.replace(/^• /, "").split(/\s+[|—–]\s+/);
      experience = { ...newEntry.experience(), company, role, source_quote: line };
      draft.experience.push(experience);
    } else if (experience.highlights.length < 50) experience.highlights.push(line.slice(2));
  }
  draft.extraction_notes = ["Offline extraction is approximate. Review all fields against the original résumé."];
  return validatePortfolio(draft);
}
