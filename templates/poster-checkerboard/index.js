"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import PortfolioMotion from "../../components/PortfolioMotion";
import ImageMotion from "../../components/ImageMotion";
import { safeEmail, safeHttpUrl } from "../../lib/portfolio-draft.mjs";
import "./styles.css";

const homePath = (basePath) => basePath || "/";
const pagePath = (basePath, path) => `${basePath}/${path}`;
const initials = (name = "") =>
  String(name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "PF";

export const projectSlug = (project) =>
  project?.slug ||
  String(project?.title || "project")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") ||
  "project";

function useIstClockText() {
  const [text, setText] = useState("--:--:-- IST");
  useEffect(() => {
    const tick = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date());
        setText(`${formatted} IST`);
      } catch {
        setText(`${new Date().toLocaleTimeString()} IST`);
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return text;
}

function BauhausCanvas() {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    let cw = 360;
    let ch = 360;
    const mouse = { x: 180, y: 180, vx: 0, vy: 0, active: false };
    let time = 0;
    let raf = 0;
    const cols = 4;
    const angles = Array.from({ length: cols * cols }, (_, i) => (i % 4) * (Math.PI / 2));

    const resize = () => {
      const r = stage.getBoundingClientRect();
      cw = canvas.width = Math.max(220, Math.floor(r.width));
      ch = canvas.height = Math.max(220, Math.floor(r.height));
    };
    resize();

    const onMove = (e) => {
      const r = stage.getBoundingClientRect();
      const nx = e.clientX - r.left;
      const ny = e.clientY - r.top;
      mouse.vx = nx - mouse.x;
      mouse.vy = ny - mouse.y;
      mouse.x = nx;
      mouse.y = ny;
      mouse.active = true;
    };
    const onLeave = () => { mouse.active = false; };

    stage.addEventListener("mousemove", onMove);
    stage.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", resize);

    const drawQuarter = (cx, cy, size, angle, fill) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(-size / 2, -size / 2);
      ctx.arc(-size / 2, -size / 2, size, 0, Math.PI / 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const frame = () => {
      time += 0.015;
      ctx.fillStyle = "#f2ede4";
      ctx.fillRect(0, 0, cw, ch);
      const cell = cw / cols;
      const speed = Math.min(20, Math.hypot(mouse.vx, mouse.vy));
      mouse.vx *= 0.9;
      mouse.vy *= 0.9;

      for (let r = 0; r < cols; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const x = c * cell;
          const y = r * cell;
          const cx = x + cell / 2;
          const cy = y + cell / 2;
          const dist = Math.hypot(cx - mouse.x, cy - mouse.y);
          const inf = mouse.active && dist < cell * 2.1 ? 1 - dist / (cell * 2.1) : 0;
          angles[idx] += 0.004 + inf * (0.045 + speed * 0.004);

          ctx.strokeStyle = "#0a0a0a";
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, cell, cell);

          const p = (r + c) % 4;
          if (p === 0) {
            drawQuarter(cx, cy, cell, angles[idx], "#e11d2a");
          } else if (p === 1) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(-angles[idx] * 0.7);
            ctx.fillStyle = "#0a0a0a";
            ctx.beginPath();
            ctx.arc(0, 0, cell * 0.24, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-cell * 0.4, 0);
            ctx.lineTo(cell * 0.4, 0);
            ctx.moveTo(0, -cell * 0.4);
            ctx.lineTo(0, cell * 0.4);
            ctx.stroke();
            ctx.restore();
          } else if (p === 2) {
            drawQuarter(cx, cy, cell, angles[idx], "#facc15");
            drawQuarter(cx, cy, cell, angles[idx] + Math.PI, "#0a0a0a");
          } else {
            ctx.fillStyle = "#0a0a0a";
            const step = cell / 4;
            for (let dy = 1; dy <= 3; dy++) {
              for (let dx = 1; dx <= 3; dx++) {
                const pulse = 1 + Math.sin(time * 2 + dx + dy + idx) * 0.25 + inf * 0.8;
                ctx.beginPath();
                ctx.arc(x + dx * step, y + dy * step, Math.max(1.8, cell * 0.045 * pulse), 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("mousemove", onMove);
      stage.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div ref={stageRef} className="sbp-canvas-frame">
      <canvas ref={canvasRef} />
    </div>
  );
}

function CaseModal({ project, idx, basePath, LinkComponent, onClose }) {
  if (!project) return null;
  const live = safeHttpUrl(project.links?.live);
  const github = safeHttpUrl(project.links?.github);
  return (
    <>
      <div className="sbp-backdrop" onClick={onClose} />
      <div className="sbp-modal" role="dialog" aria-modal="true" aria-label={project.title}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, paddingBottom: 16, borderBottom: "2px solid var(--sbp-ink)" }}>
          <div>
            <span className="sbp-badge-ink" style={{ background: "var(--sbp-red)", fontFamily: "var(--sbp-mono)", fontSize: 11, fontWeight: 700 }}>
              {String((idx ?? 0) + 1).padStart(2, "0")}
            </span>
            <h3 className="sbp-card-title" style={{ marginTop: 10, fontSize: 28 }}>{project.title}</h3>
            {(project.category || project.year) && (
              <p style={{ margin: 0, fontFamily: "var(--sbp-mono)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "rgba(10,10,10,0.65)" }}>
                {[project.category, project.year].filter(Boolean).join(" / ")}
              </p>
            )}
          </div>
          <button type="button" className="sbp-btn sbp-btn-paper" style={{ padding: "8px 12px" }} onClick={onClose}>✕</button>
        </div>
        <div style={{ padding: "20px 0", display: "flex", flexDirection: "column", gap: 18 }}>
          {project.description && (
            <div>
              <span style={{ display: "inline-block", background: "var(--sbp-mustard)", border: "1px solid var(--sbp-ink)", padding: "2px 8px", fontFamily: "var(--sbp-mono)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", marginBottom: 8 }}>Summary</span>
              <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.6 }}>{project.description}</p>
            </div>
          )}
          {project.highlights?.length > 0 && (
            <ul style={{ margin: 0, paddingLeft: 20, fontFamily: "var(--sbp-mono)", fontSize: 12.5, lineHeight: 1.65 }}>
              {project.highlights.map((h, i) => <li key={i}>{h}</li>)}
            </ul>
          )}
          {project.tech_stack?.length > 0 && (
            <div className="sbp-chips">
              {project.tech_stack.map((t) => <span key={t} className="sbp-chip">{t}</span>)}
            </div>
          )}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, paddingTop: 16, borderTop: "2px solid var(--sbp-ink)" }}>
          {live && <a href={live} target="_blank" rel="noopener noreferrer" className="sbp-btn sbp-btn-red">Live ↗</a>}
          {github && <a href={github} target="_blank" rel="noopener noreferrer" className="sbp-btn sbp-btn-paper">Code ↗</a>}
          <LinkComponent href={pagePath(basePath, `projects/${projectSlug(project)}`)} className="sbp-btn sbp-btn-ink">Full Dossier</LinkComponent>
        </div>
      </div>
    </>
  );
}

export function PortfolioShell({ data, basePath = "", active = "home", children, LinkComponent = Link, theme = "poster", presentation = {} }) {
  const clockText = useIstClockText();
  const fullName = data.basics?.full_name || "PORTFOLIO";
  const headline = data.basics?.headline || "SWISS BRUTALIST EDITION — NO. 001";

  return (
    <PortfolioMotion theme={theme} presentation={{ ...presentation, portfolioLayout: "poster-checkerboard" }}>
      <div className="sbp-root">
        <div className="sbp-grain" aria-hidden="true" />
        <div className="sbp-ticker-bar">
          <div className="sbp-ticker-wrap">
            <div className="sbp-ticker-track">
              <span>● {fullName}</span>
              <span style={{ color: "var(--sbp-mustard)" }}>///</span>
              <span>{headline}</span>
              <span style={{ color: "var(--sbp-mustard)" }}>///</span>
              <span>SWISS BRUTALIST EDITION — NO. 001</span>
              <span style={{ color: "var(--sbp-mustard)" }}>///</span>
              <span>● {fullName}</span>
              <span style={{ color: "var(--sbp-mustard)" }}>///</span>
              <span>{headline}</span>
              <span style={{ color: "var(--sbp-mustard)" }}>///</span>
              <span>SWISS BRUTALIST EDITION — NO. 001</span>
            </div>
          </div>
          <div className="sbp-clock">{clockText}</div>
        </div>

        <header className="sbp-header">
          <div className="sbp-header-inner">
            <LinkComponent href={homePath(basePath)} className="sbp-brand">
              <span className="sbp-monogram">{initials(fullName)}</span>
              <span className="sbp-brand-name">{fullName}</span>
            </LinkComponent>
            <nav className="sbp-nav" aria-label="Primary navigation">
              <LinkComponent href={active === "home" ? "#sbp-index" : pagePath(basePath, "projects")}>Index</LinkComponent>
              <LinkComponent href={active === "home" ? "#sbp-spec" : pagePath(basePath, "about")}>Spec</LinkComponent>
              <LinkComponent href={active === "home" ? "#sbp-about" : pagePath(basePath, "about")}>About</LinkComponent>
              <LinkComponent href={active === "home" ? "#sbp-contact" : pagePath(basePath, "contact")}>Contact</LinkComponent>
            </nav>
          </div>
        </header>

        <main>{children}</main>

        <footer className="sbp-footer">
          <div className="sbp-footer-inner">
            <span>© {new Date().getFullYear()} <strong style={{ color: "var(--sbp-mustard)" }}>{fullName}</strong></span>
            <span>SWISS-BRUTAL // ZERO BLOAT</span>
          </div>
        </footer>
      </div>
    </PortfolioMotion>
  );
}

export function Home({ data, basePath = "", LinkComponent = Link }) {
  const [filter, setFilter] = useState("ALL");
  const [modal, setModal] = useState(null);
  const [stamps, setStamps] = useState([]);
  const [toast, setToast] = useState("");
  const email = safeEmail(data.basics?.email);

  const stampLabels = ["HIRED?", "SHIP IT", "2026 READY", "AVAILABLE"];
  const roleParts = String(data.basics?.headline || "SOFTWARE ENGINEER & BUILDER")
    .split(/\s+/)
    .filter(Boolean);
  const line1 = roleParts.slice(0, 2).join(" ") || data.basics?.full_name || "PORTFOLIO";
  const line2 = roleParts.slice(2, 4).join(" ") || "BUILDER";
  const line3 = roleParts.slice(4, 6).join(" ");

  const categories = useMemo(() => {
    const set = new Set((data.projects || []).map((p) => String(p.category || "").toUpperCase()).filter(Boolean));
    return ["ALL", ...set];
  }, [data.projects]);

  const projects = filter === "ALL"
    ? (data.projects || [])
    : (data.projects || []).filter((p) => String(p.category || "").toUpperCase() === filter);

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2000);
  }

  function copyEmail() {
    if (!email) return;
    try { navigator.clipboard?.writeText(email); } catch {}
    notify(`COPIED: ${email}`);
  }

  function addStamp(xPct, yPct) {
    setStamps((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        label: stampLabels[prev.length % stampLabels.length],
        x: xPct,
        y: yPct,
        rot: `${(Math.random() * 28 - 14).toFixed(1)}deg`,
      },
    ]);
  }

  return (
    <>
      {toast && <div className="sbp-toast">{toast}</div>}

      <section className="sbp-hero">
        <div className="sbp-hero-grid">
          <div className="sbp-hero-left">
            <div className="sbp-badges">
              <span className="sbp-badge-ink">001 // PORTFOLIO {new Date().getFullYear()}</span>
              <span className="sbp-badge-mustard">EDITION: SWISS</span>
            </div>
            <div>
              <h1 className="sbp-display">
                <span>{line1}</span>
                <span className="sbp-red-line">{line2}</span>
                {line3 && <span>{line3}</span>}
              </h1>
              {data.basics?.summary && <p className="sbp-bio">{data.basics.summary}</p>}
            </div>
            <div className="sbp-cta-row">
              {!data.hidden_sections?.includes("projects") && (
                <a href="#sbp-index" className="sbp-btn sbp-btn-ink">View Index ↓</a>
              )}
              {email && (
                <button type="button" className="sbp-btn sbp-btn-paper" onClick={copyEmail}>Copy Email</button>
              )}
            </div>
          </div>

          <div className="sbp-hero-right">
            <div className="sbp-meta-row">
              <span>FIG. 01 — BAUHAUS KINETIC GRID</span>
              <span style={{ color: "var(--sbp-red)" }}>LIVE CANVAS</span>
            </div>
            <BauhausCanvas />
            <div className="sbp-meta-row" style={{ opacity: 0.72 }}>
              <span>MOVE CURSOR TO ROTATE &amp; SHIFT</span>
              <span>60 FPS</span>
            </div>
          </div>
        </div>
      </section>

      {!data.hidden_sections?.includes("projects") && (
        <section id="sbp-index" className="sbp-section">
          <div className="sbp-inner">
            <div className="sbp-sec-head">
              <div>
                <p className="sbp-kicker">002 // SELECTED ARCHIVE</p>
                <h2 className="sbp-h2">{data.section_titles?.projects || "Project Index"}</h2>
              </div>
              {categories.length > 1 && (
                <div className="sbp-filters">
                  {categories.map((cat) => (
                    <button key={cat} type="button" className="sbp-filter" data-active={filter === cat ? "true" : "false"} onClick={() => setFilter(cat)}>
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="sbp-projects-grid">
              {projects.map((p, i) => (
                <button key={projectSlug(p)} type="button" className="sbp-box sbp-project-card" onClick={() => setModal({ project: p, idx: i })}>
                  <div>
                    <div className="sbp-card-top">
                      <span className="sbp-num">{String(i + 1).padStart(2, "0")}</span>
                      <span
                        className="sbp-cat"
                        style={{
                          background: i % 3 === 0 ? "var(--sbp-red)" : i % 3 === 1 ? "var(--sbp-mustard)" : "var(--sbp-ink)",
                          color: i % 3 === 1 ? "var(--sbp-ink)" : "var(--sbp-paper)",
                        }}
                      >
                        {p.category || "PROJECT"}
                      </span>
                    </div>
                    <h3 className="sbp-card-title">{p.title}</h3>
                    {p.description && <p className="sbp-card-desc">{p.description}</p>}
                  </div>
                  <div className="sbp-card-foot">
                    <div className="sbp-chips">
                      {(p.tech_stack || []).slice(0, 3).map((t) => <span key={t} className="sbp-chip">{t}</span>)}
                    </div>
                    <span style={{ fontFamily: "var(--sbp-mono)", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>OPEN ↗</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="sbp-spec" className="sbp-section sbp-section-dark">
        <div className="sbp-inner">
          <div className="sbp-sec-head">
            <div>
              <p className="sbp-kicker">003 // HARDWARE &amp; SOFTWARE</p>
              <h2 className="sbp-h2">Technical Spec</h2>
            </div>
            <span className="sbp-badge-ink" style={{ fontFamily: "var(--sbp-mono)", fontSize: 11, fontWeight: 700 }}>
              REV. {new Date().getFullYear()}.1
            </span>
          </div>
          <div className="sbp-table-wrap">
            <table className="sbp-table">
              <thead>
                <tr>
                  <th style={{ width: 90 }}>CODE</th>
                  <th style={{ width: 220 }}>CATEGORY</th>
                  <th>SPECIFICATIONS / STACK</th>
                </tr>
              </thead>
              <tbody>
                {(data.skills || []).map((g, i) => (
                  <tr key={g.category}>
                    <td style={{ fontWeight: 700, color: "var(--sbp-red)" }}>S-{String(i + 1).padStart(2, "0")}</td>
                    <td style={{ fontWeight: 700, textTransform: "uppercase" }}>{g.category}</td>
                    <td>
                      <div className="sbp-chips">
                        {(g.items || []).map((item) => <span key={item} className="sbp-chip" style={{ background: "var(--sbp-paper)", borderWidth: 2 }}>{item}</span>)}
                      </div>
                    </td>
                  </tr>
                ))}
                {(data.education || []).map((edu, i) => (
                  <tr key={`edu-${i}`}>
                    <td style={{ fontWeight: 700, color: "var(--sbp-red)" }}>E-{String(i + 1).padStart(2, "0")}</td>
                    <td style={{ fontWeight: 700, textTransform: "uppercase" }}>Education</td>
                    <td>{edu.institution} — {edu.degree}{edu.field ? ` in ${edu.field}` : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="sbp-about" className="sbp-manifesto">
        <div className="sbp-manifesto-left">
          <p style={{ margin: 0, fontFamily: "var(--sbp-mono)", fontSize: 11, fontWeight: 700, letterSpacing: "0.2em" }}>004 // MANIFESTO</p>
          <h3 style={{ margin: 0, fontFamily: "var(--sbp-display)", fontWeight: 800, fontSize: 32, textTransform: "uppercase", lineHeight: 1.05 }}>
            Form Follows Function. Speed Wins.
          </h3>
        </div>
        <div className="sbp-manifesto-right">
          <p style={{ margin: 0, fontSize: 18, lineHeight: 1.6, fontWeight: 500 }}>
            {data.basics?.summary || "Clear architecture, sharp typography, and zero bloat — engineered to ship fast and leave an immediate impression."}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 18, fontFamily: "var(--sbp-mono)", fontSize: 12, fontWeight: 700, textTransform: "uppercase" }}>
            {safeHttpUrl(data.basics?.github) && <a href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer" style={{ color: "var(--sbp-ink)" }}>GITHUB ↗</a>}
            {safeHttpUrl(data.basics?.linkedin) && <a href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer" style={{ color: "var(--sbp-ink)" }}>LINKEDIN ↗</a>}
            {data.basics?.location && <span style={{ opacity: 0.65 }}>{data.basics.location}</span>}
          </div>
        </div>
      </section>

      <section id="sbp-contact" className="sbp-section" style={{ borderBottom: 0 }}>
        <div className="sbp-inner">
          <div
            className="sbp-stamp-poster"
            onClick={(e) => {
              if (e.target.closest("button") || e.target.closest("a")) return;
              const r = e.currentTarget.getBoundingClientRect();
              addStamp(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
            }}
          >
            {stamps.map((s) => (
              <div
                key={s.id}
                className="sbp-ink-stamp"
                style={{ left: `${s.x}%`, top: `${s.y}%`, "--rot": s.rot }}
              >
                {s.label}
              </div>
            ))}
            <p className="sbp-kicker" style={{ position: "relative", zIndex: 2 }}>005 // INITIATE CONTACT</p>
            <h2 className="sbp-stamp-title">
              LET&apos;S <span style={{ color: "var(--sbp-red)" }}>BUILD.</span>
            </h2>
            {email && (
              <p style={{ position: "relative", zIndex: 2, fontFamily: "var(--sbp-mono)", fontWeight: 700, fontSize: 18, margin: "0 0 28px" }}>
                <a href={`mailto:${email}`} style={{ color: "var(--sbp-ink)" }}>{email}</a>
              </p>
            )}
            <div style={{ position: "relative", zIndex: 2, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
              {email && <button type="button" className="sbp-btn sbp-btn-ink" onClick={copyEmail}>Copy Email</button>}
              <button type="button" className="sbp-btn sbp-btn-mustard" onClick={() => addStamp(16 + Math.random() * 68, 20 + Math.random() * 60)}>
                Click to Stamp
              </button>
              <button type="button" className="sbp-btn sbp-btn-paper" onClick={() => { setStamps([]); notify("POSTER CLEARED"); }}>
                Clear Stamps
              </button>
            </div>
            <p style={{ position: "relative", zIndex: 2, margin: "24px 0 0", fontFamily: "var(--sbp-mono)", fontSize: 11, opacity: 0.58, textTransform: "uppercase" }}>
              TIP: CLICK ANYWHERE ON THIS POSTER TO STAMP
            </p>
          </div>
        </div>
      </section>

      <CaseModal
        project={modal?.project}
        idx={modal?.idx}
        basePath={basePath}
        LinkComponent={LinkComponent}
        onClose={() => setModal(null)}
      />
    </>
  );
}

export function About({ data }) {
  return (
    <section className="sbp-section" style={{ borderBottom: 0 }}>
      <div className="sbp-inner">
        <p className="sbp-kicker">ABOUT</p>
        <h1 className="sbp-h2" style={{ marginBottom: 20 }}>{data.section_titles?.profile || "About"}</h1>
        <p className="sbp-bio" style={{ marginBottom: 28 }}>{data.basics?.summary}</p>
        <div className="sbp-table-wrap">
          <table className="sbp-table">
            <tbody>
              {(data.skills || []).map((g, i) => (
                <tr key={g.category}>
                  <td style={{ fontWeight: 700, color: "var(--sbp-red)", width: 90 }}>S-{String(i + 1).padStart(2, "0")}</td>
                  <td style={{ fontWeight: 700, width: 220 }}>{g.category}</td>
                  <td>{(g.items || []).join(" / ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function Projects({ data, basePath = "", LinkComponent = Link }) {
  const [modal, setModal] = useState(null);
  return (
    <section className="sbp-section" style={{ borderBottom: 0 }}>
      <div className="sbp-inner">
        <div className="sbp-sec-head">
          <div>
            <p className="sbp-kicker">SELECTED ARCHIVE</p>
            <h1 className="sbp-h2">{data.section_titles?.projects || "Project Index"}</h1>
          </div>
        </div>
        <div className="sbp-projects-grid">
          {(data.projects || []).map((p, i) => (
            <button key={projectSlug(p)} type="button" className="sbp-box sbp-project-card" onClick={() => setModal({ project: p, idx: i })}>
              <div className="sbp-card-top">
                <span className="sbp-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="sbp-cat" style={{ background: "var(--sbp-mustard)" }}>{p.category || "PROJECT"}</span>
              </div>
              <h3 className="sbp-card-title">{p.title}</h3>
              <p className="sbp-card-desc">{p.description}</p>
            </button>
          ))}
        </div>
        <CaseModal project={modal?.project} idx={modal?.idx} basePath={basePath} LinkComponent={LinkComponent} onClose={() => setModal(null)} />
      </div>
    </section>
  );
}

export function ProjectDetail({ project, data, basePath = "", LinkComponent = Link }) {
  const github = safeHttpUrl(project.links?.github);
  const live = safeHttpUrl(project.links?.live);
  return (
    <section className="sbp-section" style={{ borderBottom: 0 }}>
      <div className="sbp-inner">
        <LinkComponent href={pagePath(basePath, "projects")} className="sbp-btn sbp-btn-paper" style={{ marginBottom: 24 }}>← All work</LinkComponent>
        <p className="sbp-kicker">{[project.category, project.year].filter(Boolean).join(" / ") || "CASE STUDY"}</p>
        <h1 className="sbp-h2" style={{ marginBottom: 18 }}>{project.title}</h1>
        <p className="sbp-bio" style={{ marginBottom: 24 }}>{project.description}</p>
        {project.image && (
          <div style={{ border: "2px solid var(--sbp-ink)", boxShadow: "8px 8px 0 var(--sbp-ink)", marginBottom: 24, overflow: "hidden" }}>
            <ImageMotion source={project.image} config={{ ...data?.image_motion, ...(project.image_effect ? { effect: project.image_effect } : {}) }} label={`Play animation for ${project.title}`}>
              <img src={project.image} alt={project.title} style={{ width: "100%", display: "block", maxHeight: 420, objectFit: "cover" }} />
            </ImageMotion>
          </div>
        )}
        {project.highlights?.length > 0 && (
          <ul style={{ fontFamily: "var(--sbp-mono)", fontSize: 13.5, lineHeight: 1.75, marginBottom: 24 }}>
            {project.highlights.map((h, i) => <li key={i}>{h}</li>)}
          </ul>
        )}
        <div className="sbp-cta-row">
          {live && <a className="sbp-btn sbp-btn-red" href={live} target="_blank" rel="noopener noreferrer">Live project ↗</a>}
          {github && <a className="sbp-btn sbp-btn-ink" href={github} target="_blank" rel="noopener noreferrer">Source code ↗</a>}
        </div>
      </div>
    </section>
  );
}

export function Contact({ data }) {
  const email = safeEmail(data.basics?.email);
  return (
    <section className="sbp-section" style={{ borderBottom: 0 }}>
      <div className="sbp-inner">
        <div className="sbp-stamp-poster" style={{ cursor: "default" }}>
          <p className="sbp-kicker">CONTACT</p>
          <h1 className="sbp-stamp-title">LET&apos;S <span style={{ color: "var(--sbp-red)" }}>BUILD.</span></h1>
          <div className="sbp-cta-row" style={{ justifyContent: "center" }}>
            {email && <a className="sbp-btn sbp-btn-ink" href={`mailto:${email}`}>{email} ↗</a>}
            {safeHttpUrl(data.basics?.github) && <a className="sbp-btn sbp-btn-paper" href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
            {safeHttpUrl(data.basics?.linkedin) && <a className="sbp-btn sbp-btn-paper" href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
          </div>
        </div>
      </div>
    </section>
  );
}
