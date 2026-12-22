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

function CountUp({ value, suffix = "", delay = 0 }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(0);
  const target = Math.max(0, Number(value) || 0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const force = Boolean(el.closest('[data-force-motion="true"]'));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced && !force) {
      setDisplay(target);
      return;
    }

    let raf = 0;
    let active = true;
    const run = () => {
      const start = performance.now() + delay;
      const dur = 880;
      const tick = now => {
        if (!active) return;
        if (now < start) {
          raf = requestAnimationFrame(tick);
          return;
        }
        const t = Math.min(1, (now - start) / dur);
        setDisplay(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1 && active) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver === "undefined") {
      run();
      return () => { active = false; cancelAnimationFrame(raf); };
    }

    const observer = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      observer.disconnect();
      run();
    }, { threshold: 0.15 });
    observer.observe(el);
    return () => { active = false; observer.disconnect(); cancelAnimationFrame(raf); };
  }, [target, delay]);

  return <strong ref={ref} className="bg-metric-value">{display}<span>{suffix}</span></strong>;
}

export function PortfolioShell({ data, basePath = "", active = "home", children, LinkComponent = Link, theme = "cobalt", presentation = {} }) {
  const [scrolled, setScrolled] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function jumpTo(event, id) {
    if (active !== "home") return;
    const el = document.getElementById(id);
    if (!el) return;
    event.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <PortfolioMotion theme={theme} presentation={{ ...presentation, portfolioLayout: "bento-grid" }}>
      <div className="bg-shell" data-force-motion="true" key={replayKey}>
        <div className="bg-nav-wrap" data-scrolled={scrolled ? "true" : "false"}>
          <header className="bg-nav">
            <button type="button" className="bg-logo" aria-label="Scroll to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              {initials(data.basics?.full_name)}
            </button>
            <nav className="bg-nav-links" aria-label="Main navigation">
              {!data.hidden_sections?.includes("projects") && <LinkComponent href={active === "home" ? "#bg-work" : pagePath(basePath, "projects")} onClick={e => jumpTo(e, "bg-work")}>Work</LinkComponent>}
              <LinkComponent href={active === "home" ? "#bg-about" : pagePath(basePath, "about")} onClick={e => jumpTo(e, "bg-about")}>About</LinkComponent>
              <LinkComponent href={active === "home" ? "#bg-stack" : pagePath(basePath, "about")} onClick={e => jumpTo(e, "bg-stack")}>Stack</LinkComponent>
              {hasContact(data) && <LinkComponent href={active === "home" ? "#bg-contact" : pagePath(basePath, "contact")} onClick={e => jumpTo(e, "bg-contact")}>Contact</LinkComponent>}
            </nav>
            <button type="button" className="bg-replay-pill" title="Replay wave animation" onClick={() => setReplayKey(k => k + 1)}>↻</button>
            {hasContact(data) && (
              <LinkComponent href={active === "home" ? "#bg-contact" : pagePath(basePath, "contact")} className="bg-talk" onClick={e => jumpTo(e, "bg-contact")}>
                Let&apos;s talk →
              </LinkComponent>
            )}
          </header>
        </div>
        <main>{children}</main>
      </div>
    </PortfolioMotion>
  );
}

function BentoProjects({ data, basePath, LinkComponent }) {
  if (!data.projects?.length) return <p className="tpl-empty">No projects have been added yet.</p>;
  return <div className="bg-projects">
    {data.projects.map((project, index) => {
      const motion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "parallax", ...(project.image_effect ? { effect: project.image_effect } : {}) };
      const waveDelay = `${180 + Math.min(index, 7) * 85}ms`;
      return (
        <LinkComponent
          key={projectSlug(project)}
          href={pagePath(basePath, `projects/${projectSlug(project)}`)}
          className="bg-project"
          data-reveal=""
          style={{ "--reveal-delay": `${Math.min(index, 6) * 75}ms`, "--bg-wave-delay": waveDelay }}
        >
          <div className="bg-project-media">
            <ImageMotion source={project.image} config={motion} index={index} label={`Play animation for ${project.title}`}>
              {project.image ? <img src={project.image} alt={`Project image for ${project.title}`} /> : <div className="bg-project-fallback" aria-hidden="true">{String(index + 1).padStart(2, "0")}</div>}
            </ImageMotion>
            <span className="bg-project-arrow" aria-hidden="true">↗</span>
          </div>
          <div className="bg-project-body">
            {(project.category || project.year) && <p className="bg-project-meta">{[project.category, project.year].filter(Boolean).join(" / ")}</p>}
            <h3>{project.title}</h3>
            {project.description && <p className="bg-project-desc">{project.description}</p>}
            {project.tech_stack?.length > 0 && <div className="bg-project-tech">{project.tech_stack.slice(0, 4).map(t => <span key={t}>{t}</span>)}</div>}
          </div>
        </LinkComponent>
      );
    })}
  </div>;
}

export function Home({ data, basePath = "", LinkComponent = Link, portrait = "" }) {
  const skillCount = (data.skills || []).reduce((sum, g) => sum + (g.items?.length || 0), 0);
  const portraitMotion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "parallax" };
  return <>
    <section id="bg-about" className="bg-section bg-hero">
      <div className="bg-card bg-headline" data-reveal="" style={{ "--reveal-delay": "0ms", "--bg-wave-delay": "0ms" }}>
        {data.basics?.location && (
          <button type="button" className="bg-badge" onClick={() => document.getElementById("bg-contact")?.scrollIntoView({ behavior: "smooth" })}>
            <span className="bg-badge-dot" aria-hidden="true" />
            <span>{data.basics.location}</span>
          </button>
        )}
        <h1>{data.basics?.full_name}<span className="tpl-dot">.</span></h1>
        {data.basics?.headline && <p className="bg-role">{data.basics.headline}</p>}
        {data.basics?.summary && <p className="bg-summary">{data.basics.summary}</p>}
        <div className="bg-cta-row">
          {!data.hidden_sections?.includes("projects") && <a href="#bg-work" className="bg-btn bg-btn-primary" onClick={e => { e.preventDefault(); document.getElementById("bg-work")?.scrollIntoView({ behavior: "smooth" }); }}>Explore Projects →</a>}
          {hasContact(data) && <a href="#bg-contact" className="bg-btn bg-btn-ghost" onClick={e => { e.preventDefault(); document.getElementById("bg-contact")?.scrollIntoView({ behavior: "smooth" }); }}>Get in touch</a>}
        </div>
      </div>

      <div className="bg-card bg-portrait-card" data-reveal="" style={{ "--reveal-delay": "80ms", "--bg-wave-delay": "95ms" }}>
        <div className={portrait ? "bg-portrait-image" : "bg-portrait-fallback"} data-photo-color={data.photo_color === "color" ? "color" : "bw"}>
          {portrait ? (
            <ImageMotion source={portrait} config={portraitMotion} label="Play portrait animation">
              <img src={portrait} alt={data.basics?.full_name || "Portfolio portrait"} />
            </ImageMotion>
          ) : initials(data.basics?.full_name)}
        </div>
        <p className="bg-portrait-caption"><span className="bg-live-dot" aria-hidden="true" />{data.basics?.full_name}</p>
      </div>

      <div id="bg-stack" className="bg-card bg-metrics" data-reveal="" style={{ "--reveal-delay": "160ms", "--bg-wave-delay": "190ms" }}>
        <p className="bg-metrics-kicker">Snapshot</p>
        <div className="bg-metrics-grid">
          <div><CountUp value={data.projects?.length || 0} suffix="+" delay={120} /><span className="bg-metric-label">Projects</span></div>
          <div><CountUp value={data.experience?.length || 0} suffix="+" delay={240} /><span className="bg-metric-label">Roles</span></div>
          {skillCount > 0 && <div><CountUp value={skillCount} suffix="+" delay={360} /><span className="bg-metric-label">Skills</span></div>}
        </div>
        {data.skills?.length > 0 && (
          <div className="bg-skills">
            {data.skills.slice(0, 3).map(group => (
              <div key={group.category} className="bg-skill-group">
                <span>{group.category}</span>
                <div>{group.items.slice(0, 6).map(item => <em key={item}>{item}</em>)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>

    {!data.hidden_sections?.includes("projects") && (
      <section id="bg-work" className="bg-section bg-projects-section">
        <div className="bg-section-head" data-reveal="">
          <p className="bg-eyebrow">01 / Selected Work</p>
          <h2>{data.section_titles?.projects || "Featured Projects"}<span className="tpl-dot">.</span></h2>
          <span className="bg-count">{String(data.projects?.length || 0).padStart(2, "0")} items</span>
        </div>
        <BentoProjects data={data} basePath={basePath} LinkComponent={LinkComponent} />
      </section>
    )}

    <section className="bg-section bg-lower">
      {(data.experience?.length > 0 || data.education?.length > 0) && (
        <div className="bg-card bg-experience" data-reveal="" style={{ "--bg-wave-delay": "120ms" }}>
          <p className="bg-eyebrow">02 / Background</p>
          <h2>{data.section_titles?.experience || "Experience"}</h2>
          {data.experience?.map((entry, idx) => (
            <div key={idx} className="bg-exp">
              <p className="bg-exp-date">{[entry.start_date, entry.end_date].filter(Boolean).join(" – ")}</p>
              <div>
                <h3>{entry.role}{entry.company ? ` · ${entry.company}` : ""}</h3>
                {entry.highlights?.length > 0 && <ul>{entry.highlights.map((h, i) => <li key={i}>{h}</li>)}</ul>}
              </div>
            </div>
          ))}
          {data.education?.length > 0 && (
            <div className="bg-education">
              {data.education.map(edu => <p key={edu.institution}><strong>{edu.institution}</strong> — {edu.degree} {edu.field ? `in ${edu.field}` : ""}</p>)}
            </div>
          )}
        </div>
      )}

      {hasContact(data) && (
        <div id="bg-contact" className="bg-card bg-contact" data-reveal="" style={{ "--reveal-delay": "90ms", "--bg-wave-delay": "220ms" }}>
          <p className="bg-eyebrow">03 / Contact</p>
          <h2>Let&apos;s build something together<span className="tpl-dot">.</span></h2>
          <div className="bg-contact-links">
            {safeEmail(data.basics?.email) && <a className="bg-contact-link" href={`mailto:${data.basics.email}`}><span>Email</span><small>{data.basics.email}</small></a>}
            {safeHttpUrl(data.basics?.github) && <a className="bg-contact-link" href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer"><span>GitHub</span><small>↗</small></a>}
            {safeHttpUrl(data.basics?.linkedin) && <a className="bg-contact-link" href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer"><span>LinkedIn</span><small>↗</small></a>}
            {safeHttpUrl(data.basics?.website) && <a className="bg-contact-link" href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer"><span>Website</span><small>↗</small></a>}
          </div>
        </div>
      )}
    </section>
  </>;
}

export function About({ data }) {
  return <section className="bg-section bg-page">
    <div className="bg-card bg-page-card" style={{ "--bg-wave-delay": "0ms" }}>
      <p className="bg-eyebrow">About</p>
      <h1>{data.section_titles?.profile || "About"}<span className="tpl-dot">.</span></h1>
      <p className="bg-summary">{data.basics?.summary}</p>
      {data.skills?.map(group => <p key={group.category} className="bg-skill-line"><strong>{group.category}:</strong> {group.items.join(" / ")}</p>)}
      {data.education?.map(edu => <p key={edu.institution} className="bg-skill-line"><strong>{edu.institution}:</strong> {edu.degree} {edu.field ? `in ${edu.field}` : ""}</p>)}
    </div>
  </section>;
}

export function Projects({ data, basePath = "", LinkComponent = Link }) {
  return <section className="bg-section bg-page">
    <div className="bg-section-head"><p className="bg-eyebrow">Selected Work</p><h2>{data.section_titles?.projects || "Projects"}<span className="tpl-dot">.</span></h2></div>
    <BentoProjects data={data} basePath={basePath} LinkComponent={LinkComponent} />
  </section>;
}

export function ProjectDetail({ project, data, basePath = "", LinkComponent = Link }) {
  const github = safeHttpUrl(project.links?.github);
  const live = safeHttpUrl(project.links?.live);
  return <article className="bg-section bg-page">
    <div className="bg-card bg-page-card" style={{ "--bg-wave-delay": "0ms" }}>
      <LinkComponent href={pagePath(basePath, "projects")} className="bg-back">← Back to work</LinkComponent>
      <p className="bg-eyebrow">{[project.category, project.year].filter(Boolean).join(" / ")}</p>
      <h1>{project.title}<span className="tpl-dot">.</span></h1>
      <p className="bg-summary">{project.description}</p>
      {project.image && <div className="bg-detail-media"><ImageMotion source={project.image} config={{ ...data?.image_motion, ...(project.image_effect ? { effect: project.image_effect } : {}) }} label={`Play animation for ${project.title}`}><img src={project.image} alt={`Project image for ${project.title}`} /></ImageMotion></div>}
      {project.highlights?.length > 0 && <ul className="bg-detail-list">{project.highlights.map(item => <li key={item}>{item}</li>)}</ul>}
      <div className="bg-cta-row">
        {live && <a className="bg-btn bg-btn-primary" href={live} target="_blank" rel="noopener noreferrer">Live project ↗</a>}
        {github && <a className="bg-btn bg-btn-ghost" href={github} target="_blank" rel="noopener noreferrer">Source code ↗</a>}
      </div>
    </div>
  </article>;
}

export function Contact({ data }) {
  return <section className="bg-section bg-page">
    <div className="bg-card bg-contact bg-page-card" style={{ "--bg-wave-delay": "0ms" }}>
      <p className="bg-eyebrow">Contact</p>
      <h1>Get in touch<span className="tpl-dot">.</span></h1>
      <div className="bg-contact-links">
        {safeEmail(data.basics?.email) && <a className="bg-contact-link" href={`mailto:${data.basics.email}`}><span>Email</span><small>{data.basics.email}</small></a>}
        {safeHttpUrl(data.basics?.github) && <a className="bg-contact-link" href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer"><span>GitHub</span><small>↗</small></a>}
        {safeHttpUrl(data.basics?.linkedin) && <a className="bg-contact-link" href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer"><span>LinkedIn</span><small>↗</small></a>}
        {safeHttpUrl(data.basics?.website) && <a className="bg-contact-link" href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer"><span>Website</span><small>↗</small></a>}
      </div>
    </div>
  </section>;
}
