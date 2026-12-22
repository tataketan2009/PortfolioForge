"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import PortfolioMotion from "../../components/PortfolioMotion";
import ImageMotion from "../../components/ImageMotion";
import { safeEmail, safeHttpUrl } from "../../lib/portfolio-draft.mjs";

const homePath = (basePath) => basePath || "/";
const pagePath = (basePath, path) => `${basePath}/${path}`;
const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "CT";
const hasContact = (data) => Boolean(safeEmail(data.basics?.email) || [data.basics?.linkedin, data.basics?.github, data.basics?.website].some(safeHttpUrl));
export const projectSlug = (project) => project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function PortfolioShell({ data, basePath = "", active = "home", children, LinkComponent = Link, theme = "celestial-astral", presentation = {} }) {
  const [scrollY, setScrollY] = useState(0);
  const [progress, setProgress] = useState(0);
  const [bursts, setBursts] = useState([]);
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

  function spawnBurst(event) {
    const id = Date.now() + Math.random();
    setBursts(prev => [...prev.slice(-5), { id, x: event.clientX, y: event.clientY }]);
    const timer = window.setTimeout(() => setBursts(prev => prev.filter(b => b.id !== id)), 850);
    timers.current.push(timer);
  }

  function jump(event, id) {
    if (active !== "home") return;
    const el = document.getElementById(id);
    if (!el) return;
    event.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <PortfolioMotion theme={theme} presentation={{ ...presentation, portfolioLayout: "celestial-throne" }}>
      <div
        className="cel-shell"
        data-force-motion={data.image_motion?.allowReducedMotion ? "true" : undefined}
        style={{ "--cel-scroll": scrollY, "--cel-progress": progress }}
        onClick={spawnBurst}
      >
        <div className="cel-aurora" aria-hidden="true" />
        <div className="cel-stars" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => <i key={i} style={{ "--i": i }} />)}
        </div>
        <div className="cel-bursts" aria-hidden="true">
          {bursts.map(b => <span key={b.id} className="cel-burst" style={{ left: b.x, top: b.y }} />)}
        </div>

        <aside className="cel-constellation" aria-hidden="true">
          <div className="cel-const-track"><i style={{ top: `${progress * 100}%` }} /></div>
          <span>{String(Math.round(progress * 100)).padStart(2, "0")}%</span>
        </aside>

        <header className="cel-topbar">
          <LinkComponent href={homePath(basePath)} className="cel-brand">
            <span className="cel-star-mark" aria-hidden="true">✧</span>
            <span>{data.basics?.full_name}</span>
          </LinkComponent>
          <nav className="cel-nav" aria-label="Celestial navigation">
            {!data.hidden_sections?.includes("projects") && <LinkComponent href={active === "home" ? "#cel-work" : pagePath(basePath, "projects")} onClick={e => jump(e, "cel-work")}>Sanctum</LinkComponent>}
            <LinkComponent href={active === "home" ? "#cel-about" : pagePath(basePath, "about")} onClick={e => jump(e, "cel-about")}>Mythos</LinkComponent>
            {hasContact(data) && <LinkComponent href={active === "home" ? "#cel-contact" : pagePath(basePath, "contact")} onClick={e => jump(e, "cel-contact")}>Summon</LinkComponent>}
          </nav>
          {hasContact(data) && (
            <LinkComponent href={active === "home" ? "#cel-contact" : pagePath(basePath, "contact")} className="cel-pill-btn" onClick={e => jump(e, "cel-contact")}>Initiate ↗</LinkComponent>
          )}
        </header>

        <main>{children}</main>
        <footer className="cel-footer">
          <span>{data.basics?.full_name} · CELESTIAL THRONE</span>
          <span>✧ {new Date().getFullYear()}</span>
        </footer>
      </div>
    </PortfolioMotion>
  );
}

function AstralCard({ project, index, basePath, LinkComponent, imageMotion }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  function onMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    setTilt({ rx: (0.5 - y) * 12, ry: (x - 0.5) * 14, gx: x * 100, gy: y * 100 });
  }
  const motion = { ...imageMotion, trigger: imageMotion?.trigger === "click" ? "click" : "scroll", ...(project.image_effect ? { effect: project.image_effect } : {}) };
  return (
    <LinkComponent
      href={pagePath(basePath, `projects/${projectSlug(project)}`)}
      className="cel-card"
      data-reveal=""
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
      style={{ "--reveal-delay": `${Math.min(index, 6) * 85}ms`, "--rx": `${tilt.rx}deg`, "--ry": `${tilt.ry}deg`, "--gx": `${tilt.gx}%`, "--gy": `${tilt.gy}%` }}
    >
      <div className="cel-card-media">
        <ImageMotion source={project.image} config={motion} index={index} label={`Play animation for ${project.title}`}>
          {project.image ? <img src={project.image} alt={`Project image for ${project.title}`} /> : <div className="cel-card-fallback" aria-hidden="true">✧</div>}
        </ImageMotion>
      </div>
      <div className="cel-card-body">
        <p className="cel-meta">{String(index + 1).padStart(2, "0")} · {[project.category || "ARTIFACT", project.year].filter(Boolean).join(" / ")}</p>
        <h3>{project.title}</h3>
        {project.description && <p className="cel-desc">{project.description}</p>}
        <span className="cel-link">Open Orbit ↗</span>
      </div>
    </LinkComponent>
  );
}

export function Home({ data, basePath = "", LinkComponent = Link, portrait = "" }) {
  const [replay, setReplay] = useState(0);
  const portraitMotion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "load" };
  return <>
    <section className="cel-hero" key={replay}>
      <div className="cel-orbits" aria-hidden="true">
        <div className="cel-ring cel-ring-a" />
        <div className="cel-ring cel-ring-b" />
        <div className="cel-ring cel-ring-c" />
      </div>
      <p className="cel-kicker">✧ {data.basics?.headline || "ASTRAL SOVEREIGN"} ✧</p>
      <div className="cel-stage">
        <div className="cel-portrait-halo">
          <div className="cel-portrait-orb" data-photo-color={data.photo_color === "color" ? "color" : "bw"}>
            {portrait ? (
              <ImageMotion source={portrait} config={portraitMotion} replay={replay} forceMotion={true} label="Play portrait animation">
                <img src={portrait} alt={data.basics?.full_name || "Portfolio portrait"} />
              </ImageMotion>
            ) : <div className="cel-portrait-fallback" aria-hidden="true">{initials(data.basics?.full_name)}</div>}
          </div>
        </div>
        <h1 className="cel-title">{data.basics?.full_name}</h1>
        {data.basics?.summary && <p className="cel-summary">{data.basics.summary}</p>}
        <div className="cel-actions">
          {!data.hidden_sections?.includes("projects") && <a href="#cel-work" className="cel-btn-primary" onClick={e => { e.preventDefault(); document.getElementById("cel-work")?.scrollIntoView({ behavior: "smooth" }); }}>EXPLORE SANCTUM ↓</a>}
          <button type="button" className="cel-btn-ghost" onClick={() => setReplay(r => r + 1)}>↻ Replay Ascent</button>
        </div>
      </div>
    </section>

    {!data.hidden_sections?.includes("projects") && (
      <section id="cel-work" className="cel-section">
        <div className="cel-head" data-reveal="">
          <p className="cel-eyebrow">01 · Celestial Sanctum</p>
          <h2>{data.section_titles?.projects || "Featured Orbits"}</h2>
        </div>
        <div className="cel-grid">
          {(data.projects || []).map((project, index) => (
            <AstralCard key={projectSlug(project)} project={project} index={index} basePath={basePath} LinkComponent={LinkComponent} imageMotion={data.image_motion} />
          ))}
        </div>
      </section>
    )}

    <section id="cel-about" className="cel-section">
      <div className="cel-head" data-reveal="">
        <p className="cel-eyebrow">02 · Mythos &amp; Mastery</p>
        <h2>{data.section_titles?.profile || "Origin"}</h2>
      </div>
      <div className="cel-about-grid">
        <p className="cel-lede" data-reveal="">{data.basics?.summary || data.basics?.headline}</p>
        <div className="cel-panels">
          {data.experience?.map((e, i) => <div key={i} className="cel-panel" data-reveal="" style={{ "--reveal-delay": `${i * 65}ms` }}><small>{[e.start_date, e.end_date].filter(Boolean).join(" – ")}</small><strong>{e.role}</strong><span>{e.company}</span></div>)}
          {data.skills?.map((g, i) => <div key={g.category} className="cel-panel" data-reveal="" style={{ "--reveal-delay": `${i * 65}ms` }}><small>{g.category}</small><span>{g.items.join(" · ")}</span></div>)}
        </div>
      </div>
    </section>

    {hasContact(data) && (
      <section id="cel-contact" className="cel-section cel-contact" data-reveal="">
        <p className="cel-eyebrow">03 · Summon</p>
        <h2>Ascend together.</h2>
        <div className="cel-actions">
          {safeEmail(data.basics?.email) && <a className="cel-btn-primary" href={`mailto:${data.basics.email}`}>{data.basics.email} ↗</a>}
          {safeHttpUrl(data.basics?.github) && <a className="cel-btn-ghost" href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
          {safeHttpUrl(data.basics?.linkedin) && <a className="cel-btn-ghost" href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
          {safeHttpUrl(data.basics?.website) && <a className="cel-btn-ghost" href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer">Website ↗</a>}
        </div>
      </section>
    )}
  </>;
}

export function About({ data }) {
  return <section className="cel-section cel-inner">
    <p className="cel-eyebrow">Mythos</p><h1>{data.section_titles?.profile || "Origin"}</h1>
    <p className="cel-lede">{data.basics?.summary}</p>
    <div className="cel-panels">
      {data.education?.map(e => <div key={e.institution} className="cel-panel"><small>{[e.start_year, e.end_year].filter(Boolean).join(" – ")}</small><strong>{e.institution}</strong><span>{e.degree} {e.field ? `in ${e.field}` : ""}</span></div>)}
      {data.skills?.map(g => <div key={g.category} className="cel-panel"><small>{g.category}</small><span>{g.items.join(" · ")}</span></div>)}
    </div>
  </section>;
}

export function Projects({ data, basePath = "", LinkComponent = Link }) {
  return <section className="cel-section cel-inner">
    <div className="cel-head"><p className="cel-eyebrow">Sanctum</p><h1>{data.section_titles?.projects || "Featured Orbits"}</h1></div>
    <div className="cel-grid">{(data.projects || []).map((project, index) => <AstralCard key={projectSlug(project)} project={project} index={index} basePath={basePath} LinkComponent={LinkComponent} imageMotion={data.image_motion} />)}</div>
  </section>;
}

export function ProjectDetail({ project, data, basePath = "", LinkComponent = Link }) {
  const github = safeHttpUrl(project.links?.github);
  const live = safeHttpUrl(project.links?.live);
  return <article className="cel-section cel-inner">
    <LinkComponent href={pagePath(basePath, "projects")} className="cel-btn-ghost">← Back to Sanctum</LinkComponent>
    <p className="cel-eyebrow" style={{ marginTop: "24px" }}>{[project.category, project.year].filter(Boolean).join(" · ")}</p>
    <h1>{project.title}</h1>
    <p className="cel-lede">{project.description}</p>
    {project.image && <div className="cel-detail-media"><ImageMotion source={project.image} config={{ ...data?.image_motion, ...(project.image_effect ? { effect: project.image_effect } : {}) }} label={`Play animation for ${project.title}`}><img src={project.image} alt={`Project image for ${project.title}`} /></ImageMotion></div>}
    {project.highlights?.length > 0 && <ul className="cel-detail-list">{project.highlights.map(item => <li key={item}>{item}</li>)}</ul>}
    <div className="cel-actions">{live && <a className="cel-btn-primary" href={live} target="_blank" rel="noopener noreferrer">Live project ↗</a>}{github && <a className="cel-btn-ghost" href={github} target="_blank" rel="noopener noreferrer">Source code ↗</a>}</div>
  </article>;
}

export function Contact({ data }) {
  return <section className="cel-section cel-inner cel-contact">
    <p className="cel-eyebrow">Summon</p><h1>Ascend together.</h1>
    <div className="cel-actions">
      {safeEmail(data.basics?.email) && <a className="cel-btn-primary" href={`mailto:${data.basics.email}`}>{data.basics.email} ↗</a>}
      {safeHttpUrl(data.basics?.github) && <a className="cel-btn-ghost" href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
      {safeHttpUrl(data.basics?.linkedin) && <a className="cel-btn-ghost" href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
      {safeHttpUrl(data.basics?.website) && <a className="cel-btn-ghost" href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer">Website ↗</a>}
    </div>
  </section>;
}
