"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import PortfolioMotion from "../../components/PortfolioMotion";
import ImageMotion from "../../components/ImageMotion";
import { safeEmail, safeHttpUrl } from "../../lib/portfolio-draft.mjs";

const homePath = (basePath) => basePath || "/";
const pagePath = (basePath, path) => `${basePath}/${path}`;
const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "CI";
const hasContact = (data) => Boolean(safeEmail(data.basics?.email) || [data.basics?.linkedin, data.basics?.github, data.basics?.website].some(safeHttpUrl));
export const projectSlug = (project) => project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function SpotlightCard({ children, className = "", onClick, as = "div" }) {
  const [pos, setPos] = useState({ x: 50, y: 50, active: false });
  const [pulse, setPulse] = useState(0);

  function handleMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    setPos({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  }

  function handleClick(event) {
    setPulse(p => p + 1);
    onClick?.(event);
  }

  const Tag = as;
  return (
    <Tag
      className={`ci-card ${pos.active ? "lit" : ""} ${className}`}
      style={{ "--mx": `${pos.x}%`, "--my": `${pos.y}%` }}
      onMouseMove={handleMove}
      onMouseLeave={() => setPos(p => ({ ...p, active: false }))}
      onClick={handleClick}
      type={Tag === "button" ? "button" : undefined}
    >
      {pulse > 0 && <i key={pulse} className="ci-focus-pulse" aria-hidden="true" />}
      {children}
    </Tag>
  );
}

export function PortfolioShell({ data, basePath = "", active = "home", children, LinkComponent = Link, theme = "carbon-signal", presentation = {} }) {
  const [cmdOpen, setCmdOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [secIndex, setSecIndex] = useState("01");
  const [replayKey, setReplayKey] = useState(0);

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

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(1, window.scrollY / max));
      setProgress(pct);
      setSecIndex(pct < 0.3 ? "01" : pct < 0.65 ? "02" : pct < 0.88 ? "03" : "04");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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
    <PortfolioMotion theme={theme} presentation={{ ...presentation, portfolioLayout: "carbon-index" }}>
      <div className="ci-shell" data-force-motion="true" key={replayKey}>
        <div className="ci-scroll-bar" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
        <header className="ci-topbar">
          <LinkComponent href={homePath(basePath)} className="ci-brand">
            <strong>{data.basics?.full_name || "Carbon Index"}</strong>
            <span className="ci-brand-meta"><i aria-hidden="true" />{data.basics?.headline || "SYSTEMS & VENTURES"}</span>
          </LinkComponent>

          <button type="button" className="ci-cmd-pill" onClick={() => setCmdOpen(true)}>
            <kbd>Ctrl / Cmd + K</kbd>
            <span>Jump to systems, record, stack…</span>
          </button>

          <div className="ci-top-right">
            <span className="ci-index-readout">IDX // {secIndex}</span>
            <button type="button" className="ci-replay-btn" onClick={() => setReplayKey(k => k + 1)} title="Replay entrance animation">↻</button>
            {hasContact(data) && (
              <LinkComponent href={active === "home" ? "#ci-contact" : pagePath(basePath, "contact")} onClick={e => jump(e, "ci-contact")} className="ci-connect-btn">
                CONNECT ↗
              </LinkComponent>
            )}
          </div>
        </header>

        {cmdOpen && (
          <div className="ci-cmd-backdrop" role="dialog" aria-modal="true" aria-label="Command palette" onClick={() => setCmdOpen(false)}>
            <div className="ci-cmd-modal" onClick={e => e.stopPropagation()}>
              <div className="ci-cmd-head">
                <span>COMMAND // NAVIGATION</span>
                <button type="button" onClick={() => setCmdOpen(false)}>ESC</button>
              </div>
              <div className="ci-cmd-items">
                <LinkComponent href={homePath(basePath)} onClick={() => setCmdOpen(false)}><span>00</span>Overview</LinkComponent>
                {!data.hidden_sections?.includes("projects") && <LinkComponent href={active === "home" ? "#ci-bento" : pagePath(basePath, "projects")} onClick={e => jump(e, "ci-bento")}><span>01</span>Systems &amp; Bento Index</LinkComponent>}
                <LinkComponent href={active === "home" ? "#ci-stack" : pagePath(basePath, "about")} onClick={e => jump(e, "ci-stack")}><span>02</span>Career Chronology &amp; Stack</LinkComponent>
                {hasContact(data) && <LinkComponent href={active === "home" ? "#ci-contact" : pagePath(basePath, "contact")} onClick={e => jump(e, "ci-contact")}><span>03</span>Connect</LinkComponent>}
                {(data.projects || []).slice(0, 6).map((p, i) => (
                  <LinkComponent key={projectSlug(p)} href={pagePath(basePath, `projects/${projectSlug(p)}`)} onClick={() => setCmdOpen(false)}>
                    <span>P{i + 1}</span>{p.title}
                  </LinkComponent>
                ))}
              </div>
            </div>
          </div>
        )}

        <main className="ci-main">{children}</main>
      </div>
    </PortfolioMotion>
  );
}

export function Home({ data, basePath = "", LinkComponent = Link, portrait = "" }) {
  const [selected, setSelected] = useState(null);
  const projects = data.projects || [];
  const experience = data.experience || [];
  const skills = data.skills || [];
  const education = data.education || [];
  const flatSkills = skills.flatMap(g => g.items || []);
  const portraitMotion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "load" };

  return (
    <>
      <section className="ci-hero">
        <div className="ci-hero-left">
          <p className="ci-eyebrow"><i aria-hidden="true" />{data.basics?.headline || "QUANTITATIVE SYSTEMS & ENGINEERING"}</p>
          <h1>{data.basics?.full_name || "Your Name"}</h1>
          {data.basics?.summary && <p className="ci-summary">{data.basics.summary}</p>}
          <div className="ci-hero-meta">
            <span>SYSTEMS: <strong>{String(projects.length).padStart(2, "0")}</strong></span>
            <span>TENURES: <strong>{String(experience.length).padStart(2, "0")}</strong></span>
            <span>CAPABILITIES: <strong>{String(flatSkills.length).padStart(2, "0")}</strong></span>
          </div>
        </div>

        <SpotlightCard className="ci-portrait-card">
          <div className={portrait ? "ci-portrait" : "ci-portrait ci-portrait-fallback"} data-photo-color={data.photo_color === "color" ? "color" : "bw"}>
            {portrait ? (
              <ImageMotion source={portrait} config={portraitMotion} label="Play portrait animation">
                <img src={portrait} alt={data.basics?.full_name || "Portfolio portrait"} />
              </ImageMotion>
            ) : (
              <span>{initials(data.basics?.full_name)}</span>
            )}
          </div>
          <div className="ci-portrait-caption">
            <span>00 / {initials(data.basics?.full_name)}</span>
            <span>STATUS: ACTIVE</span>
          </div>
        </SpotlightCard>
      </section>

      <section id="ci-bento" className="ci-bento">
        <SpotlightCard className="ci-span-2 ci-systems-lead">
          <div className="ci-card-kicker">01 / {data.section_titles?.projects || "SYSTEMS ARCHITECTURE"}</div>
          {projects[0] ? (
            <>
              <h2>{projects[0].title}</h2>
              {projects[0].description && <p>{projects[0].description}</p>}
              <div className="ci-pipeline">
                <span>INPUT</span><i /><span>CORE</span><i /><span>OUTPUT</span>
              </div>
              <button type="button" className="ci-inline-btn" onClick={() => setSelected(projects[0])}>INSPECT SPECIFICATION →</button>
            </>
          ) : (
            <p>Add projects to display your primary system architecture.</p>
          )}
        </SpotlightCard>

        <SpotlightCard className="ci-metric-card">
          <div className="ci-card-kicker">02 / INDEX OUTPUT</div>
          <div className="ci-big-metric">{String(projects.length + experience.length).padStart(2, "0")}</div>
          <p>Verified systems &amp; roles indexed</p>
          <svg viewBox="0 0 220 56" className="ci-spark" aria-hidden="true">
            <path d="M4 46 L42 38 L78 41 L114 26 L150 30 L184 14 L216 18" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="184" cy="14" r="3.5" className="ci-spark-dot" />
          </svg>
        </SpotlightCard>

        <SpotlightCard className="ci-timeline-card">
          <div className="ci-card-kicker">03 / CAREER CHRONOLOGY</div>
          <div className="ci-timeline">
            {experience.slice(0, 4).map((e, i) => (
              <div key={i} className="ci-trow">
                <small>{String(i + 1).padStart(2, "0")}</small>
                <div><strong>{e.role}</strong><span>{e.company}</span></div>
              </div>
            ))}
            {experience.length === 0 && <p>Add experience entries in Studio.</p>}
          </div>
        </SpotlightCard>

        {projects.slice(1).map((project, index) => (
          <SpotlightCard key={projectSlug(project)} as="button" className="ci-proj-tile" onClick={() => setSelected(project)}>
            <div className="ci-card-kicker">{String(index + 4).padStart(2, "0")} / {(project.category || "BUILD").toUpperCase()}</div>
            <h3>{project.title}</h3>
            {project.description && <p>{project.description}</p>}
            {project.tech_stack?.length > 0 && (
              <div className="ci-tags">{project.tech_stack.slice(0, 3).map(t => <span key={t}>{t}</span>)}</div>
            )}
            <span className="ci-tile-cta">INSPECT →</span>
          </SpotlightCard>
        ))}
      </section>

      <section id="ci-stack" className="ci-bottom-grid" data-reveal="">
        <SpotlightCard className="ci-stack-card">
          <div className="ci-card-kicker">CORE STACK &amp; CAPABILITIES</div>
          <div className="ci-tags large">
            {flatSkills.slice(0, 24).map(skill => <span key={skill}>{skill}</span>)}
          </div>
        </SpotlightCard>

        <SpotlightCard className="ci-stack-card">
          <div className="ci-card-kicker">CREDENTIALS &amp; HONORS</div>
          <div className="ci-timeline">
            {education.map((edu, i) => (
              <div key={`e-${i}`} className="ci-trow">
                <small>{edu.end_year || "EDU"}</small>
                <div><strong>{edu.institution}</strong><span>{[edu.degree, edu.field].filter(Boolean).join(" · ")}</span></div>
              </div>
            ))}
            {(data.achievements || []).slice(0, 3).map((ach, i) => (
              <div key={`a-${i}`} className="ci-trow">
                <small>IP</small>
                <div><strong>{typeof ach === "string" ? ach : ach.title}</strong></div>
              </div>
            ))}
          </div>
        </SpotlightCard>
      </section>

      {hasContact(data) && (
        <section id="ci-contact" className="ci-contact" data-reveal="">
          <p className="ci-eyebrow"><i aria-hidden="true" />DIRECT CHANNEL</p>
          <h2>Establish contact.</h2>
          <div className="ci-contact-actions">
            {safeEmail(data.basics?.email) && <a href={`mailto:${data.basics.email}`} className="ci-connect-btn big">{data.basics.email} ↗</a>}
            {safeHttpUrl(data.basics?.github) && <a href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer" className="ci-ghost-btn">GitHub ↗</a>}
            {safeHttpUrl(data.basics?.linkedin) && <a href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer" className="ci-ghost-btn">LinkedIn ↗</a>}
            {safeHttpUrl(data.basics?.website) && <a href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer" className="ci-ghost-btn">Website ↗</a>}
          </div>
        </section>
      )}

      {selected && (
        <div className="ci-drawer-backdrop" role="dialog" aria-modal="true" aria-label={selected.title} onClick={() => setSelected(null)}>
          <div className="ci-drawer" onClick={e => e.stopPropagation()}>
            <div className="ci-cmd-head">
              <span>SPEC // {(selected.category || "SYSTEM").toUpperCase()}</span>
              <button type="button" onClick={() => setSelected(null)}>CLOSE [ESC]</button>
            </div>
            <h2>{selected.title}</h2>
            {selected.description && <p>{selected.description}</p>}
            {selected.highlights?.length > 0 && (
              <ul className="ci-drawer-list">{selected.highlights.map(h => <li key={h}>{h}</li>)}</ul>
            )}
            {selected.tech_stack?.length > 0 && (
              <div className="ci-tags">{selected.tech_stack.map(t => <span key={t}>{t}</span>)}</div>
            )}
            <div className="ci-contact-actions" style={{ marginTop: "24px" }}>
              <LinkComponent href={pagePath(basePath, `projects/${projectSlug(selected)}`)} className="ci-connect-btn big" onClick={() => setSelected(null)}>
                Open full page →
              </LinkComponent>
              {safeHttpUrl(selected.links?.live) && <a href={safeHttpUrl(selected.links.live)} target="_blank" rel="noopener noreferrer" className="ci-ghost-btn">Live ↗</a>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function About({ data }) {
  return (
    <section className="ci-inner">
      <p className="ci-eyebrow"><i aria-hidden="true" />PROFILE</p>
      <h1>{data.section_titles?.profile || "Architecture & Record"}</h1>
      {data.basics?.summary && <p className="ci-summary">{data.basics.summary}</p>}
      <div className="ci-bottom-grid" style={{ marginTop: "28px" }}>
        <SpotlightCard className="ci-stack-card">
          <div className="ci-card-kicker">EXPERIENCE</div>
          <div className="ci-timeline">
            {(data.experience || []).map((e, i) => (
              <div key={i} className="ci-trow"><small>{String(i + 1).padStart(2, "0")}</small><div><strong>{e.role}</strong><span>{e.company}</span></div></div>
            ))}
          </div>
        </SpotlightCard>
        <SpotlightCard className="ci-stack-card">
          <div className="ci-card-kicker">EDUCATION</div>
          <div className="ci-timeline">
            {(data.education || []).map((e, i) => (
              <div key={i} className="ci-trow"><small>{e.end_year || "EDU"}</small><div><strong>{e.institution}</strong><span>{[e.degree, e.field].filter(Boolean).join(" · ")}</span></div></div>
            ))}
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}

export function Projects({ data, basePath = "", LinkComponent = Link }) {
  return (
    <section className="ci-inner">
      <p className="ci-eyebrow"><i aria-hidden="true" />INDEX</p>
      <h1>{data.section_titles?.projects || "Systems"}</h1>
      <div className="ci-bento" style={{ marginTop: "28px" }}>
        {(data.projects || []).map((project, index) => (
          <LinkComponent key={projectSlug(project)} href={pagePath(basePath, `projects/${projectSlug(project)}`)} className="ci-card ci-proj-tile">
            <div className="ci-card-kicker">{String(index + 1).padStart(2, "0")} / {(project.category || "BUILD").toUpperCase()}</div>
            <h3>{project.title}</h3>
            {project.description && <p>{project.description}</p>}
            <span className="ci-tile-cta">OPEN →</span>
          </LinkComponent>
        ))}
      </div>
    </section>
  );
}

export function ProjectDetail({ project, data, basePath = "", LinkComponent = Link }) {
  const github = safeHttpUrl(project.links?.github);
  const live = safeHttpUrl(project.links?.live);
  return (
    <article className="ci-inner">
      <LinkComponent href={pagePath(basePath, "projects")} className="ci-ghost-btn">← All systems</LinkComponent>
      <p className="ci-eyebrow" style={{ marginTop: "24px" }}><i aria-hidden="true" />{[project.category, project.year].filter(Boolean).join(" // ") || "SYSTEM"}</p>
      <h1>{project.title}</h1>
      {project.description && <p className="ci-summary">{project.description}</p>}
      {project.image && (
        <div className="ci-detail-media">
          <ImageMotion source={project.image} config={{ ...data?.image_motion, ...(project.image_effect ? { effect: project.image_effect } : {}) }} label={`Play animation for ${project.title}`}>
            <img src={project.image} alt={`Project visual for ${project.title}`} />
          </ImageMotion>
        </div>
      )}
      {project.highlights?.length > 0 && <ul className="ci-drawer-list">{project.highlights.map(h => <li key={h}>{h}</li>)}</ul>}
      {project.tech_stack?.length > 0 && <div className="ci-tags" style={{ marginTop: "18px" }}>{project.tech_stack.map(t => <span key={t}>{t}</span>)}</div>}
      <div className="ci-contact-actions" style={{ marginTop: "26px" }}>
        {live && <a href={live} target="_blank" rel="noopener noreferrer" className="ci-connect-btn big">Live system ↗</a>}
        {github && <a href={github} target="_blank" rel="noopener noreferrer" className="ci-ghost-btn">Source code ↗</a>}
      </div>
    </article>
  );
}

export function Contact({ data }) {
  return (
    <section className="ci-inner ci-contact">
      <p className="ci-eyebrow"><i aria-hidden="true" />CHANNEL</p>
      <h1>Establish contact.</h1>
      <div className="ci-contact-actions">
        {safeEmail(data.basics?.email) && <a href={`mailto:${data.basics.email}`} className="ci-connect-btn big">{data.basics.email} ↗</a>}
        {safeHttpUrl(data.basics?.github) && <a href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer" className="ci-ghost-btn">GitHub ↗</a>}
        {safeHttpUrl(data.basics?.linkedin) && <a href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer" className="ci-ghost-btn">LinkedIn ↗</a>}
        {safeHttpUrl(data.basics?.website) && <a href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer" className="ci-ghost-btn">Website ↗</a>}
      </div>
    </section>
  );
}
