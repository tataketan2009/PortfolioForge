"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import PortfolioMotion from "../../components/PortfolioMotion";
import ImageMotion from "../../components/ImageMotion";
import { safeEmail, safeHttpUrl } from "../../lib/portfolio-draft.mjs";

const homePath = (basePath) => basePath || "/";
const pagePath = (basePath, path) => `${basePath}/${path}`;
const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "RD";
const hasContact = (data) => Boolean(safeEmail(data.basics?.email) || [data.basics?.linkedin, data.basics?.github, data.basics?.website].some(safeHttpUrl));
export const projectSlug = (project) => project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const SECTIONS = [
  ["rd-intro", "01 / INTRO"],
  ["rd-dossier", "02 / SYSTEMS"],
  ["rd-record", "03 / RECORD"],
  ["rd-contact", "04 / INQUIRE"],
];

export function PortfolioShell({ data, basePath = "", active = "home", children, LinkComponent = Link, theme = "dossier-alabaster", presentation = {} }) {
  const [progress, setProgress] = useState(0);
  const [activeSec, setActiveSec] = useState("rd-intro");
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(1, window.scrollY / max));
      setProgress(pct);
      let current = "rd-intro";
      for (const [id] of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.42) {
          current = id;
        }
      }
      setActiveSec(current);
    };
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
    <PortfolioMotion theme={theme} presentation={{ ...presentation, portfolioLayout: "research-dossier" }}>
      <div className="rd-shell" data-force-motion="true" key={replayKey}>
        <div className="rd-progress-line" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
        <header className="rd-topbar">
          <LinkComponent href={homePath(basePath)} className="rd-brand">
            <strong>{data.basics?.full_name || "Research Dossier"}</strong>
            <span className="rd-status"><i aria-hidden="true" />INDEX // ACTIVE</span>
          </LinkComponent>
          <nav className="rd-nav" aria-label="Dossier sections">
            {!data.hidden_sections?.includes("projects") && (
              <LinkComponent href={active === "home" ? "#rd-dossier" : pagePath(basePath, "projects")} onClick={e => jump(e, "rd-dossier")}>01 / SYSTEMS</LinkComponent>
            )}
            <LinkComponent href={active === "home" ? "#rd-record" : pagePath(basePath, "about")} onClick={e => jump(e, "rd-record")}>02 / RECORD</LinkComponent>
            {hasContact(data) && (
              <LinkComponent href={active === "home" ? "#rd-contact" : pagePath(basePath, "contact")} onClick={e => jump(e, "rd-contact")}>03 / INQUIRE</LinkComponent>
            )}
          </nav>
          <div className="rd-top-actions">
            <button type="button" className="rd-replay" onClick={() => setReplayKey(k => k + 1)} title="Replay entrance animation">↻ REPLAY</button>
            {hasContact(data) && (
              <LinkComponent href={active === "home" ? "#rd-contact" : pagePath(basePath, "contact")} onClick={e => jump(e, "rd-contact")} className="rd-inquire-btn">
                <span>CONTACT // INQUIRE</span>
              </LinkComponent>
            )}
          </div>
        </header>

        <aside className="rd-index-rail" aria-hidden="true">
          <span className="rd-crosshair" />
          <div className="rd-rail-labels">
            {SECTIONS.map(([id, label]) => (
              <span key={id} className={activeSec === id ? "active" : ""}>{label}</span>
            ))}
          </div>
          <span className="rd-rail-pct">{String(Math.round(progress * 100)).padStart(2, "0")}%</span>
          <span className="rd-crosshair" />
        </aside>

        <main className="rd-main">{children}</main>

        <footer className="rd-footer">
          <span>{data.basics?.full_name || "Portfolio"} — {data.basics?.headline || "Research & Systems"}</span>
          <span>REF // {initials(data.basics?.full_name)}-MONOGRAPH</span>
        </footer>
      </div>
    </PortfolioMotion>
  );
}

function CountStat({ value, label, delay = 0 }) {
  const [shown, setShown] = useState(0);
  const target = Math.max(0, Number(value) || 0);

  useEffect(() => {
    let raf = 0;
    let active = true;
    const start = performance.now() + delay;
    const duration = 900;
    const tick = (now) => {
      if (!active) return;
      if (now < start) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(eased * target));
      if (t < 1 && active) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { active = false; cancelAnimationFrame(raf); };
  }, [target, delay]);

  return (
    <div className="rd-stat">
      <strong>{String(shown).padStart(2, "0")}</strong>
      <span>{label}</span>
    </div>
  );
}

export function Home({ data, basePath = "", LinkComponent = Link, portrait = "" }) {
  const [expanded, setExpanded] = useState(null);
  const projects = data.projects || [];
  const experience = data.experience || [];
  const education = data.education || [];
  const skills = data.skills || [];
  const skillCount = skills.reduce((sum, g) => sum + (g.items?.length || 0), 0);
  const portraitMotion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "load" };

  return (
    <>
      <section id="rd-intro" className="rd-hero">
        <div className="rd-hero-head">
          <p className="rd-kicker">00 / MONOGRAPH</p>
          <h1 className="rd-display-name">{data.basics?.full_name || "Your Name"}</h1>
          <p className="rd-headline">{data.basics?.headline || "Principal Engineer & Systems Researcher"}</p>
          {data.basics?.summary && <p className="rd-summary">{data.basics.summary}</p>}
        </div>
        <div className="rd-rule-draw" aria-hidden="true" />
      </section>

      <section className="rd-tricol">
        <div className="rd-col rd-col-metrics">
          <p className="rd-kicker">01 / PROFILE METRICS</p>
          <div className="rd-stats-grid">
            <CountStat value={projects.length} label="SELECTED SYSTEMS" delay={120} />
            <CountStat value={experience.length} label="ROLES & TENURES" delay={240} />
            <CountStat value={skillCount} label="TECHNICAL DOMAINS" delay={360} />
            <CountStat value={education.length} label="CREDENTIALS" delay={480} />
          </div>
          {data.achievements?.length > 0 && (
            <div className="rd-brief">
              <p className="rd-kicker">NOTE</p>
              <p>{typeof data.achievements[0] === "string" ? data.achievements[0] : data.achievements[0].title}</p>
            </div>
          )}
        </div>

        <div className="rd-col rd-col-portrait">
          <figure className="rd-portrait-frame">
            <i className="rd-tick tl" aria-hidden="true" />
            <i className="rd-tick tr" aria-hidden="true" />
            <i className="rd-tick bl" aria-hidden="true" />
            <i className="rd-tick br" aria-hidden="true" />
            <div className={portrait ? "rd-portrait" : "rd-portrait rd-portrait-fallback"} data-photo-color={data.photo_color === "color" ? "color" : "bw"}>
              {portrait ? (
                <ImageMotion source={portrait} config={portraitMotion} label="Play portrait animation">
                  <img src={portrait} alt={data.basics?.full_name || "Portfolio portrait"} />
                </ImageMotion>
              ) : (
                <span>{initials(data.basics?.full_name)}</span>
              )}
            </div>
            <figcaption>REF-01 // PORTRAIT · {initials(data.basics?.full_name)}</figcaption>
          </figure>
        </div>

        <div id="rd-dossier" className="rd-col rd-col-dossier">
          <div className="rd-dossier-head">
            <p className="rd-kicker">02 / {data.section_titles?.projects || "SELECTED DOSSIER"}</p>
            <span>{projects.length} ENTRIES</span>
          </div>
          {projects.length === 0 ? (
            <p className="rd-empty">Add projects in the editor to populate your dossier table.</p>
          ) : (
            <div className="rd-dossier-table">
              {projects.map((project, index) => {
                const slug = projectSlug(project);
                const isOpen = expanded === slug;
                return (
                  <div key={slug} className={`rd-dossier-item ${isOpen ? "open" : ""}`}>
                    <button
                      type="button"
                      className="rd-dossier-row"
                      aria-expanded={isOpen}
                      onClick={() => setExpanded(isOpen ? null : slug)}
                    >
                      <span className="rd-row-title">
                        <strong>PROJ // {project.title.toUpperCase()}</strong>
                        <small>{project.category || "SYSTEM ARCHITECTURE"}</small>
                      </span>
                      <span className="rd-row-meta">{project.year ? `// ${project.year}` : "ACTIVE"}</span>
                      <span className="rd-row-action">{isOpen ? "− CLOSE" : "→ INSPECT"}</span>
                    </button>
                    {isOpen && (
                      <div className="rd-dossier-drawer">
                        {project.description && <p>{project.description}</p>}
                        {project.tech_stack?.length > 0 && (
                          <div className="rd-chips">
                            {project.tech_stack.slice(0, 6).map(tech => <span key={tech}>{tech}</span>)}
                          </div>
                        )}
                        <div className="rd-drawer-actions">
                          <LinkComponent href={pagePath(basePath, `projects/${slug}`)} className="rd-link-sweep">
                            <span>OPEN FULL MONOGRAPH →</span>
                          </LinkComponent>
                          {safeHttpUrl(project.links?.live) && (
                            <a href={safeHttpUrl(project.links.live)} target="_blank" rel="noopener noreferrer" className="rd-link-plain">LIVE ↗</a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section id="rd-record" className="rd-record" data-reveal="">
        <div className="rd-record-col">
          <p className="rd-kicker">03 / {data.section_titles?.experience || "CAREER RECORD"}</p>
          {experience.length > 0 ? (
            <div className="rd-ledger">
              {experience.map((item, i) => (
                <div key={i} className="rd-ledger-row">
                  <small>{[item.start_date, item.end_date].filter(Boolean).join(" – ") || String(i + 1).padStart(2, "0")}</small>
                  <div>
                    <strong>{item.role}</strong>
                    <span>{item.company}</span>
                    {item.description && <p>{item.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rd-empty">Experience entries appear here once added.</p>
          )}
        </div>

        <div className="rd-record-col">
          <p className="rd-kicker">04 / {data.section_titles?.skills || "METHODOLOGY & STACK"}</p>
          {skills.length > 0 && (
            <div className="rd-ledger">
              {skills.map(group => (
                <div key={group.category} className="rd-ledger-row">
                  <small>{group.category.toUpperCase()}</small>
                  <div className="rd-chips">
                    {group.items.map(item => <span key={item}>{item}</span>)}
                  </div>
                </div>
              ))}
            </div>
          )}
          {education.length > 0 && (
            <div className="rd-edu-block">
              <p className="rd-kicker">EDUCATION</p>
              {education.map((edu, i) => (
                <div key={i} className="rd-ledger-row">
                  <small>{[edu.start_year, edu.end_year].filter(Boolean).join(" – ")}</small>
                  <div>
                    <strong>{edu.institution}</strong>
                    <span>{[edu.degree, edu.field].filter(Boolean).join(" — ")}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {hasContact(data) && (
        <section id="rd-contact" className="rd-contact">
          <p className="rd-kicker">05 / CORRESPONDENCE</p>
          <h2>Initiate inquiry.</h2>
          <div className="rd-contact-actions">
            {safeEmail(data.basics?.email) && <a href={`mailto:${data.basics.email}`} className="rd-inquire-btn"><span>{data.basics.email} ↗</span></a>}
            {safeHttpUrl(data.basics?.github) && <a href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer" className="rd-link-sweep"><span>GITHUB ↗</span></a>}
            {safeHttpUrl(data.basics?.linkedin) && <a href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer" className="rd-link-sweep"><span>LINKEDIN ↗</span></a>}
            {safeHttpUrl(data.basics?.website) && <a href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer" className="rd-link-sweep"><span>WEBSITE ↗</span></a>}
          </div>
        </section>
      )}
    </>
  );
}

export function About({ data }) {
  return (
    <section className="rd-inner">
      <p className="rd-kicker">MONOGRAPH / PROFILE</p>
      <h1 className="rd-display-name small">{data.section_titles?.profile || "Curriculum & Record"}</h1>
      {data.basics?.summary && <p className="rd-summary">{data.basics.summary}</p>}
      <div className="rd-record">
        <div className="rd-record-col">
          <p className="rd-kicker">EXPERIENCE</p>
          <div className="rd-ledger">
            {(data.experience || []).map((e, i) => (
              <div key={i} className="rd-ledger-row">
                <small>{[e.start_date, e.end_date].filter(Boolean).join(" – ")}</small>
                <div><strong>{e.role}</strong><span>{e.company}</span></div>
              </div>
            ))}
          </div>
        </div>
        <div className="rd-record-col">
          <p className="rd-kicker">EDUCATION</p>
          <div className="rd-ledger">
            {(data.education || []).map((e, i) => (
              <div key={i} className="rd-ledger-row">
                <small>{[e.start_year, e.end_year].filter(Boolean).join(" – ")}</small>
                <div><strong>{e.institution}</strong><span>{[e.degree, e.field].filter(Boolean).join(" — ")}</span></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Projects({ data, basePath = "", LinkComponent = Link }) {
  return (
    <section className="rd-inner">
      <p className="rd-kicker">02 / ARCHIVE</p>
      <h1 className="rd-display-name small">{data.section_titles?.projects || "Selected Dossier"}</h1>
      <div className="rd-dossier-table">
        {(data.projects || []).map(project => {
          const slug = projectSlug(project);
          return (
            <LinkComponent key={slug} href={pagePath(basePath, `projects/${slug}`)} className="rd-dossier-row">
              <span className="rd-row-title"><strong>PROJ // {project.title.toUpperCase()}</strong><small>{project.category || "SYSTEM"}</small></span>
              <span className="rd-row-meta">{project.year || "ACTIVE"}</span>
              <span className="rd-row-action">→ MONOGRAPH</span>
            </LinkComponent>
          );
        })}
      </div>
    </section>
  );
}

export function ProjectDetail({ project, data, basePath = "", LinkComponent = Link }) {
  const github = safeHttpUrl(project.links?.github);
  const live = safeHttpUrl(project.links?.live);
  return (
    <article className="rd-inner">
      <LinkComponent href={pagePath(basePath, "projects")} className="rd-link-plain">← Back to Dossier</LinkComponent>
      <p className="rd-kicker" style={{ marginTop: "24px" }}>{[project.category, project.year].filter(Boolean).join(" // ") || "SYSTEM MONOGRAPH"}</p>
      <h1 className="rd-display-name small">{project.title}</h1>
      {project.description && <p className="rd-summary">{project.description}</p>}
      {project.image && (
        <div className="rd-detail-media">
          <ImageMotion source={project.image} config={{ ...data?.image_motion, ...(project.image_effect ? { effect: project.image_effect } : {}) }} label={`Play animation for ${project.title}`}>
            <img src={project.image} alt={`Project visual for ${project.title}`} />
          </ImageMotion>
        </div>
      )}
      {project.highlights?.length > 0 && (
        <ul className="rd-detail-list">{project.highlights.map(item => <li key={item}>{item}</li>)}</ul>
      )}
      {project.tech_stack?.length > 0 && (
        <div className="rd-chips" style={{ marginTop: "20px" }}>{project.tech_stack.map(t => <span key={t}>{t}</span>)}</div>
      )}
      <div className="rd-contact-actions" style={{ marginTop: "28px" }}>
        {live && <a href={live} target="_blank" rel="noopener noreferrer" className="rd-inquire-btn"><span>LIVE SYSTEM ↗</span></a>}
        {github && <a href={github} target="_blank" rel="noopener noreferrer" className="rd-link-sweep"><span>SOURCE CODE ↗</span></a>}
      </div>
    </article>
  );
}

export function Contact({ data }) {
  return (
    <section className="rd-inner rd-contact">
      <p className="rd-kicker">CORRESPONDENCE</p>
      <h1 className="rd-display-name small">Initiate inquiry.</h1>
      <div className="rd-contact-actions">
        {safeEmail(data.basics?.email) && <a href={`mailto:${data.basics.email}`} className="rd-inquire-btn"><span>{data.basics.email} ↗</span></a>}
        {safeHttpUrl(data.basics?.github) && <a href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer" className="rd-link-sweep"><span>GITHUB ↗</span></a>}
        {safeHttpUrl(data.basics?.linkedin) && <a href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer" className="rd-link-sweep"><span>LINKEDIN ↗</span></a>}
        {safeHttpUrl(data.basics?.website) && <a href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer" className="rd-link-sweep"><span>WEBSITE ↗</span></a>}
      </div>
    </section>
  );
}
