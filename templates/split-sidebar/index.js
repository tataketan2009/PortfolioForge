"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import PortfolioMotion from "../../components/PortfolioMotion";
import ImageMotion from "../../components/ImageMotion";
import { safeEmail, safeHttpUrl } from "../../lib/portfolio-draft.mjs";

const homePath = (basePath) => basePath || "/";
const pagePath = (basePath, path) => `${basePath}/${path}`;
const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "PF";
const hasContact = (data) => Boolean(safeEmail(data.basics?.email) || [data.basics?.linkedin, data.basics?.github, data.basics?.website].some(safeHttpUrl));
export const projectSlug = (project) => project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function Icon({ name }) {
  const paths = {
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    github: <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />,
    linkedin: <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  };
  return <svg className="tpl-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function getSocials(data) {
  return [
    safeEmail(data.basics?.email) ? ["mail", "Email", `mailto:${data.basics.email}`, data.basics.email, false] : null,
    safeHttpUrl(data.basics?.github) ? ["github", "GitHub", safeHttpUrl(data.basics.github), data.basics.github, true] : null,
    safeHttpUrl(data.basics?.linkedin) ? ["linkedin", "LinkedIn", safeHttpUrl(data.basics.linkedin), data.basics.linkedin, true] : null,
    safeHttpUrl(data.basics?.website) ? ["globe", "Website", safeHttpUrl(data.basics.website), data.basics.website, true] : null,
  ].filter(Boolean);
}

export function PortfolioShell({ data, basePath = "", active = "home", children, LinkComponent = Link, theme = "cobalt", presentation = {}, portrait = "" }) {
  const [spy, setSpy] = useState("ss-about");
  const navItems = useMemo(() => [
    ["01", "About", "ss-about", "about", pagePath(basePath, "about")],
    ...(!data.hidden_sections?.includes("experience") && data.experience?.length > 0 ? [["02", "Experience", "ss-experience", "about", pagePath(basePath, "about")]] : []),
    ...(!data.hidden_sections?.includes("projects") ? [["03", "Projects", "ss-projects", "projects", pagePath(basePath, "projects")]] : []),
    ...(hasContact(data) ? [["04", "Contact", "ss-contact", "contact", pagePath(basePath, "contact")]] : []),
  ], [basePath, data]);

  useEffect(() => {
    if (active !== "home" || typeof IntersectionObserver === "undefined") return;
    const ids = navItems.map(([, , id]) => id);
    const elements = ids.map(id => document.getElementById(id)).filter(Boolean);
    if (!elements.length) return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target?.id) setSpy(visible.target.id);
    }, { rootMargin: "-20% 0px -55% 0px", threshold: [0.1, 0.35, 0.65] });
    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [active, navItems]);

  function onNavClick(event, sectionId, isHome) {
    if (!isHome) return;
    const target = document.getElementById(sectionId);
    if (!target) return;
    event.preventDefault();
    setSpy(sectionId);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const socials = getSocials(data);
  const portraitMotion = { ...data.image_motion, trigger: "load" };

  return (
    <PortfolioMotion theme={theme} presentation={{ ...presentation, portfolioLayout: "split-sidebar" }}>
      <div className="ss-layout">
        <aside className="ss-sidebar">
          <div className="ss-profile">
            <div className="ss-portrait" data-photo-color={data.photo_color === "color" ? "color" : "bw"}>
              {portrait ? (
                <ImageMotion source={portrait} config={portraitMotion} label="Play portrait animation">
                  <img src={portrait} alt={data.basics?.full_name || "Portfolio portrait"} />
                </ImageMotion>
              ) : (
                <div className="ss-portrait-fallback" aria-hidden="true">{initials(data.basics?.full_name)}</div>
              )}
            </div>
            <div className="ss-identity">
              <h1><LinkComponent href={homePath(basePath)} className="ss-name-link">{data.basics?.full_name}</LinkComponent></h1>
              {data.basics?.headline && <p className="ss-role">{data.basics.headline}</p>}
            </div>
            {data.basics?.summary && <p className="ss-bio">{data.basics.summary}</p>}
          </div>

          <nav className="ss-nav" aria-label="Section navigation">
            {navItems.map(([index, label, sectionId, pageKey, href]) => {
              const isActive = active === "home" ? spy === sectionId : active === pageKey;
              return (
                <LinkComponent
                  key={sectionId}
                  href={active === "home" ? `#${sectionId}` : href}
                  data-active={isActive ? "true" : "false"}
                  onClick={event => onNavClick(event, sectionId, active === "home")}
                >
                  <span className="ss-nav-index">{index}</span>
                  <span>{label}</span>
                </LinkComponent>
              );
            })}
          </nav>

          {socials.length > 0 && (
            <div className="ss-social" aria-label="Social links">
              {socials.map(([icon, label, href, , external]) => (
                <a key={label} className="ss-social-link" href={href} aria-label={label} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
                  <Icon name={icon} />
                </a>
              ))}
            </div>
          )}
        </aside>
        <main className="ss-main">{children}</main>
      </div>
    </PortfolioMotion>
  );
}

function ProjectList({ data, basePath, LinkComponent }) {
  const [activeTech, setActiveTech] = useState("");
  const allTech = useMemo(() => {
    const counts = new Map();
    for (const project of data.projects || []) {
      for (const tech of project.tech_stack || []) counts.set(tech, (counts.get(tech) || 0) + 1);
    }
    return [...counts.keys()].slice(0, 10);
  }, [data.projects]);

  const projects = activeTech
    ? (data.projects || []).filter(p => (p.tech_stack || []).includes(activeTech))
    : (data.projects || []);

  if (!data.projects?.length) return <p className="tpl-empty">No projects have been added yet.</p>;

  return <>
    {allTech.length > 1 && (
      <div className="ss-filter" role="group" aria-label="Filter projects by technology">
        <button type="button" className="ss-pill" aria-pressed={!activeTech} onClick={() => setActiveTech("")}>All</button>
        {allTech.map(tech => (
          <button key={tech} type="button" className="ss-pill" aria-pressed={activeTech === tech} onClick={() => setActiveTech(prev => prev === tech ? "" : tech)}>
            {tech}
          </button>
        ))}
      </div>
    )}
    <div className="ss-projects">
      {projects.map((project, index) => {
        const motion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "stagger", ...(project.image_effect ? { effect: project.image_effect } : {}) };
        return (
          <article key={projectSlug(project)} className="ss-card" data-reveal="" style={{ "--reveal-delay": `${Math.min(index, 6) * 60}ms` }}>
            <div className="ss-thumb">
              <ImageMotion source={project.image} config={motion} index={index} label={`Play animation for ${project.title}`}>
                {project.image ? <img src={project.image} alt={`Project image for ${project.title}`} /> : <div className="ss-thumb-fallback" aria-hidden="true">{String(index + 1).padStart(2, "0")}</div>}
              </ImageMotion>
            </div>
            <div className="ss-card-body">
              {(project.category || project.year) && <p className="ss-card-meta">{[project.category, project.year].filter(Boolean).join(" / ")}</p>}
              <h3>{project.title}</h3>
              {project.description && <p className="ss-card-desc">{project.description}</p>}
              {project.tech_stack?.length > 0 && (
                <div className="ss-card-tech">
                  {project.tech_stack.map(tech => (
                    <button key={tech} type="button" className="ss-pill ss-pill-small" aria-pressed={activeTech === tech} onClick={() => setActiveTech(prev => prev === tech ? "" : tech)}>
                      {tech}
                    </button>
                  ))}
                </div>
              )}
              <LinkComponent href={pagePath(basePath, `projects/${projectSlug(project)}`)} className="ss-view">View Project ↗</LinkComponent>
            </div>
          </article>
        );
      })}
    </div>
  </>;
}

export function Home({ data, basePath = "", LinkComponent = Link }) {
  const socials = getSocials(data);
  return <>
    <section id="ss-about" className="ss-section" data-reveal="">
      <div className="ss-section-head">
        <p className="ss-eyebrow">01 / Profile</p>
        <h2>{data.section_titles?.profile || "About"}<span className="tpl-dot">.</span></h2>
      </div>
      <div className="ss-about-grid">
        <p className="ss-lede">{data.basics?.summary || data.basics?.headline}</p>
        <dl className="ss-facts">
          {data.basics?.location && <div><dt>Location</dt><dd>{data.basics.location}</dd></div>}
          {data.projects?.length > 0 && <div><dt>Selected Work</dt><dd>{data.projects.length} projects</dd></div>}
          {data.skills?.length > 0 && <div><dt>Core Focus</dt><dd>{data.skills[0].items.slice(0, 4).join(" / ")}</dd></div>}
        </dl>
      </div>
    </section>

    {!data.hidden_sections?.includes("experience") && data.experience?.length > 0 && (
      <section id="ss-experience" className="ss-section" data-reveal="">
        <div className="ss-section-head">
          <p className="ss-eyebrow">02 / Selected Work History</p>
          <h2>{data.section_titles?.experience || "Experience"}<span className="tpl-dot">.</span></h2>
        </div>
        <div className="ss-experience">
          {data.experience.map((entry, index) => (
            <div key={`${entry.role}-${index}`} className="ss-exp-row" data-reveal="" style={{ "--reveal-delay": `${Math.min(index, 6) * 60}ms` }}>
              <p className="ss-exp-date">{[entry.start_date, entry.end_date].filter(Boolean).join(" – ") || "—"}</p>
              <div className="ss-exp-main">
                <h3>{entry.role}</h3>
                {entry.company && <p className="ss-exp-company">{entry.company}</p>}
                {entry.highlights?.length > 0 && <ul className="ss-highlights">{entry.highlights.map((item, i) => <li key={i}>{item}</li>)}</ul>}
              </div>
            </div>
          ))}
        </div>
      </section>
    )}

    {!data.hidden_sections?.includes("projects") && (
      <section id="ss-projects" className="ss-section" data-reveal="">
        <div className="ss-section-head">
          <p className="ss-eyebrow">03 / Recent Builds</p>
          <h2>{data.section_titles?.projects || "Projects"}<span className="tpl-dot">.</span></h2>
        </div>
        <ProjectList data={data} basePath={basePath} LinkComponent={LinkComponent} />
      </section>
    )}

    {hasContact(data) && (
      <section id="ss-contact" className="ss-section" data-reveal="">
        <div className="ss-section-head">
          <p className="ss-eyebrow">04 / Get in Touch</p>
          <h2>Contact<span className="tpl-dot">.</span></h2>
        </div>
        <div className="ss-contact">
          {socials.map(([icon, label, href, value, external]) => (
            <a key={label} className="ss-contact-link" href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
              <span className="ss-contact-icon"><Icon name={icon} /></span>
              <span><small>{label}</small><strong>{value}</strong></span>
            </a>
          ))}
        </div>
      </section>
    )}
  </>;
}

export function About({ data }) {
  return <section className="ss-section ss-inner">
    <div className="ss-section-head"><p className="ss-eyebrow">01 / Background</p><h2>{data.section_titles?.profile || "About"}<span className="tpl-dot">.</span></h2></div>
    <p className="ss-lede">{data.basics?.summary}</p>
    <div className="ss-detail">
      {data.education?.length > 0 && <div><h3>{data.section_titles?.education || "Education"}</h3>{data.education.map(entry => <div key={entry.institution} className="ss-detail-row"><div><strong>{entry.institution}</strong><p>{entry.degree} {entry.field ? `in ${entry.field}` : ""}</p></div><span>{[entry.start_year, entry.end_year].filter(Boolean).join(" – ")}</span></div>)}</div>}
      {data.skills?.length > 0 && <div><h3>{data.section_titles?.skills || "Skills"}</h3>{data.skills.map(group => <div key={group.category} className="ss-detail-row"><div><strong>{group.category}</strong><p>{group.items.join(" / ")}</p></div></div>)}</div>}
      {data.experience?.length > 0 && <div><h3>{data.section_titles?.experience || "Experience"}</h3>{data.experience.map((entry, idx) => <div key={idx} className="ss-detail-row"><div><strong>{entry.role}</strong><p>{entry.company}</p></div><span>{[entry.start_date, entry.end_date].filter(Boolean).join(" – ")}</span></div>)}</div>}
      {data.achievements?.length > 0 && <div><h3>{data.section_titles?.achievements || "Achievements"}</h3><ul className="ss-highlights">{data.achievements.map((entry, idx) => <li key={idx}>{entry.text}</li>)}</ul></div>}
    </div>
  </section>;
}

export function Projects({ data, basePath = "", LinkComponent = Link }) {
  return <section className="ss-section ss-inner">
    <div className="ss-section-head"><p className="ss-eyebrow">03 / Recent Builds</p><h2>{data.section_titles?.projects || "Projects"}<span className="tpl-dot">.</span></h2></div>
    <ProjectList data={data} basePath={basePath} LinkComponent={LinkComponent} />
  </section>;
}

export function ProjectDetail({ project, data, basePath = "", LinkComponent = Link }) {
  const github = safeHttpUrl(project.links?.github);
  const live = safeHttpUrl(project.links?.live);
  return <article className="ss-section ss-inner">
    <LinkComponent href={pagePath(basePath, "projects")} className="ss-back">← All projects</LinkComponent>
    <div className="ss-section-head">
      <p className="ss-eyebrow">{[project.category, project.year].filter(Boolean).join(" / ")}</p>
      <h2>{project.title}<span className="tpl-dot">.</span></h2>
    </div>
    <p className="ss-lede">{project.description}</p>
    {project.image && <div className="ss-detail-image"><ImageMotion source={project.image} config={{ ...data?.image_motion, ...(project.image_effect ? { effect: project.image_effect } : {}) }} label={`Play animation for ${project.title}`}><img src={project.image} alt={`Project image for ${project.title}`} /></ImageMotion></div>}
    <div className="ss-detail">
      {project.tech_stack?.length > 0 && <div><h3>Tools</h3><div className="ss-card-tech">{project.tech_stack.map(t => <span key={t} className="ss-pill ss-pill-static ss-pill-small">{t}</span>)}</div></div>}
      {project.highlights?.length > 0 && <div><h3>Highlights</h3><ul className="ss-highlights">{project.highlights.map(item => <li key={item}>{item}</li>)}</ul></div>}
      {(github || live) && <div className="ss-contact">{live && <a className="ss-contact-link" href={live} target="_blank" rel="noopener noreferrer"><span className="ss-contact-icon"><Icon name="globe" /></span><span><small>Live</small><strong>Open project ↗</strong></span></a>}{github && <a className="ss-contact-link" href={github} target="_blank" rel="noopener noreferrer"><span className="ss-contact-icon"><Icon name="github" /></span><span><small>Code</small><strong>GitHub ↗</strong></span></a>}</div>}
    </div>
  </article>;
}

export function Contact({ data }) {
  const socials = getSocials(data);
  return <section className="ss-section ss-inner">
    <div className="ss-section-head"><p className="ss-eyebrow">04 / Contact</p><h2>Get in touch<span className="tpl-dot">.</span></h2></div>
    <p className="ss-lede">Reach out to {data.basics?.full_name}.</p>
    {socials.length > 0 ? <div className="ss-contact">{socials.map(([icon, label, href, value, external]) => <a key={label} className="ss-contact-link" href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}><span className="ss-contact-icon"><Icon name={icon} /></span><span><small>{label}</small><strong>{value}</strong></span></a>)}</div> : <p className="tpl-contact-empty">Contact details are not available.</p>}
  </section>;
}
