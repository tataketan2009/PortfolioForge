"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import PortfolioMotion from "../../components/PortfolioMotion";
import ImageMotion from "../../components/ImageMotion";
import { safeEmail, safeHttpUrl } from "../../lib/portfolio-draft.mjs";

const homePath = (basePath) => basePath || "/";
const pagePath = (basePath, path) => `${basePath}/${path}`;
const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "OM";
const hasContact = (data) => Boolean(safeEmail(data.basics?.email) || [data.basics?.linkedin, data.basics?.github, data.basics?.website].some(safeHttpUrl));
export const projectSlug = (project) => project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function PortfolioShell({ data, basePath = "", active = "home", children, LinkComponent = Link, theme = "monolith-gold", presentation = {} }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function jump(event, id) {
    if (active !== "home") return;
    const el = document.getElementById(id);
    if (!el) return;
    event.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <PortfolioMotion theme={theme} presentation={{ ...presentation, portfolioLayout: "obsidian-monolith" }}>
      <div className="om-shell" data-force-motion={data.image_motion?.allowReducedMotion ? "true" : undefined}>
        <header className="om-topbar" data-scrolled={scrolled ? "true" : "false"}>
          <LinkComponent href={homePath(basePath)} className="om-monogram">{initials(data.basics?.full_name)}</LinkComponent>
          <nav className="om-nav" aria-label="Main navigation">
            {!data.hidden_sections?.includes("projects") && <LinkComponent href={active === "home" ? "#om-work" : pagePath(basePath, "projects")} onClick={e => jump(e, "om-work")}>Archive</LinkComponent>}
            <LinkComponent href={active === "home" ? "#om-about" : pagePath(basePath, "about")} onClick={e => jump(e, "om-about")}>Profile</LinkComponent>
            {data.experience?.length > 0 && <LinkComponent href={active === "home" ? "#om-experience" : pagePath(basePath, "about")} onClick={e => jump(e, "om-experience")}>History</LinkComponent>}
            {hasContact(data) && <LinkComponent href={active === "home" ? "#om-contact" : pagePath(basePath, "contact")} onClick={e => jump(e, "om-contact")}>Inquire</LinkComponent>}
          </nav>
          <div className="om-topbar-right">
            <span className="om-live"><i aria-hidden="true" />{data.basics?.location || "Available"}</span>
            {hasContact(data) && (
              <LinkComponent href={active === "home" ? "#om-contact" : pagePath(basePath, "contact")} className="om-cta-pill" onClick={e => jump(e, "om-contact")}>Enter Archive</LinkComponent>
            )}
          </div>
        </header>
        <main>{children}</main>
        <footer className="om-footer">
          <span>{data.basics?.full_name} · OBSIDIAN MONOLITH</span>
          {hasContact(data) && <LinkComponent href={active === "home" ? "#om-contact" : pagePath(basePath, "contact")} onClick={e => jump(e, "om-contact")}>Private Inquiry ↗</LinkComponent>}
        </footer>
      </div>
    </PortfolioMotion>
  );
}

function MonolithCards({ data, basePath, LinkComponent }) {
  if (!data.projects?.length) return <p className="tpl-empty">No projects have been added yet.</p>;
  return (
    <div className="om-grid">
      {data.projects.map((project, index) => {
        const motion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "scroll", ...(project.image_effect ? { effect: project.image_effect } : {}) };
        return (
          <LinkComponent key={projectSlug(project)} href={pagePath(basePath, `projects/${projectSlug(project)}`)} className="om-card" data-reveal="" style={{ "--reveal-delay": `${Math.min(index, 6) * 90}ms` }}>
            <div className="om-card-media">
              <ImageMotion source={project.image} config={motion} index={index} label={`Play animation for ${project.title}`}>
                {project.image ? <img src={project.image} alt={`Project image for ${project.title}`} /> : (
                  <div className="om-card-fallback" aria-hidden="true"><span>{String(index + 1).padStart(2, "0")}</span></div>
                )}
              </ImageMotion>
              <div className="om-glare" aria-hidden="true" />
            </div>
            <div className="om-card-glass">
              <p className="om-card-meta">{[project.category || "EXHIBITION", project.year].filter(Boolean).join(" · ")}</p>
              <h3>{project.title}</h3>
              {project.description && <p className="om-card-desc">{project.description}</p>}
              <span className="om-card-cta">Explore Artifact</span>
            </div>
          </LinkComponent>
        );
      })}
    </div>
  );
}

export function Home({ data, basePath = "", LinkComponent = Link, portrait = "" }) {
  const [scrub, setScrub] = useState(0);
  const [replay, setReplay] = useState(0);
  const [forcePlay, setForcePlay] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrub(Math.max(0, Math.min(1, window.scrollY / 680)));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const nameParts = (data.basics?.full_name || "Portfolio").trim().split(/\s+/);
  const topWord = nameParts.slice(0, Math.ceil(nameParts.length / 2)).join(" ");
  const bottomWord = nameParts.slice(Math.ceil(nameParts.length / 2)).join(" ") || (data.basics?.headline || "Studio").split(/\s+/)[0];
  const tickerItems = [
    data.basics?.full_name,
    data.basics?.headline,
    data.basics?.location,
    ...(data.skills?.flatMap(g => g.items.slice(0, 2)) || []),
    `EDITION ${new Date().getFullYear()}`,
  ].filter(Boolean);
  const portraitMotion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "load" };

  return <>
    <section className="om-hero" data-force-motion={forcePlay || data.image_motion?.allowReducedMotion ? "true" : undefined} style={{ "--om-scrub": scrub }}>
      <div className="om-hero-stage" key={replay}>
        <span className="om-emerge-wrap om-emerge-left om-side om-side-left">
          <span className="om-display-word om-word-left">{topWord}</span>
        </span>
        <figure className="om-portrait-frame">
          <div className="om-portrait-glass" data-photo-color={data.photo_color === "color" ? "color" : "bw"}>
            {portrait ? (
              <ImageMotion source={portrait} config={portraitMotion} replay={replay} forceMotion={forcePlay} label="Play portrait animation">
                <img src={portrait} alt={data.basics?.full_name || "Portfolio portrait"} />
              </ImageMotion>
            ) : <div className="om-portrait-fallback" aria-hidden="true">{initials(data.basics?.full_name)}</div>}
            <span className="om-badge om-badge-tl">{data.basics?.location || "GLOBAL"}</span>
            <span className="om-badge om-badge-tr">EDITION 01 / {new Date().getFullYear()}</span>
            <span className="om-badge om-badge-bl">WORKS: {String(data.projects?.length || 0).padStart(2, "0")}</span>
            <span className="om-badge om-badge-br">ARCHIVE</span>
          </div>
        </figure>
        <span className="om-emerge-wrap om-emerge-right om-side om-side-right">
          <span className="om-display-word om-word-right">{bottomWord}</span>
        </span>
      </div>
      <div className="om-hero-footer">
        {data.basics?.summary && <p className="om-hero-summary" data-reveal="">{data.basics.summary}</p>}
        <button type="button" className="om-replay-btn" onClick={() => { setForcePlay(true); setReplay(r => r + 1); }}>
          ↻ Replay reveal
        </button>
      </div>
    </section>

    <div className="om-ticker" aria-hidden="true">
      <div className="om-ticker-track">
        {[...tickerItems, ...tickerItems].map((item, i) => <span key={i}>{item}<i>✦</i></span>)}
      </div>
    </div>

    {!data.hidden_sections?.includes("projects") && (
      <section id="om-work" className="om-section">
        <div className="om-section-head" data-reveal="">
          <p className="om-eyebrow">01 / Curated Works</p>
          <h2>{data.section_titles?.projects || "Selected Archive"}</h2>
        </div>
        <MonolithCards data={data} basePath={basePath} LinkComponent={LinkComponent} />
      </section>
    )}

    <section id="om-about" className="om-section om-about">
      <div className="om-section-head" data-reveal="">
        <p className="om-eyebrow">02 / Monograph</p>
        <h2>{data.section_titles?.profile || "Profile"}</h2>
      </div>
      <div className="om-about-grid">
        <p className="om-lede" data-reveal="">{data.basics?.summary || data.basics?.headline}</p>
        {data.skills?.length > 0 && (
          <div className="om-spec-list" data-reveal="">
            {data.skills.map(g => (
              <div key={g.category} className="om-spec-row"><span>{g.category}</span><p>{g.items.join(" · ")}</p></div>
            ))}
          </div>
        )}
      </div>
    </section>

    {!data.hidden_sections?.includes("experience") && data.experience?.length > 0 && (
      <section id="om-experience" className="om-section">
        <div className="om-section-head" data-reveal="">
          <p className="om-eyebrow">03 / Provenance</p>
          <h2>{data.section_titles?.experience || "Experience"}</h2>
        </div>
        <div className="om-timeline">
          {data.experience.map((e, i) => (
            <div key={i} className="om-tl-row" data-reveal="" style={{ "--reveal-delay": `${Math.min(i, 6) * 70}ms` }}>
              <span className="om-tl-date">{[e.start_date, e.end_date].filter(Boolean).join(" — ")}</span>
              <div><h3>{e.role}</h3><p className="om-tl-co">{e.company}</p>{e.highlights?.length > 0 && <ul>{e.highlights.map((h, hi) => <li key={hi}>{h}</li>)}</ul>}</div>
            </div>
          ))}
        </div>
      </section>
    )}

    {hasContact(data) && (
      <section id="om-contact" className="om-section om-contact" data-reveal="">
        <p className="om-eyebrow">04 / Private Inquiry</p>
        <h2>Begin a conversation.</h2>
        <div className="om-contact-links">
          {safeEmail(data.basics?.email) && <a href={`mailto:${data.basics.email}`} className="om-cta-pill">{data.basics.email} ↗</a>}
          {safeHttpUrl(data.basics?.github) && <a href={safeHttpUrl(data.basics.github)} className="om-ghost-pill" target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
          {safeHttpUrl(data.basics?.linkedin) && <a href={safeHttpUrl(data.basics.linkedin)} className="om-ghost-pill" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
          {safeHttpUrl(data.basics?.website) && <a href={safeHttpUrl(data.basics.website)} className="om-ghost-pill" target="_blank" rel="noopener noreferrer">Website ↗</a>}
        </div>
      </section>
    )}
  </>;
}

export function About({ data }) {
  return <section className="om-section om-inner">
    <p className="om-eyebrow">Monograph</p><h1>{data.section_titles?.profile || "Profile"}</h1>
    <p className="om-lede">{data.basics?.summary}</p>
    {data.education?.length > 0 && <div className="om-spec-list">{data.education.map(e => <div key={e.institution} className="om-spec-row"><span>{[e.start_year, e.end_year].filter(Boolean).join(" — ")}</span><p><strong>{e.institution}</strong> — {e.degree} {e.field ? `in ${e.field}` : ""}</p></div>)}</div>}
    {data.skills?.length > 0 && <div className="om-spec-list">{data.skills.map(g => <div key={g.category} className="om-spec-row"><span>{g.category}</span><p>{g.items.join(" · ")}</p></div>)}</div>}
  </section>;
}

export function Projects({ data, basePath = "", LinkComponent = Link }) {
  return <section className="om-section om-inner">
    <div className="om-section-head"><p className="om-eyebrow">Curated Works</p><h1>{data.section_titles?.projects || "Selected Archive"}</h1></div>
    <MonolithCards data={data} basePath={basePath} LinkComponent={LinkComponent} />
  </section>;
}

export function ProjectDetail({ project, data, basePath = "", LinkComponent = Link }) {
  const github = safeHttpUrl(project.links?.github);
  const live = safeHttpUrl(project.links?.live);
  return <article className="om-section om-inner">
    <LinkComponent href={pagePath(basePath, "projects")} className="om-ghost-pill">← Back to archive</LinkComponent>
    <p className="om-eyebrow" style={{ marginTop: "24px" }}>{[project.category, project.year].filter(Boolean).join(" · ")}</p>
    <h1>{project.title}</h1>
    <p className="om-lede">{project.description}</p>
    {project.image && <div className="om-detail-media"><ImageMotion source={project.image} config={{ ...data?.image_motion, ...(project.image_effect ? { effect: project.image_effect } : {}) }} label={`Play animation for ${project.title}`}><img src={project.image} alt={`Project image for ${project.title}`} /></ImageMotion></div>}
    {project.highlights?.length > 0 && <ul className="om-detail-list">{project.highlights.map(item => <li key={item}>{item}</li>)}</ul>}
    <div className="om-contact-links">{live && <a className="om-cta-pill" href={live} target="_blank" rel="noopener noreferrer">Live project ↗</a>}{github && <a className="om-ghost-pill" href={github} target="_blank" rel="noopener noreferrer">Source code ↗</a>}</div>
  </article>;
}

export function Contact({ data }) {
  return <section className="om-section om-inner om-contact">
    <p className="om-eyebrow">Private Inquiry</p><h1>Begin a conversation.</h1>
    <div className="om-contact-links">
      {safeEmail(data.basics?.email) && <a href={`mailto:${data.basics.email}`} className="om-cta-pill">{data.basics.email} ↗</a>}
      {safeHttpUrl(data.basics?.github) && <a href={safeHttpUrl(data.basics.github)} className="om-ghost-pill" target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
      {safeHttpUrl(data.basics?.linkedin) && <a href={safeHttpUrl(data.basics.linkedin)} className="om-ghost-pill" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
      {safeHttpUrl(data.basics?.website) && <a href={safeHttpUrl(data.basics.website)} className="om-ghost-pill" target="_blank" rel="noopener noreferrer">Website ↗</a>}
    </div>
  </section>;
}
