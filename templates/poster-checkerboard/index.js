"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import PortfolioMotion from "../../components/PortfolioMotion";
import ImageMotion from "../../components/ImageMotion";
import { safeEmail, safeHttpUrl } from "../../lib/portfolio-draft.mjs";

const homePath = (basePath) => basePath || "/";
const pagePath = (basePath, path) => `${basePath}/${path}`;
const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "PF";
const hasContact = (data) => Boolean(safeEmail(data.basics?.email) || [data.basics?.linkedin, data.basics?.github, data.basics?.website].some(safeHttpUrl));
export const projectSlug = (project) => project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function PortfolioShell({ data, basePath = "", active = "home", children, LinkComponent = Link, theme = "poster", presentation = {} }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event) => { if (event.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const navLinks = [
    ["01", "Work", active === "home" ? "#pc-work" : pagePath(basePath, "projects"), "pc-work"],
    ["02", "About", active === "home" ? "#pc-about" : pagePath(basePath, "about"), "pc-about"],
    ...(hasContact(data) ? [["03", "Contact", active === "home" ? "#pc-contact" : pagePath(basePath, "contact"), "pc-contact"]] : []),
  ];

  function handleNav(event, sectionId) {
    setMenuOpen(false);
    if (active !== "home") return;
    const target = document.getElementById(sectionId);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <PortfolioMotion theme={theme} presentation={{ ...presentation, portfolioLayout: "poster-checkerboard" }}>
      <div className="pc-shell">
        <header className="pc-topbar">
          <button type="button" className="pc-mark" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            {data.basics?.full_name}<span className="tpl-dot">.</span>
          </button>
          <nav className="pc-topnav" aria-label="Main navigation">
            {navLinks.map(([, label, href, id]) => <LinkComponent key={label} href={href} onClick={e => handleNav(e, id)}>{label}</LinkComponent>)}
          </nav>
          <button type="button" className="pc-menu-btn" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>MENU</button>
        </header>

        {menuOpen && (
          <div className="pc-overlay" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <div className="pc-overlay-top">
              <span className="pc-overlay-name">{data.basics?.full_name}</span>
              <button type="button" className="pc-overlay-close" onClick={() => setMenuOpen(false)}>Close ✕</button>
            </div>
            <nav className="pc-overlay-nav">
              <LinkComponent href={homePath(basePath)} onClick={() => setMenuOpen(false)}><small>00</small>Home</LinkComponent>
              {navLinks.map(([idx, label, href, id]) => <LinkComponent key={label} href={href} onClick={e => handleNav(e, id)}><small>{idx}</small>{label}</LinkComponent>)}
            </nav>
            <div className="pc-overlay-foot">
              {safeEmail(data.basics?.email) && <a href={`mailto:${data.basics.email}`}>{data.basics.email}</a>}
              {safeHttpUrl(data.basics?.github) && <a href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
              {safeHttpUrl(data.basics?.linkedin) && <a href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
            </div>
          </div>
        )}

        <main>{children}</main>
      </div>
    </PortfolioMotion>
  );
}

function CheckerboardRows({ data, basePath, LinkComponent }) {
  if (!data.projects?.length) return <p className="tpl-empty">No projects have been added yet.</p>;
  return <div className="pc-rows">
    {data.projects.map((project, index) => {
      const odd = index % 2 === 0;
      const motion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "scroll", ...(project.image_effect ? { effect: project.image_effect } : {}) };
      return (
        <article key={projectSlug(project)} className="pc-row" data-side={odd ? "left" : "right"}>
          <div className={`pc-cell ${odd ? "pc-order-first" : "pc-order-second"}`} data-reveal="" style={{ "--reveal-delay": "0ms" }}>
            <div className="pc-project-media">
              <ImageMotion source={project.image} config={motion} index={index} label={`Play animation for ${project.title}`}>
                {project.image ? <img src={project.image} alt={`Project image for ${project.title}`} /> : (
                  <div className="pc-media-fallback" aria-hidden="true">
                    <small>{project.category || "PROJECT"}</small>
                    <strong>{String(index + 1).padStart(2, "0")}</strong>
                  </div>
                )}
              </ImageMotion>
            </div>
          </div>
          <div className={`pc-cell pc-text-cell ${odd ? "pc-order-second" : "pc-order-first"}`} data-reveal="" style={{ "--reveal-delay": "80ms" }}>
            <span className="pc-row-number">{String(index + 1).padStart(2, "0")}</span>
            {(project.category || project.year) && <p className="pc-row-meta">{[project.category, project.year].filter(Boolean).join(" / ")}</p>}
            <h3><span className={index === 0 ? "pc-title-mark" : undefined}>{project.title}</span></h3>
            {project.description && <p className="pc-row-desc">{project.description}</p>}
            {project.tech_stack?.length > 0 && <p className="pc-row-tech">{project.tech_stack.join(" · ")}</p>}
            <LinkComponent href={pagePath(basePath, `projects/${projectSlug(project)}`)} className="pc-case-link">Explore Case Study ↗</LinkComponent>
          </div>
        </article>
      );
    })}
  </div>;
}

export function Home({ data, basePath = "", LinkComponent = Link, portrait = "" }) {
  const [scrollRatio, setScrollRatio] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onScroll = () => setScrollRatio(Math.max(0, Math.min(1, window.scrollY / 700)));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const portraitMotion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "load" };

  return <>
    <section className="pc-hero" style={{ "--pc-scrub": scrollRatio, "--pc-parallax": `${scrollRatio * -26}px` }}>
      <p className="pc-kicker"><span className="pc-kicker-dot" aria-hidden="true" />{data.basics?.headline || "Portfolio"}{data.basics?.location ? ` · ${data.basics.location}` : ""}</p>
      <div className="pc-hero-stage">
        <h1 className="pc-display">
          <span className="pc-display-line pc-line-left">PORTFOLIO</span>
          <span className="pc-display-line pc-line-name">{data.basics?.full_name}</span>
        </h1>
        <div className="pc-hero-card">
          <div className="pc-portrait" data-photo-color={data.photo_color === "color" ? "color" : "bw"}>
            {portrait ? (
              <ImageMotion source={portrait} config={portraitMotion} label="Play portrait animation">
                <img src={portrait} alt={data.basics?.full_name || "Portfolio portrait"} />
              </ImageMotion>
            ) : (
              <div className="pc-portrait-fallback" aria-hidden="true">{initials(data.basics?.full_name)}</div>
            )}
          </div>
          <div className="pc-hero-card-body">
            {data.basics?.summary && <p className="pc-bio">{data.basics.summary}</p>}
            <div className="pc-hero-cta">
              {!data.hidden_sections?.includes("projects") && <a href="#pc-work" className="pc-cta pc-cta-solid" onClick={e => { e.preventDefault(); document.getElementById("pc-work")?.scrollIntoView({ behavior: "smooth" }); }}>VIEW WORK ↓</a>}
              {hasContact(data) && <a href="#pc-contact" className="pc-cta pc-cta-ghost" onClick={e => { e.preventDefault(); document.getElementById("pc-contact")?.scrollIntoView({ behavior: "smooth" }); }}>GET IN TOUCH ↗</a>}
            </div>
          </div>
        </div>
      </div>
    </section>

    {!data.hidden_sections?.includes("projects") && (
      <section id="pc-work" className="pc-work">
        <div className="pc-work-head">
          <p className="pc-kicker">01 / Selected Work</p>
          <h2>{data.section_titles?.projects || "Projects"}</h2>
          <span className="pc-work-count">{String(data.projects?.length || 0).padStart(2, "0")}</span>
        </div>
        <CheckerboardRows data={data} basePath={basePath} LinkComponent={LinkComponent} />
      </section>
    )}

    <section id="pc-about" className="pc-about">
      <div className="pc-about-head">
        <p className="pc-kicker">02 / Background</p>
        <h2>{data.section_titles?.profile || "About"}<span className="tpl-dot">.</span></h2>
      </div>
      <div className="pc-about-body">
        {data.basics?.summary && <p className="pc-about-lede">{data.basics.summary}</p>}
        {data.experience?.length > 0 && (
          <div className="pc-about-list">
            <h3>{data.section_titles?.experience || "Experience"}</h3>
            {data.experience.map((e, i) => <div key={i} className="pc-about-row"><span>{[e.start_date, e.end_date].filter(Boolean).join(" – ")}</span><p><strong>{e.role}</strong>{e.company ? ` — ${e.company}` : ""}</p></div>)}
          </div>
        )}
        {data.skills?.length > 0 && (
          <div className="pc-about-list">
            <h3>{data.section_titles?.skills || "Skills"}</h3>
            {data.skills.map(g => <div key={g.category} className="pc-about-row"><span>{g.category}</span><p>{g.items.join(" / ")}</p></div>)}
          </div>
        )}
      </div>
      {hasContact(data) && (
        <div id="pc-contact" className="pc-contact">
          <div><p className="pc-kicker">03 / Contact</p><h2>Get in touch<span className="tpl-dot">.</span></h2></div>
          <div className="pc-contact-links">
            {safeEmail(data.basics?.email) && <a className="pc-contact-link" href={`mailto:${data.basics.email}`}>{data.basics.email} ↗</a>}
            {safeHttpUrl(data.basics?.github) && <a className="pc-contact-link" href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
            {safeHttpUrl(data.basics?.linkedin) && <a className="pc-contact-link" href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
            {safeHttpUrl(data.basics?.website) && <a className="pc-contact-link" href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer">Website ↗</a>}
          </div>
        </div>
      )}
    </section>
  </>;
}

export function About({ data }) {
  return <section className="pc-about pc-inner">
    <div className="pc-about-head"><p className="pc-kicker">About</p><h1>{data.section_titles?.profile || "About"}<span className="tpl-dot">.</span></h1></div>
    <div className="pc-about-body">
      <p className="pc-about-lede">{data.basics?.summary}</p>
      {data.education?.length > 0 && <div className="pc-about-list"><h3>Education</h3>{data.education.map(e => <div key={e.institution} className="pc-about-row"><span>{[e.start_year, e.end_year].filter(Boolean).join(" – ")}</span><p><strong>{e.institution}</strong> — {e.degree} {e.field ? `in ${e.field}` : ""}</p></div>)}</div>}
      {data.skills?.length > 0 && <div className="pc-about-list"><h3>Skills</h3>{data.skills.map(g => <div key={g.category} className="pc-about-row"><span>{g.category}</span><p>{g.items.join(" / ")}</p></div>)}</div>}
    </div>
  </section>;
}

export function Projects({ data, basePath = "", LinkComponent = Link }) {
  return <section className="pc-work">
    <div className="pc-work-head"><p className="pc-kicker">Selected Work</p><h2>{data.section_titles?.projects || "Projects"}</h2><span className="pc-work-count">{String(data.projects?.length || 0).padStart(2, "0")}</span></div>
    <CheckerboardRows data={data} basePath={basePath} LinkComponent={LinkComponent} />
  </section>;
}

export function ProjectDetail({ project, data, basePath = "", LinkComponent = Link }) {
  const github = safeHttpUrl(project.links?.github);
  const live = safeHttpUrl(project.links?.live);
  return <article className="pc-work pc-detail">
    <LinkComponent href={pagePath(basePath, "projects")} className="pc-case-link">← All work</LinkComponent>
    <p className="pc-kicker">{[project.category, project.year].filter(Boolean).join(" / ")}</p>
    <div className="pc-work-head"><h2>{project.title}</h2></div>
    <p className="pc-about-lede">{project.description}</p>
    {project.image && <div className="pc-detail-media"><ImageMotion source={project.image} config={{ ...data?.image_motion, ...(project.image_effect ? { effect: project.image_effect } : {}) }} label={`Play animation for ${project.title}`}><img src={project.image} alt={`Project image for ${project.title}`} /></ImageMotion></div>}
    {project.highlights?.length > 0 && <ul className="pc-detail-list">{project.highlights.map(item => <li key={item}>{item}</li>)}</ul>}
    <div className="pc-detail-links">
      {live && <a className="pc-case-link" href={live} target="_blank" rel="noopener noreferrer">Live project ↗</a>}
      {github && <a className="pc-case-link" href={github} target="_blank" rel="noopener noreferrer">Source code ↗</a>}
    </div>
  </article>;
}

export function Contact({ data }) {
  return <section className="pc-about pc-inner">
    <div className="pc-contact">
      <div><p className="pc-kicker">Contact</p><h1>Get in touch<span className="tpl-dot">.</span></h1></div>
      <div className="pc-contact-links">
        {safeEmail(data.basics?.email) && <a className="pc-contact-link" href={`mailto:${data.basics.email}`}>{data.basics.email} ↗</a>}
        {safeHttpUrl(data.basics?.github) && <a className="pc-contact-link" href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
        {safeHttpUrl(data.basics?.linkedin) && <a className="pc-contact-link" href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
        {safeHttpUrl(data.basics?.website) && <a className="pc-contact-link" href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer">Website ↗</a>}
      </div>
    </div>
  </section>;
}
