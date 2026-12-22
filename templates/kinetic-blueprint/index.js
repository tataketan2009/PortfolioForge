"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import PortfolioMotion from "../../components/PortfolioMotion";
import ImageMotion from "../../components/ImageMotion";
import { safeEmail, safeHttpUrl } from "../../lib/portfolio-draft.mjs";

const homePath = (basePath) => basePath || "/";
const pagePath = (basePath, path) => `${basePath}/${path}`;
const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "KB";
const hasContact = (data) => Boolean(safeEmail(data.basics?.email) || [data.basics?.linkedin, data.basics?.github, data.basics?.website].some(safeHttpUrl));
export const projectSlug = (project) => project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function PortfolioShell({ data, basePath = "", active = "home", children, LinkComponent = Link, theme = "blueprint-sapphire", presentation = {} }) {
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCmdOpen(open => !open);
      } else if (event.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function jump(event, id) {
    setCmdOpen(false);
    if (active !== "home") return;
    const el = document.getElementById(id);
    if (!el) return;
    event.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <PortfolioMotion theme={theme} presentation={{ ...presentation, portfolioLayout: "kinetic-blueprint" }}>
      <div className="kb-shell">
        <div className="kb-microgrid" aria-hidden="true" />
        <header className="kb-topbar">
          <LinkComponent href={homePath(basePath)} className="kb-brand">
            <span className="kb-logo">[{initials(data.basics?.full_name)}]</span>
            <span><strong>{data.basics?.full_name}</strong><small>SYS // OPERATIONAL</small></span>
          </LinkComponent>
          <nav className="kb-nav" aria-label="System navigation">
            {!data.hidden_sections?.includes("projects") && <LinkComponent href={active === "home" ? "#kb-work" : pagePath(basePath, "projects")} onClick={e => jump(e, "kb-work")}>[01] Systems</LinkComponent>}
            <LinkComponent href={active === "home" ? "#kb-about" : pagePath(basePath, "about")} onClick={e => jump(e, "kb-about")}>[02] Architecture</LinkComponent>
            {hasContact(data) && <LinkComponent href={active === "home" ? "#kb-contact" : pagePath(basePath, "contact")} onClick={e => jump(e, "kb-contact")}>[03] Transmit</LinkComponent>}
          </nav>
          <button type="button" className="kb-cmd-btn" onClick={() => setCmdOpen(true)}>[ CMD+K ]</button>
        </header>

        {cmdOpen && (
          <div className="kb-cmd-backdrop" role="dialog" aria-modal="true" aria-label="Quick navigation" onClick={() => setCmdOpen(false)}>
            <div className="kb-cmd-panel" onClick={e => e.stopPropagation()}>
              <div className="kb-cmd-head"><span>// QUICK NAVIGATION</span><button type="button" onClick={() => setCmdOpen(false)}>ESC</button></div>
              <div className="kb-cmd-list">
                <LinkComponent href={homePath(basePath)} onClick={() => setCmdOpen(false)}><span>00</span>Home / Overview</LinkComponent>
                {!data.hidden_sections?.includes("projects") && <LinkComponent href={active === "home" ? "#kb-work" : pagePath(basePath, "projects")} onClick={e => jump(e, "kb-work")}><span>01</span>Systems / Projects</LinkComponent>}
                <LinkComponent href={active === "home" ? "#kb-about" : pagePath(basePath, "about")} onClick={e => jump(e, "kb-about")}><span>02</span>Architecture / Experience</LinkComponent>
                {hasContact(data) && <LinkComponent href={active === "home" ? "#kb-contact" : pagePath(basePath, "contact")} onClick={e => jump(e, "kb-contact")}><span>03</span>Transmit / Contact</LinkComponent>}
                {(data.projects || []).slice(0, 5).map((p, i) => (
                  <LinkComponent key={projectSlug(p)} href={pagePath(basePath, `projects/${projectSlug(p)}`)} onClick={() => setCmdOpen(false)}>
                    <span>P{i + 1}</span>{p.title}
                  </LinkComponent>
                ))}
              </div>
            </div>
          </div>
        )}

        <main>{children}</main>
      </div>
    </PortfolioMotion>
  );
}

function TiltSlab({ project, index, basePath, LinkComponent, imageMotion }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  function onMove(event) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    setTilt({ rx: (0.5 - y) * 9, ry: (x - 0.5) * 11, gx: x * 100, gy: y * 100 });
  }
  function onLeave() { setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 }); }
  const motion = { ...imageMotion, trigger: imageMotion?.trigger === "click" ? "click" : "scroll", ...(project.image_effect ? { effect: project.image_effect } : {}) };

  return (
    <LinkComponent
      href={pagePath(basePath, `projects/${projectSlug(project)}`)}
      className="kb-slab"
      data-reveal=""
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{
        "--reveal-delay": `${Math.min(index, 6) * 80}ms`,
        "--rx": `${tilt.rx}deg`,
        "--ry": `${tilt.ry}deg`,
        "--gx": `${tilt.gx}%`,
        "--gy": `${tilt.gy}%`,
      }}
    >
      <div className="kb-slab-head">
        <span>PROJECT {String(index + 1).padStart(2, "0")} // {(project.category || "SYSTEM").toUpperCase()}</span>
        {project.year && <small>{project.year}</small>}
      </div>
      <h3>{project.title}</h3>
      {project.description && <p className="kb-slab-desc">{project.description}</p>}
      {project.image && (
        <div className="kb-slab-media">
          <ImageMotion source={project.image} config={motion} index={index} label={`Play animation for ${project.title}`}>
            <img src={project.image} alt={`Project image for ${project.title}`} />
          </ImageMotion>
        </div>
      )}
      {project.tech_stack?.length > 0 && (
        <div className="kb-slab-metrics">
          {project.tech_stack.slice(0, 3).map(t => <span key={t}><strong>{t}</strong><small>MODULE</small></span>)}
        </div>
      )}
      <span className="kb-slab-cta">INSPECT SYSTEM →</span>
    </LinkComponent>
  );
}

export function Home({ data, basePath = "", LinkComponent = Link, portrait = "" }) {
  const [progress, setProgress] = useState(0.28);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setProgress(Math.max(0.08, Math.min(1, window.scrollY / max)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const portraitMotion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "load" };
  const skillCount = (data.skills || []).reduce((sum, g) => sum + (g.items?.length || 0), 0);

  return <>
    <section className="kb-hero">
      <div className="kb-hero-copy">
        <p className="kb-chip"><i aria-hidden="true" />// {data.basics?.headline || "SYSTEMS ARCHITECT"}</p>
        <h1>{data.basics?.full_name}</h1>
        {data.basics?.summary && <p className="kb-summary">{data.basics.summary}</p>}
        <div className="kb-actions">
          {!data.hidden_sections?.includes("projects") && <a href="#kb-work" className="kb-btn-primary" onClick={e => { e.preventDefault(); document.getElementById("kb-work")?.scrollIntoView({ behavior: "smooth" }); }}>VIEW SYSTEMS →</a>}
          {hasContact(data) && <a href="#kb-contact" className="kb-btn-ghost" onClick={e => { e.preventDefault(); document.getElementById("kb-contact")?.scrollIntoView({ behavior: "smooth" }); }}>ESTABLISH LINK [CMD+K]</a>}
        </div>
        <div className="kb-stats">
          <span>01 // BUILDS: <strong>{data.projects?.length || 0}</strong></span>
          <span>02 // ROLES: <strong>{data.experience?.length || 0}</strong></span>
          {skillCount > 0 && <span>03 // MODULES: <strong>{skillCount}</strong></span>}
        </div>
      </div>

      <div className="kb-frame">
        <i className="kb-corner tl" aria-hidden="true" /><i className="kb-corner tr" aria-hidden="true" />
        <i className="kb-corner bl" aria-hidden="true" /><i className="kb-corner br" aria-hidden="true" />
        <div className="kb-scanline" aria-hidden="true" />
        <div className="kb-frame-meta"><span>ID // {initials(data.basics?.full_name)}-01</span><span>STATUS // VERIFIED</span></div>
        <div className={portrait ? "kb-portrait" : "kb-portrait kb-portrait-fallback"} data-photo-color={data.photo_color === "color" ? "color" : "bw"}>
          {portrait ? (
            <ImageMotion source={portrait} config={portraitMotion} label="Play portrait animation">
              <img src={portrait} alt={data.basics?.full_name || "Portfolio portrait"} />
            </ImageMotion>
          ) : <span>{initials(data.basics?.full_name)}</span>}
        </div>
      </div>
    </section>

    <div className="kb-rail-wrap" aria-hidden="true">
      <p>// TIMELINE // SYSTEM DEPLOYMENTS &amp; MILESTONES</p>
      <div className="kb-rail"><i style={{ left: `${progress * 100}%` }} /></div>
    </div>

    {!data.hidden_sections?.includes("projects") && (
      <section id="kb-work" className="kb-section">
        <div className="kb-slabs">
          {(data.projects || []).map((project, index) => (
            <TiltSlab key={projectSlug(project)} project={project} index={index} basePath={basePath} LinkComponent={LinkComponent} imageMotion={data.image_motion} />
          ))}
        </div>
      </section>
    )}

    <section id="kb-about" className="kb-section kb-about">
      <p className="kb-kicker">// 02 ARCHITECTURE</p>
      <h2>{data.section_titles?.experience || "Experience & Stack"}</h2>
      <div className="kb-about-grid">
        {data.experience?.length > 0 && <div className="kb-panel">{data.experience.map((e, i) => <div key={i} className="kb-row"><small>{[e.start_date, e.end_date].filter(Boolean).join(" – ")}</small><div><strong>{e.role}</strong><span>{e.company}</span></div></div>)}</div>}
        {data.skills?.length > 0 && <div className="kb-panel">{data.skills.map(g => <div key={g.category} className="kb-row"><small>{g.category}</small><p>{g.items.join(" · ")}</p></div>)}</div>}
      </div>
    </section>

    {hasContact(data) && (
      <section id="kb-contact" className="kb-section kb-contact" data-reveal="">
        <p className="kb-kicker">// 03 TRANSMISSION</p>
        <h2>Open channel.</h2>
        <div className="kb-actions">
          {safeEmail(data.basics?.email) && <a className="kb-btn-primary" href={`mailto:${data.basics.email}`}>{data.basics.email} ↗</a>}
          {safeHttpUrl(data.basics?.github) && <a className="kb-btn-ghost" href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
          {safeHttpUrl(data.basics?.linkedin) && <a className="kb-btn-ghost" href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
          {safeHttpUrl(data.basics?.website) && <a className="kb-btn-ghost" href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer">Website ↗</a>}
        </div>
      </section>
    )}
  </>;
}

export function About({ data }) {
  return <section className="kb-section kb-inner">
    <p className="kb-kicker">// ARCHITECTURE</p><h1>{data.section_titles?.profile || "About"}</h1>
    <p className="kb-summary">{data.basics?.summary}</p>
    <div className="kb-about-grid">
      {data.education?.length > 0 && <div className="kb-panel">{data.education.map(e => <div key={e.institution} className="kb-row"><small>{[e.start_year, e.end_year].filter(Boolean).join(" – ")}</small><div><strong>{e.institution}</strong><span>{e.degree} {e.field ? `in ${e.field}` : ""}</span></div></div>)}</div>}
      {data.skills?.length > 0 && <div className="kb-panel">{data.skills.map(g => <div key={g.category} className="kb-row"><small>{g.category}</small><p>{g.items.join(" · ")}</p></div>)}</div>}
    </div>
  </section>;
}

export function Projects({ data, basePath = "", LinkComponent = Link }) {
  return <section className="kb-section kb-inner">
    <p className="kb-kicker">// 01 SYSTEMS</p><h1>{data.section_titles?.projects || "Deployments"}</h1>
    <div className="kb-slabs">{(data.projects || []).map((project, index) => <TiltSlab key={projectSlug(project)} project={project} index={index} basePath={basePath} LinkComponent={LinkComponent} imageMotion={data.image_motion} />)}</div>
  </section>;
}

export function ProjectDetail({ project, data, basePath = "", LinkComponent = Link }) {
  const github = safeHttpUrl(project.links?.github);
  const live = safeHttpUrl(project.links?.live);
  return <article className="kb-section kb-inner">
    <LinkComponent href={pagePath(basePath, "projects")} className="kb-btn-ghost">← All systems</LinkComponent>
    <p className="kb-kicker" style={{ marginTop: "20px" }}>// {[project.category, project.year].filter(Boolean).join(" / ")}</p>
    <h1>{project.title}</h1>
    <p className="kb-summary">{project.description}</p>
    {project.image && <div className="kb-detail-media"><ImageMotion source={project.image} config={{ ...data?.image_motion, ...(project.image_effect ? { effect: project.image_effect } : {}) }} label={`Play animation for ${project.title}`}><img src={project.image} alt={`Project image for ${project.title}`} /></ImageMotion></div>}
    {project.highlights?.length > 0 && <ul className="kb-detail-list">{project.highlights.map(item => <li key={item}>{item}</li>)}</ul>}
    <div className="kb-actions">{live && <a className="kb-btn-primary" href={live} target="_blank" rel="noopener noreferrer">Live project ↗</a>}{github && <a className="kb-btn-ghost" href={github} target="_blank" rel="noopener noreferrer">Source code ↗</a>}</div>
  </article>;
}

export function Contact({ data }) {
  return <section className="kb-section kb-inner kb-contact">
    <p className="kb-kicker">// TRANSMISSION</p><h1>Open channel.</h1>
    <div className="kb-actions">
      {safeEmail(data.basics?.email) && <a className="kb-btn-primary" href={`mailto:${data.basics.email}`}>{data.basics.email} ↗</a>}
      {safeHttpUrl(data.basics?.github) && <a className="kb-btn-ghost" href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
      {safeHttpUrl(data.basics?.linkedin) && <a className="kb-btn-ghost" href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
      {safeHttpUrl(data.basics?.website) && <a className="kb-btn-ghost" href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer">Website ↗</a>}
    </div>
  </section>;
}
