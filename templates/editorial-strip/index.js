"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import PortfolioMotion from "../../components/PortfolioMotion";
import ImageMotion from "../../components/ImageMotion";
import { safeEmail, safeHttpUrl } from "../../lib/portfolio-draft.mjs";

const homePath = (basePath) => basePath || "/";
const pagePath = (basePath, path) => `${basePath}/${path}`;
const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "PF";
const hasContact = (data) => Boolean(safeEmail(data.basics?.email) || [data.basics?.linkedin, data.basics?.github, data.basics?.website].some(safeHttpUrl));
export const projectSlug = (project) => project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function PortfolioShell({ data, basePath = "", active = "home", children, LinkComponent = Link, theme = "cobalt", presentation = {} }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event) => { if (event.key === "Escape") setDrawerOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  function jumpTo(event, id) {
    setDrawerOpen(false);
    if (active !== "home") return;
    const el = document.getElementById(id);
    if (!el) return;
    event.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <PortfolioMotion theme={theme} presentation={{ ...presentation, portfolioLayout: "editorial-strip" }}>
      <div className="es-shell" data-force-motion="true" key={replayKey}>
        <aside className="es-rail" aria-label="Index rail">
          <button type="button" className="es-burger" aria-label="Open menu" aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <button type="button" className="es-index-label" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            INDEX {new Date().getFullYear()}
          </button>
          <div className="es-rail-foot">
            <a className="es-rail-icon" href="#es-about" aria-label="About" onClick={e => jumpTo(e, "es-about")}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 20c1.5-4 14.5-4 16 0" /></svg>
            </a>
          </div>
        </aside>

        <div className="es-drawer-backdrop" data-open={drawerOpen ? "true" : "false"} onClick={() => setDrawerOpen(false)}>
          <div className="es-drawer" role="dialog" aria-modal="true" aria-label="Index menu" onClick={e => e.stopPropagation()}>
            <div className="es-drawer-head">
              <span>INDEX</span>
              <button type="button" className="es-drawer-close" onClick={() => setDrawerOpen(false)}>Close ✕</button>
            </div>
            <nav className="es-drawer-nav">
              <LinkComponent href={homePath(basePath)} onClick={() => setDrawerOpen(false)}><small>00</small>Home</LinkComponent>
              {!data.hidden_sections?.includes("projects") && <LinkComponent href={active === "home" ? "#es-strip" : pagePath(basePath, "projects")} onClick={e => jumpTo(e, "es-strip")}><small>01</small>Work</LinkComponent>}
              <LinkComponent href={active === "home" ? "#es-about" : pagePath(basePath, "about")} onClick={e => jumpTo(e, "es-about")}><small>02</small>About</LinkComponent>
              {hasContact(data) && <LinkComponent href={active === "home" ? "#es-contact" : pagePath(basePath, "contact")} onClick={e => jumpTo(e, "es-contact")}><small>03</small>Contact</LinkComponent>}
            </nav>
            <div className="es-drawer-foot">
              <p>{data.basics?.full_name}</p>
              {safeEmail(data.basics?.email) && <a href={`mailto:${data.basics.email}`}>{data.basics.email}</a>}
              {safeHttpUrl(data.basics?.github) && <a href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
              {safeHttpUrl(data.basics?.linkedin) && <a href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
            </div>
          </div>
        </div>

        <div className="es-main">
          <header className="es-topbar">
            <LinkComponent href={homePath(basePath)} className="es-brand">{data.basics?.full_name}</LinkComponent>
            <nav className="es-topnav" aria-label="Main navigation">
              {!data.hidden_sections?.includes("projects") && <LinkComponent href={active === "home" ? "#es-strip" : pagePath(basePath, "projects")} onClick={e => jumpTo(e, "es-strip")}>Work</LinkComponent>}
              <LinkComponent href={active === "home" ? "#es-about" : pagePath(basePath, "about")} onClick={e => jumpTo(e, "es-about")}>About</LinkComponent>
              {hasContact(data) && <LinkComponent href={active === "home" ? "#es-contact" : pagePath(basePath, "contact")} onClick={e => jumpTo(e, "es-contact")}>Contact</LinkComponent>}
            </nav>
            <div className="es-top-actions">
              <button type="button" className="es-replay-btn" title="Replay editorial reveal" onClick={() => setReplayKey(k => k + 1)}>↻</button>
              {hasContact(data) && <LinkComponent href={active === "home" ? "#es-contact" : pagePath(basePath, "contact")} className="es-pill" onClick={e => jumpTo(e, "es-contact")}>Available ↗</LinkComponent>}
            </div>
          </header>
          <main>{children}</main>
        </div>
      </div>
    </PortfolioMotion>
  );
}

function ProjectStrip({ data, basePath, LinkComponent }) {
  const stripRef = useRef(null);
  const count = data.projects?.length || 0;
  function scrollBy(dir) {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(260, el.clientWidth * 0.72), behavior: "smooth" });
  }
  if (!count) return <p className="tpl-empty" style={{ padding: "0 clamp(18px, 3.4vw, 48px)" }}>No projects have been added yet.</p>;
  return (
    <section id="es-strip" className="es-strip-section">
      <div className="es-strip-head" data-reveal="">
        <p className="es-kicker">01 / Selected Index</p>
        <h2>{data.section_titles?.projects || "Projects"}<span className="tpl-dot">.</span></h2>
        <div className="es-strip-controls">
          <span className="es-strip-count">{String(count).padStart(2, "0")} items</span>
          {count > 3 && (
            <div className="es-arrows">
              <button type="button" aria-label="Scroll projects left" onClick={() => scrollBy(-1)}>←</button>
              <button type="button" aria-label="Scroll projects right" onClick={() => scrollBy(1)}>→</button>
            </div>
          )}
        </div>
      </div>
      <div className="es-strip" ref={stripRef} tabIndex={0} aria-label="Projects strip">
        {data.projects.map((project, index) => {
          const motion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "stagger", ...(project.image_effect ? { effect: project.image_effect } : {}) };
          return (
            <LinkComponent
              key={projectSlug(project)}
              href={pagePath(basePath, `projects/${projectSlug(project)}`)}
              className="es-project"
              data-reveal=""
              style={{ "--reveal-delay": `${Math.min(index, 6) * 90}ms`, "--es-i": index }}
            >
              <div className="es-project-number"><small>{String(index + 1).padStart(2, "0")}</small><i className="es-project-line" /></div>
              <div className="es-project-media">
                <ImageMotion source={project.image} config={motion} index={index} label={`Play animation for ${project.title}`}>
                  {project.image ? <img src={project.image} alt={`Project image for ${project.title}`} /> : <div className="es-project-fallback" aria-hidden="true">{String(index + 1).padStart(2, "0")}</div>}
                </ImageMotion>
              </div>
              <div className="es-project-body">
                {(project.category || project.year) && <p className="es-project-meta">{[project.category, project.year].filter(Boolean).join(" / ")}</p>}
                <h3>{project.title}</h3>
                {project.description && <p className="es-project-desc">{project.description}</p>}
                {project.tech_stack?.length > 0 && <p className="es-project-tech">{project.tech_stack.slice(0, 4).join(" / ")}</p>}
                <span className="es-project-link">Case study ↗</span>
              </div>
            </LinkComponent>
          );
        })}
      </div>
    </section>
  );
}

export function Home({ data, basePath = "", LinkComponent = Link, portrait = "" }) {
  const [parallax, setParallax] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const offset = Math.max(-28, Math.min(28, window.scrollY * 0.06));
      setParallax(offset);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const words = (data.basics?.headline || data.basics?.full_name || "Portfolio").split(/\s+/).filter(Boolean);
  const lines = [words.slice(0, 2).join(" "), words.slice(2, 4).join(" "), data.basics?.full_name].filter(Boolean).slice(0, 3);
  const portraitMotion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "parallax" };

  return <>
    <section className="es-hero">
      <div className="es-hero-copy">
        <p className="es-kicker"><span className="es-kicker-dot" aria-hidden="true" />{data.basics?.location || "Portfolio"}</p>
        <h1 className="es-headline">
          {lines.map((line, i) => (
            <span key={i} className={`es-line es-line-${i}`}>
              <span className="es-line-inner" style={{ "--line-delay": `${i * 140}ms` }}>{line}</span>
            </span>
          ))}
        </h1>
        {data.basics?.summary && <p className="es-bio">{data.basics.summary}</p>}
        <button type="button" className="es-read" onClick={() => document.getElementById("es-about")?.scrollIntoView({ behavior: "smooth" })}>
          Read manifesto →
        </button>
      </div>
      <div className="es-hero-media" style={{ "--es-parallax": `${parallax}px` }}>
        <div className={portrait ? "es-hero-image" : "es-hero-fallback"} data-photo-color={data.photo_color === "color" ? "color" : "bw"}>
          {portrait ? (
            <ImageMotion source={portrait} config={portraitMotion} label="Play portrait animation">
              <img src={portrait} alt={data.basics?.full_name || "Portfolio portrait"} />
            </ImageMotion>
          ) : initials(data.basics?.full_name)}
        </div>
      </div>
    </section>

    {!data.hidden_sections?.includes("projects") && <ProjectStrip data={data} basePath={basePath} LinkComponent={LinkComponent} />}

    <section id="es-about" className="es-about" data-reveal="">
      <div className="es-about-head">
        <p className="es-kicker">02 / Background</p>
        <h2>{data.section_titles?.profile || "About"}<span className="tpl-dot">.</span></h2>
        <p className="es-about-lede">{data.basics?.summary}</p>
      </div>
      <div className="es-about-grid">
        {data.experience?.length > 0 && <div className="es-about-col"><h3>Experience</h3>{data.experience.map((e, i) => <div key={i} className="es-about-item"><span>{[e.start_date, e.end_date].filter(Boolean).join(" – ")}</span><h4>{e.role}</h4><p>{e.company}</p></div>)}</div>}
        {data.education?.length > 0 && <div className="es-about-col"><h3>Education</h3>{data.education.map(e => <div key={e.institution} className="es-about-item"><span>{[e.start_year, e.end_year].filter(Boolean).join(" – ")}</span><h4>{e.institution}</h4><p>{e.degree} {e.field ? `in ${e.field}` : ""}</p></div>)}</div>}
        {data.skills?.length > 0 && <div className="es-about-col"><h3>Skills</h3>{data.skills.map(g => <div key={g.category} className="es-about-item"><h4>{g.category}</h4><p>{g.items.join(" / ")}</p></div>)}</div>}
      </div>
    </section>

    {hasContact(data) && (
      <section id="es-contact" className="es-contact" data-reveal="">
        <div><p className="es-kicker">03 / Contact</p><h2>Get in touch<span className="tpl-dot">.</span></h2></div>
        <div className="es-contact-links">
          {safeEmail(data.basics?.email) && <a href={`mailto:${data.basics.email}`}>{data.basics.email} ↗</a>}
          {safeHttpUrl(data.basics?.github) && <a href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
          {safeHttpUrl(data.basics?.linkedin) && <a href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
          {safeHttpUrl(data.basics?.website) && <a href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer">Website ↗</a>}
        </div>
      </section>
    )}
  </>;
}

export function About({ data }) {
  return <section className="es-about es-inner">
    <div className="es-about-head"><p className="es-kicker">About</p><h1>{data.section_titles?.profile || "About"}<span className="tpl-dot">.</span></h1><p className="es-about-lede">{data.basics?.summary}</p></div>
    <div className="es-about-grid">
      {data.education?.length > 0 && <div className="es-about-col"><h3>Education</h3>{data.education.map(e => <div key={e.institution} className="es-about-item"><span>{[e.start_year, e.end_year].filter(Boolean).join(" – ")}</span><h4>{e.institution}</h4><p>{e.degree} {e.field ? `in ${e.field}` : ""}</p></div>)}</div>}
      {data.skills?.length > 0 && <div className="es-about-col"><h3>Skills</h3>{data.skills.map(g => <div key={g.category} className="es-about-item"><h4>{g.category}</h4><p>{g.items.join(" / ")}</p></div>)}</div>}
      {data.achievements?.length > 0 && <div className="es-about-col"><h3>Achievements</h3><ul className="es-about-list">{data.achievements.map((a, i) => <li key={i}>{a.text}</li>)}</ul></div>}
    </div>
  </section>;
}

export function Projects({ data, basePath = "", LinkComponent = Link }) {
  return <ProjectStrip data={data} basePath={basePath} LinkComponent={LinkComponent} />;
}

export function ProjectDetail({ project, data, basePath = "", LinkComponent = Link }) {
  const github = safeHttpUrl(project.links?.github);
  const live = safeHttpUrl(project.links?.live);
  return <article className="es-about es-inner">
    <LinkComponent href={pagePath(basePath, "projects")} className="es-detail-back">← Back to index</LinkComponent>
    <div className="es-about-head"><p className="es-kicker">{[project.category, project.year].filter(Boolean).join(" / ")}</p><h1>{project.title}<span className="tpl-dot">.</span></h1><p className="es-about-lede">{project.description}</p></div>
    {project.image && <div className="es-detail-media"><ImageMotion source={project.image} config={{ ...data?.image_motion, ...(project.image_effect ? { effect: project.image_effect } : {}) }} label={`Play animation for ${project.title}`}><img src={project.image} alt={`Project image for ${project.title}`} /></ImageMotion></div>}
    {project.highlights?.length > 0 && <ul className="es-detail-list">{project.highlights.map(item => <li key={item}>{item}</li>)}</ul>}
    <div className="es-detail-links es-contact-links">
      {live && <a href={live} target="_blank" rel="noopener noreferrer">Live project ↗</a>}
      {github && <a href={github} target="_blank" rel="noopener noreferrer">Source code ↗</a>}
    </div>
  </article>;
}

export function Contact({ data }) {
  return <section className="es-contact es-inner">
    <div><p className="es-kicker">Contact</p><h1>Get in touch<span className="tpl-dot">.</span></h1></div>
    <div className="es-contact-links">
      {safeEmail(data.basics?.email) && <a href={`mailto:${data.basics.email}`}>{data.basics.email} ↗</a>}
      {safeHttpUrl(data.basics?.github) && <a href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
      {safeHttpUrl(data.basics?.linkedin) && <a href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
      {safeHttpUrl(data.basics?.website) && <a href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer">Website ↗</a>}
    </div>
  </section>;
}
