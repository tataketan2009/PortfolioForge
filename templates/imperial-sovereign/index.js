"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import PortfolioMotion from "../../components/PortfolioMotion";
import ImageMotion from "../../components/ImageMotion";
import { safeEmail, safeHttpUrl } from "../../lib/portfolio-draft.mjs";

const homePath = (basePath) => basePath || "/";
const pagePath = (basePath, path) => `${basePath}/${path}`;
const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "IS";
const hasContact = (data) => Boolean(safeEmail(data.basics?.email) || [data.basics?.linkedin, data.basics?.github, data.basics?.website].some(safeHttpUrl));
export const projectSlug = (project) => project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function PortfolioShell({ data, basePath = "", active = "home", children, LinkComponent = Link, theme = "imperial-gold", presentation = {} }) {
  const [scrollY, setScrollY] = useState(0);
  const [progress, setProgress] = useState(0);
  const [ripples, setRipples] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const timers = useRef([]);

  useEffect(() => () => { timers.current.forEach(clearTimeout); timers.current = []; }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollY(y);
      setProgress(Math.max(0, Math.min(1, y / max)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => { if (e.key === "Escape") setDrawerOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  function spawnRipple(event) {
    const id = Date.now() + Math.random();
    const x = event.clientX;
    const y = event.clientY;
    setRipples(prev => [...prev.slice(-5), { id, x, y }]);
    const timer = window.setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 900);
    timers.current.push(timer);
  }

  function jump(event, id) {
    setDrawerOpen(false);
    if (active !== "home") return;
    const el = document.getElementById(id);
    if (!el) return;
    event.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <PortfolioMotion theme={theme} presentation={{ ...presentation, portfolioLayout: "imperial-sovereign" }}>
      <div
        className="imp-shell"
        data-force-motion={data.image_motion?.allowReducedMotion ? "true" : undefined}
        style={{ "--imp-scroll": scrollY, "--imp-progress": progress }}
        onClick={spawnRipple}
      >
        <div className="imp-progress-bar" aria-hidden="true"><i style={{ transform: `scaleX(${progress})` }} /></div>
        <div className="imp-embers" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ "--i": i }} />)}
        </div>
        <div className="imp-ripples" aria-hidden="true">
          {ripples.map(r => <span key={r.id} className="imp-ripple" style={{ left: r.x, top: r.y }} />)}
        </div>

        <header className="imp-topbar">
          <LinkComponent href={homePath(basePath)} className="imp-crest-link">
            <span className="imp-crest" style={{ transform: `rotate(${scrollY * 0.12}deg)` }} aria-hidden="true">✦</span>
            <span>{data.basics?.full_name}</span>
          </LinkComponent>
          <nav className="imp-nav" aria-label="Royal navigation">
            {!data.hidden_sections?.includes("projects") && <LinkComponent href={active === "home" ? "#imp-work" : pagePath(basePath, "projects")} onClick={e => jump(e, "imp-work")}>Treasury</LinkComponent>}
            <LinkComponent href={active === "home" ? "#imp-about" : pagePath(basePath, "about")} onClick={e => jump(e, "imp-about")}>Chronicle</LinkComponent>
            {hasContact(data) && <LinkComponent href={active === "home" ? "#imp-contact" : pagePath(basePath, "contact")} onClick={e => jump(e, "imp-contact")}>Audience</LinkComponent>}
          </nav>
          <button type="button" className="imp-menu-btn" aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)}>MENU ✦</button>
        </header>

        {drawerOpen && (
          <div className="imp-drawer-backdrop" role="dialog" aria-modal="true" aria-label="Menu" onClick={() => setDrawerOpen(false)}>
            <div className="imp-drawer" onClick={e => e.stopPropagation()}>
              <div className="imp-drawer-top">
                <span>ROYAL INDEX</span>
                <button type="button" onClick={() => setDrawerOpen(false)}>CLOSE ✕</button>
              </div>
              <nav className="imp-drawer-nav">
                <LinkComponent href={homePath(basePath)} onClick={() => setDrawerOpen(false)}><small>I</small>Court</LinkComponent>
                {!data.hidden_sections?.includes("projects") && <LinkComponent href={active === "home" ? "#imp-work" : pagePath(basePath, "projects")} onClick={e => jump(e, "imp-work")}><small>II</small>Treasury</LinkComponent>}
                <LinkComponent href={active === "home" ? "#imp-about" : pagePath(basePath, "about")} onClick={e => jump(e, "imp-about")}><small>III</small>Chronicle</LinkComponent>
                {hasContact(data) && <LinkComponent href={active === "home" ? "#imp-contact" : pagePath(basePath, "contact")} onClick={e => jump(e, "imp-contact")}><small>IV</small>Audience</LinkComponent>}
              </nav>
            </div>
          </div>
        )}

        <main>{children}</main>
        <footer className="imp-footer">
          <span>{data.basics?.full_name} · IMPERIAL SOVEREIGN</span>
          <span>ED. {new Date().getFullYear()}</span>
        </footer>
      </div>
    </PortfolioMotion>
  );
}

function RoyalCards({ data, basePath, LinkComponent }) {
  if (!data.projects?.length) return <p className="tpl-empty">No projects have been added yet.</p>;
  return (
    <div className="imp-grid">
      {data.projects.map((project, index) => {
        const motion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "scroll", ...(project.image_effect ? { effect: project.image_effect } : {}) };
        return (
          <LinkComponent key={projectSlug(project)} href={pagePath(basePath, `projects/${projectSlug(project)}`)} className="imp-card" data-reveal="" style={{ "--reveal-delay": `${Math.min(index, 6) * 90}ms` }}>
            <div className="imp-card-frame">
              <span className="imp-card-roman">0{index + 1}</span>
              <div className="imp-card-media">
                <ImageMotion source={project.image} config={motion} index={index} label={`Play animation for ${project.title}`}>
                  {project.image ? <img src={project.image} alt={`Project image for ${project.title}`} /> : <div className="imp-card-fallback" aria-hidden="true">♛</div>}
                </ImageMotion>
                <i className="imp-card-sheen" aria-hidden="true" />
              </div>
              <div className="imp-card-body">
                {(project.category || project.year) && <p className="imp-meta">{[project.category, project.year].filter(Boolean).join(" · ")}</p>}
                <h3>{project.title}</h3>
                {project.description && <p className="imp-desc">{project.description}</p>}
                <span className="imp-cta-link">Enter Chamber ↗</span>
              </div>
            </div>
          </LinkComponent>
        );
      })}
    </div>
  );
}

export function Home({ data, basePath = "", LinkComponent = Link, portrait = "" }) {
  const [replay, setReplay] = useState(0);
  const portraitMotion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "load" };
  return <>
    <section className="imp-hero">
      <div className="imp-seal" aria-hidden="true"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" /><circle cx="100" cy="100" r="74" strokeDasharray="4 6" /><path d="M100 10 L114 86 L190 100 L114 114 L100 190 L86 114 L10 100 L86 86 Z" /></svg></div>
      <div className="imp-hero-inner" key={replay}>
        <p className="imp-kicker"><span>✦</span> {data.basics?.headline || "ROYAL PORTFOLIO"} <span>✦</span></p>
        <h1 className="imp-title">
          <span className="imp-title-line">{data.basics?.full_name}</span>
        </h1>
        <figure className="imp-portrait-wrap">
          <div className="imp-portrait-arch" data-photo-color={data.photo_color === "color" ? "color" : "bw"}>
            {portrait ? (
              <ImageMotion source={portrait} config={portraitMotion} replay={replay} forceMotion={true} label="Play portrait animation">
                <img src={portrait} alt={data.basics?.full_name || "Portfolio portrait"} />
              </ImageMotion>
            ) : <div className="imp-portrait-fallback" aria-hidden="true">{initials(data.basics?.full_name)}</div>}
          </div>
          <figcaption className="imp-crown-tag">{data.basics?.location || "EST. " + new Date().getFullYear()}</figcaption>
        </figure>
        {data.basics?.summary && <p className="imp-summary">{data.basics.summary}</p>}
        <div className="imp-hero-actions">
          {!data.hidden_sections?.includes("projects") && <a href="#imp-work" className="imp-btn-gold" onClick={e => { e.preventDefault(); document.getElementById("imp-work")?.scrollIntoView({ behavior: "smooth" }); }}>VIEW TREASURY ↓</a>}
          <button type="button" className="imp-btn-ghost" onClick={() => setReplay(r => r + 1)}>↻ Replay Royal Entrance</button>
        </div>
      </div>
    </section>

    {!data.hidden_sections?.includes("projects") && (
      <section id="imp-work" className="imp-section">
        <div className="imp-section-head" data-reveal="">
          <p className="imp-eyebrow">I · Selected Works</p>
          <h2>{data.section_titles?.projects || "The Treasury"}</h2>
        </div>
        <RoyalCards data={data} basePath={basePath} LinkComponent={LinkComponent} />
      </section>
    )}

    <section id="imp-about" className="imp-section imp-about">
      <div className="imp-section-head" data-reveal="">
        <p className="imp-eyebrow">II · Lineage &amp; Craft</p>
        <h2>{data.section_titles?.profile || "The Chronicle"}</h2>
      </div>
      <div className="imp-about-grid">
        <p className="imp-lede" data-reveal="">{data.basics?.summary || data.basics?.headline}</p>
        <div className="imp-records">
          {data.experience?.map((e, i) => <div key={i} className="imp-record" data-reveal="" style={{ "--reveal-delay": `${i * 70}ms` }}><small>{[e.start_date, e.end_date].filter(Boolean).join(" — ")}</small><strong>{e.role}</strong><span>{e.company}</span></div>)}
          {data.skills?.map((g, i) => <div key={g.category} className="imp-record" data-reveal="" style={{ "--reveal-delay": `${i * 70}ms` }}><small>{g.category}</small><span>{g.items.join(" · ")}</span></div>)}
        </div>
      </div>
    </section>

    {hasContact(data) && (
      <section id="imp-contact" className="imp-section imp-contact" data-reveal="">
        <p className="imp-eyebrow">III · Request an Audience</p>
        <h2>Command your next chapter.</h2>
        <div className="imp-hero-actions">
          {safeEmail(data.basics?.email) && <a className="imp-btn-gold" href={`mailto:${data.basics.email}`}>{data.basics.email} ↗</a>}
          {safeHttpUrl(data.basics?.github) && <a className="imp-btn-ghost" href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
          {safeHttpUrl(data.basics?.linkedin) && <a className="imp-btn-ghost" href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
          {safeHttpUrl(data.basics?.website) && <a className="imp-btn-ghost" href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer">Website ↗</a>}
        </div>
      </section>
    )}
  </>;
}

export function About({ data }) {
  return <section className="imp-section imp-inner">
    <p className="imp-eyebrow">Chronicle</p><h1>{data.section_titles?.profile || "About"}</h1>
    <p className="imp-lede">{data.basics?.summary}</p>
    <div className="imp-records">
      {data.education?.map(e => <div key={e.institution} className="imp-record"><small>{[e.start_year, e.end_year].filter(Boolean).join(" — ")}</small><strong>{e.institution}</strong><span>{e.degree} {e.field ? `in ${e.field}` : ""}</span></div>)}
      {data.skills?.map(g => <div key={g.category} className="imp-record"><small>{g.category}</small><span>{g.items.join(" · ")}</span></div>)}
    </div>
  </section>;
}

export function Projects({ data, basePath = "", LinkComponent = Link }) {
  return <section className="imp-section imp-inner">
    <div className="imp-section-head"><p className="imp-eyebrow">Treasury</p><h1>{data.section_titles?.projects || "Selected Works"}</h1></div>
    <RoyalCards data={data} basePath={basePath} LinkComponent={LinkComponent} />
  </section>;
}

export function ProjectDetail({ project, data, basePath = "", LinkComponent = Link }) {
  const github = safeHttpUrl(project.links?.github);
  const live = safeHttpUrl(project.links?.live);
  return <article className="imp-section imp-inner">
    <LinkComponent href={pagePath(basePath, "projects")} className="imp-btn-ghost">← Return to Treasury</LinkComponent>
    <p className="imp-eyebrow" style={{ marginTop: "24px" }}>{[project.category, project.year].filter(Boolean).join(" · ")}</p>
    <h1>{project.title}</h1>
    <p className="imp-lede">{project.description}</p>
    {project.image && <div className="imp-detail-media"><ImageMotion source={project.image} config={{ ...data?.image_motion, ...(project.image_effect ? { effect: project.image_effect } : {}) }} label={`Play animation for ${project.title}`}><img src={project.image} alt={`Project image for ${project.title}`} /></ImageMotion></div>}
    {project.highlights?.length > 0 && <ul className="imp-detail-list">{project.highlights.map(item => <li key={item}>{item}</li>)}</ul>}
    <div className="imp-hero-actions">{live && <a className="imp-btn-gold" href={live} target="_blank" rel="noopener noreferrer">Live project ↗</a>}{github && <a className="imp-btn-ghost" href={github} target="_blank" rel="noopener noreferrer">Source code ↗</a>}</div>
  </article>;
}

export function Contact({ data }) {
  return <section className="imp-section imp-inner imp-contact">
    <p className="imp-eyebrow">Request an Audience</p><h1>Connect.</h1>
    <div className="imp-hero-actions">
      {safeEmail(data.basics?.email) && <a className="imp-btn-gold" href={`mailto:${data.basics.email}`}>{data.basics.email} ↗</a>}
      {safeHttpUrl(data.basics?.github) && <a className="imp-btn-ghost" href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
      {safeHttpUrl(data.basics?.linkedin) && <a className="imp-btn-ghost" href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
      {safeHttpUrl(data.basics?.website) && <a className="imp-btn-ghost" href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer">Website ↗</a>}
    </div>
  </section>;
}
