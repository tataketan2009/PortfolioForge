"use client";
import { useEffect } from "react";
import ImageMotion from "../components/ImageMotion";
import { safeEmail, safeHttpUrl } from "../lib/portfolio-draft.mjs";

// Keeps a sticky, viewport-height column fitted to the visible area when the
// portfolio starts below the top of the window (for example in studio preview).
export function useStickyFit(ref, layoutRef, breakpoint = 900) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let frame = 0;
    const fit = () => {
      frame = 0;
      if (window.matchMedia(`(max-width: ${breakpoint}px)`).matches) { element.style.height = ""; return; }
      const top = layoutRef?.current ? Math.max(0, layoutRef.current.getBoundingClientRect().top) : 0;
      element.style.height = `${Math.max(300, Math.round(window.innerHeight - top))}px`;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(fit); };
    fit();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => { window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); cancelAnimationFrame(frame); };
  }, [ref, layoutRef, breakpoint]);
}

export function projectSlug(project) {
  return project?.slug || (project?.title || "project").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "project";
}

export function projectHref(basePath, project, slug) {
  return `${basePath || ""}/projects/${slug || projectSlug(project)}`;
}

export function initials(name = "") {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "PF";
  return (parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function hasContact(data) {
  return Boolean(safeEmail(data?.basics?.email) || [data?.basics?.linkedin, data?.basics?.github, data?.basics?.website].some(safeHttpUrl));
}

export function contactLinks(data) {
  const basics = data?.basics || {};
  const links = [];
  const email = safeEmail(basics.email);
  if (email) links.push({ kind: "email", label: "Email", href: `mailto:${email}`, text: email });
  const add = (kind, label, value) => { const url = safeHttpUrl(value); if (url) links.push({ kind, label, href: url, text: label }); };
  add("linkedin", "LinkedIn", basics.linkedin);
  add("github", "GitHub", basics.github);
  add("website", "Website", basics.website);
  return links;
}

export function contactActions(data, contactId = "contact") {
  const links = contactLinks(data);
  const email = safeEmail(data?.basics?.email);
  return { links, email, mailto: email ? `mailto:${email}` : `#${contactId}` };
}

export function scrollToId(id) {
  if (typeof document === "undefined") return;
  const target = document.getElementById(id);
  if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function projectMeta(project) {
  return [project?.category, project?.year].filter(Boolean).join(" / ");
}

export function allTech(projects = []) {
  const seen = new Set();
  for (const project of projects) for (const tech of project?.tech_stack || []) if (tech && !seen.has(tech)) seen.add(tech);
  return [...seen];
}

export function ProjectGlyph({ variant = 0 }) {
  const hue = variant % 4;
  return <svg className="tpl-glyph" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="400" height="300" fill="var(--tpl-art-bg, color-mix(in srgb, var(--accent) 22%, var(--paper)))" />
    {hue === 0 && <>
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${30 + i * 12} ${250 - i * 34} L 370 ${250 - i * 34}`} stroke="var(--tpl-art-ink, var(--accent))" strokeOpacity=".28" fill="none" />)}
      <circle cx="290" cy="92" r="64" fill="none" stroke="var(--tpl-art-ink, var(--accent))" strokeWidth="2" />
      <circle cx="290" cy="92" r="34" fill="var(--accent)" />
    </>}
    {hue === 1 && <>
      {Array.from({ length: 7 }, (_, i) => <line key={i} x1={34 + i * 54} y1="30" x2={34 + i * 54} y2="270" stroke="var(--tpl-art-ink, var(--accent))" strokeOpacity=".3" />)}
      <rect x="150" y="72" width="190" height="120" rx="6" fill="none" stroke="var(--accent)" strokeWidth="2.5" />
      <rect x="176" y="98" width="138" height="68" rx="4" fill="var(--accent)" opacity=".82" />
    </>}
    {hue === 2 && <>
      <path d="M 0 220 Q 100 120 200 200 T 400 160 L 400 300 L 0 300 Z" fill="var(--accent)" opacity=".82" />
      <path d="M 0 190 Q 110 90 210 170 T 400 120" fill="none" stroke="var(--tpl-art-ink, var(--ink))" strokeWidth="2" strokeOpacity=".5" />
      <circle cx="98" cy="88" r="26" fill="none" stroke="var(--accent)" strokeWidth="2.5" />
    </>}
    {hue === 3 && <>
      <rect x="52" y="52" width="136" height="196" rx="4" fill="none" stroke="var(--accent)" strokeWidth="2.5" />
      <rect x="212" y="112" width="136" height="136" rx="68" fill="var(--accent)" opacity=".85" />
      <path d="M 84 86 H 156 M 84 108 H 138 M 84 130 H 150" stroke="var(--tpl-art-ink, var(--ink))" strokeOpacity=".45" strokeWidth="6" />
    </>}
  </svg>;
}

export function ProjectMedia({ project, index = 0, config, className = "", label, variant }) {
  const media = <div className={`tpl-project-media ${className}`} data-has-image={project?.image ? "true" : "false"}>
    <ImageMotion source={project?.image || ""} config={config} index={index} label={label || `Play animation for ${project?.title || "project"}`}>
      {project?.image
        ? <img className="tpl-project-img" src={project.image} alt={`Project image for ${project?.title || "project"}`} loading="lazy" />
        : <ProjectGlyph variant={variant ?? index} />}
    </ImageMotion>
  </div>;
  return media;
}

export function ProjectEmpty({ children = "No projects have been added yet." }) {
  return <p className="tpl-empty">{children}</p>;
}

export function Icon({ name, size = 18 }) {
  const paths = {
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 7 12 13l8.5-6" /></>,
    linkedin: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10v7M8 7v.01M12 17v-4a2.5 2.5 0 0 1 5 0v4" /></>,
    github: <path d="M9 19c-4 1.5-4-2.5-6-3m12 6v-3.5c0-1 .1-1.4-.5-2 2.3-.3 4.5-1.1 4.5-5a4 4 0 0 0-1.1-2.8 3.7 3.7 0 0 0-.1-2.8s-.9-.3-3 1.1a10.4 10.4 0 0 0-5.6 0C7.1 3.6 6.2 3.9 6.2 3.9a3.7 3.7 0 0 0-.1 2.8A4 4 0 0 0 5 9.5c0 3.9 2.2 4.7 4.5 5-.6.6-.6 1.2-.5 2V22" />,
    website: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.5 3 14 0 18M12 3c-3 3.5-3 14 0 18" /></>,
    arrow: <path d="M7 17 17 7M8 7h9v9" />,
    down: <path d="M12 5v14M6 13l6 6 6-6" />,
    menu: <path d="M4 8h16M4 16h16" />,
    close: <path d="M6 6l12 12M18 6 6 18" />,
  };
  return <svg className="tpl-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.website}</svg>;
}

export function ContactFallback({ data, contactId = "contact", children }) {
  const { links } = contactActions(data, contactId);
  if (links.length) return children;
  return <p className="tpl-contact-empty">Contact details are not available yet. Add an email or profile link in the editor.</p>;
}
