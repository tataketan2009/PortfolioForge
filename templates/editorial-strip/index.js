"use client";
import { useEffect, useRef, useState } from "react";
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

function PixelSwarmPortrait({ portrait = "" }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const [seed, setSeed] = useState(0);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    let cw = 320;
    let ch = 400;
    let particles = [];
    let raf = 0;
    const pointer = { x: -9999, y: -9999, radius: 72 };

    const buildTargets = (width, height) => {
      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const octx = off.getContext("2d");
      octx.fillStyle = "#000";
      const cx = width * 0.5;
      const cy = height * 0.44;
      octx.beginPath();
      octx.ellipse(cx, cy - height * 0.08, width * 0.16, height * 0.155, 0, 0, Math.PI * 2);
      octx.fill();
      octx.beginPath();
      octx.arc(cx - width * 0.02, cy - height * 0.145, width * 0.15, Math.PI, 0);
      octx.fill();
      octx.fillRect(cx - width * 0.055, cy + height * 0.05, width * 0.11, height * 0.09);
      octx.beginPath();
      octx.moveTo(cx - width * 0.36, height * 0.92);
      octx.quadraticCurveTo(cx - width * 0.32, cy + height * 0.14, cx - width * 0.06, cy + height * 0.11);
      octx.lineTo(cx + width * 0.06, cy + height * 0.11);
      octx.quadraticCurveTo(cx + width * 0.32, cy + height * 0.14, cx + width * 0.36, height * 0.92);
      octx.closePath();
      octx.fill();
      octx.globalCompositeOperation = "destination-out";
      octx.fillRect(cx - width * 0.11, cy - height * 0.105, width * 0.22, height * 0.026);
      octx.globalCompositeOperation = "source-over";

      const data = octx.getImageData(0, 0, width, height).data;
      const targets = [];
      const step = Math.max(7, Math.floor(width / 46));
      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          if (data[(y * width + x) * 4 + 3] > 120) {
            const dist = Math.hypot(x - width * 0.35, y - height * 0.28) / (width * 0.9);
            const size = Math.max(1.5, Math.min(step * 0.48, step * (0.28 + dist * 0.25)));
            targets.push({ x, y, size, isCobalt: Math.random() < 0.05 });
          }
        }
      }
      return targets;
    };

    const init = () => {
      const r = stage.getBoundingClientRect();
      cw = canvas.width = Math.max(200, Math.floor(r.width));
      ch = canvas.height = Math.max(250, Math.floor(r.height));
      particles = buildTargets(cw, ch).map((t) => ({
        x: Math.random() * cw,
        y: Math.random() * ch,
        tx: t.x,
        ty: t.y,
        vx: 0,
        vy: 0,
        size: t.size,
        color: t.isCobalt ? "#2563eb" : "#111111",
        ease: 0.045 + Math.random() * 0.04,
      }));
    };
    init();

    const onMove = (e) => {
      const r = stage.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onLeave = () => { pointer.x = -9999; pointer.y = -9999; };

    stage.addEventListener("mousemove", onMove);
    stage.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", init);

    const frame = () => {
      ctx.clearRect(0, 0, cw, ch);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < pointer.radius && dist > 0) {
          const force = (pointer.radius - dist) / pointer.radius;
          const angle = Math.atan2(dy, dx);
          p.vx += Math.cos(angle) * force * 6.5;
          p.vy += Math.sin(angle) * force * 6.5;
        }
        p.vx += (p.tx - p.x) * p.ease;
        p.vy += (p.ty - p.y) * p.ease;
        p.vx *= 0.78;
        p.vy *= 0.78;
        p.x += p.vx;
        p.y += p.vy;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("mousemove", onMove);
      stage.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", init);
    };
  }, [seed]);

  if (portrait) {
    return (
      <div className="hcm-swarm-stage">
        <img src={portrait} alt="Portfolio portrait" style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(100%) contrast(1.08)" }} />
        <div className="hcm-swarm-tag">PORTRAIT // MONO</div>
      </div>
    );
  }

  return (
    <div ref={stageRef} className="hcm-swarm-stage">
      <canvas ref={canvasRef} />
      <div className="hcm-swarm-tag">PIXEL.SWARM // v2.0</div>
      <div className="hcm-swarm-controls">
        <button type="button" className="hcm-mini-pill" onClick={() => setSeed((s) => s + 1)}>
          ↺ Re-Assemble
        </button>
      </div>
    </div>
  );
}

export function PortfolioShell({ data, basePath = "", active = "home", children, LinkComponent = Link, theme = "cobalt", presentation = {} }) {
  const clockText = useIstClockText();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const fullName = data.basics?.full_name || "Portfolio";

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <PortfolioMotion theme={theme} presentation={{ ...presentation, portfolioLayout: "editorial-strip" }}>
      <div className="hcm-root">
        <div className="hcm-progress" style={{ width: `${scrollPct}%` }} aria-hidden="true" />
        <header className="hcm-nav">
          <div className="hcm-nav-inner">
            <LinkComponent href={homePath(basePath)} className="hcm-brand">
              <span className="hcm-monogram">{initials(fullName)}</span>
              <span className="hcm-brand-name">{fullName}</span>
            </LinkComponent>
            <div className="hcm-nav-controls">
              <div className="hcm-clock-pill">
                <i className="hcm-pulse-dot" aria-hidden="true" />
                <span>{clockText}</span>
              </div>
              <LinkComponent href={active === "home" ? "#hcm-contact" : pagePath(basePath, "contact")} className="hcm-pill-dark">
                Let&apos;s Talk
              </LinkComponent>
              <button type="button" className="hcm-pill-light" onClick={() => setMenuOpen(true)}>
                Menu
              </button>
            </div>
          </div>
        </header>

        {menuOpen && (
          <div className="hcm-menu-drawer" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="hcm-brand-name" style={{ color: "#f4f4f4" }}>{fullName}</span>
              <button type="button" className="hcm-pill-light" onClick={() => setMenuOpen(false)}>Close ✕</button>
            </div>
            <nav className="hcm-menu-links">
              <LinkComponent href={homePath(basePath)} onClick={() => setMenuOpen(false)}><small>01</small>Home</LinkComponent>
              <LinkComponent href={pagePath(basePath, "projects")} onClick={() => setMenuOpen(false)}><small>02</small>Selected Work</LinkComponent>
              <LinkComponent href={pagePath(basePath, "about")} onClick={() => setMenuOpen(false)}><small>03</small>Philosophy &amp; About</LinkComponent>
              <LinkComponent href={pagePath(basePath, "contact")} onClick={() => setMenuOpen(false)}><small>04</small>Let&apos;s Talk</LinkComponent>
            </nav>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 16, borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: 18, fontFamily: "var(--hcm-mono)", fontSize: 12, color: "rgba(244,244,244,0.6)" }}>
              {safeEmail(data.basics?.email) && <a href={`mailto:${data.basics.email}`} style={{ color: "#f4f4f4" }}>{data.basics.email}</a>}
              <div style={{ display: "flex", gap: 16 }}>
                {safeHttpUrl(data.basics?.github) && <a href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer" style={{ color: "#f4f4f4" }}>GitHub ↗</a>}
                {safeHttpUrl(data.basics?.linkedin) && <a href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer" style={{ color: "#f4f4f4" }}>LinkedIn ↗</a>}
              </div>
            </div>
          </div>
        )}

        <main>{children}</main>

        <footer className="hcm-footer">
          <div className="hcm-footer-inner">
            <span>© {new Date().getFullYear()} {fullName}. All rights reserved.</span>
            <span>Built with pure code &amp; high contrast.</span>
          </div>
        </footer>
      </div>
    </PortfolioMotion>
  );
}

export function Home({ data, basePath = "", LinkComponent = Link, portrait = "" }) {
  const [preview, setPreview] = useState(null);
  const [marqueeX, setMarqueeX] = useState(0);
  const [toast, setToast] = useState("");
  const email = safeEmail(data.basics?.email);
  const skillCount = (data.skills || []).reduce((sum, g) => sum + (g.items?.length || 0), 0);

  useEffect(() => {
    const onScroll = () => setMarqueeX(-((window.scrollY * 0.35) % 900));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const words = String(data.basics?.headline || "AI Builder & Full-Stack Developer").split(/\s+/).filter(Boolean);
  const line1 = words.slice(0, 2).join(" ");
  const line2 = words.slice(2, 4).join(" ");
  const line3 = words.slice(4, 6).join(" ");

  function copyEmail() {
    if (!email) return;
    try { navigator.clipboard?.writeText(email); } catch {}
    setToast(`Email copied: ${email}`);
    setTimeout(() => setToast(""), 2200);
  }

  return (
    <>
      {toast && <div className="hcm-toast">● {toast}</div>}

      <section className="hcm-hero">
        <div>
          <div className="hcm-eyebrow">
            <i className="hcm-pulse-dot" aria-hidden="true" />
            <span>Hello, I&apos;m <strong>{data.basics?.full_name || "Builder"}</strong></span>
          </div>
          <h1 className="hcm-h1">
            <span>{line1}</span>
            {line2 && <span className="hcm-subtle">{line2}</span>}
            {line3 && <span>{line3}</span>}
          </h1>
          {data.basics?.summary && <p className="hcm-bio">{data.basics.summary}</p>}
          <div className="hcm-cta-row">
            {!data.hidden_sections?.includes("projects") && (
              <a href="#hcm-work" className="hcm-pill-dark">View My Work →</a>
            )}
            {email && (
              <button type="button" className="hcm-pill-light" onClick={copyEmail}>Copy Email</button>
            )}
          </div>
        </div>
        <PixelSwarmPortrait portrait={portrait} />
      </section>

      <section className="hcm-statement">
        <div className="hcm-inner">
          <p className="hcm-kicker">[ Philosophy &amp; Craft ]</p>
          <h2 className="hcm-huge">
            <span>Building Real</span>
            <span style={{ color: "var(--hcm-subtle)" }}>Digital Systems</span>
          </h2>
          <div className="hcm-statement-foot">
            <p className="hcm-bio" style={{ margin: 0 }}>
              Where sharp editorial typography meets autonomous software. Engineered for speed, clarity, and unmistakable visual presence.
            </p>
            <div className="hcm-metrics">
              <div><strong>{String(data.projects?.length || 0).padStart(2, "0")}+</strong><span>Projects</span></div>
              <div><strong>{skillCount}+</strong><span>Skills</span></div>
              <div><strong>60fps</strong><span>Motion</span></div>
            </div>
          </div>
        </div>
      </section>

      {!data.hidden_sections?.includes("projects") && (data.projects?.length || 0) > 0 && (
        <section id="hcm-work" className="hcm-work">
          <div className="hcm-inner">
            <div className="hcm-work-head">
              <div>
                <p className="hcm-kicker" style={{ marginBottom: 6 }}>[ Selected Work ]</p>
                <h2 className="hcm-h2">{data.section_titles?.projects || "Featured Builds"}</h2>
              </div>
              <span style={{ fontFamily: "var(--hcm-mono)", fontSize: 11, color: "var(--hcm-muted)", textTransform: "uppercase" }}>
                Hover rows to preview · {String(data.projects.length).padStart(2, "0")}
              </span>
            </div>

            <div>
              {data.projects.map((p, i) => (
                <LinkComponent
                  key={projectSlug(p)}
                  href={pagePath(basePath, `projects/${projectSlug(p)}`)}
                  className="hcm-row"
                  onMouseEnter={(e) => setPreview({ project: p, idx: i, x: e.clientX + 150, y: e.clientY - 12 })}
                  onMouseMove={(e) => setPreview((prev) => prev ? { ...prev, x: e.clientX + 150, y: e.clientY - 12 } : null)}
                  onMouseLeave={() => setPreview(null)}
                >
                  <span className="hcm-row-num">{String(i + 1).padStart(2, "0")}</span>
                  <div className="hcm-row-thumb" style={{ background: i % 2 === 1 ? "var(--hcm-cobalt)" : "var(--hcm-ink)" }}>
                    {p.image ? <img src={p.image} alt={p.title} /> : initials(p.title)}
                  </div>
                  <div>
                    <h3 className="hcm-row-title">{p.title}</h3>
                    {p.description && <p className="hcm-row-desc">{p.description}</p>}
                    {(p.tech_stack?.length || 0) > 0 && (
                      <div className="hcm-chips">
                        {p.tech_stack.slice(0, 4).map((t) => <span key={t} className="hcm-chip">{t}</span>)}
                      </div>
                    )}
                  </div>
                  <span className="hcm-row-arrow" aria-hidden="true">↗</span>
                </LinkComponent>
              ))}
            </div>
          </div>
        </section>
      )}

      {preview && (
        <div className="hcm-preview" style={{ left: preview.x, top: preview.y }}>
          <div className="hcm-preview-top" style={{ background: preview.idx % 2 === 0 ? "#2563eb" : "#111111" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--hcm-mono)", fontSize: 10, opacity: 0.72 }}>
              <span>{String(preview.idx + 1).padStart(2, "0")}</span>
              <span>CASE STUDY</span>
            </div>
            <div style={{ fontFamily: "var(--hcm-display)", fontSize: 20, fontWeight: 700, lineHeight: 1.15 }}>
              {preview.project.title}
            </div>
          </div>
          <div className="hcm-preview-bot">
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", paddingRight: 8 }}>
              {preview.project.category || "Inspect build"}
            </span>
            <span style={{ color: "var(--hcm-cobalt)", fontWeight: 700 }}>↗</span>
          </div>
        </div>
      )}

      <section className="hcm-marquee-sec" aria-label="Scroll marquee">
        <div className="hcm-marquee-track" style={{ transform: `translate3d(${marqueeX}px, 0, 0)` }}>
          ideas into products <span style={{ color: "var(--hcm-cobalt)" }}>—</span> ideas into products <span style={{ color: "var(--hcm-subtle)" }}>—</span> ideas into products <span style={{ color: "var(--hcm-cobalt)" }}>—</span>
        </div>
      </section>

      <section id="hcm-contact" className="hcm-contact">
        <p className="hcm-kicker">[ Have a bold idea? ]</p>
        <h2 className="hcm-big-cta">let&apos;s talk.</h2>
        {email && (
          <p style={{ fontFamily: "var(--hcm-mono)", fontSize: 18, margin: "0 0 28px" }}>
            <a href={`mailto:${email}`} style={{ color: "var(--hcm-ink)" }}>{email}</a>
          </p>
        )}
        <div className="hcm-cta-row" style={{ justifyContent: "center" }}>
          {email && <button type="button" className="hcm-pill-light" onClick={copyEmail}>Copy Email</button>}
          {email && <a href={`mailto:${email}`} className="hcm-pill-dark">Start a Project ↗</a>}
        </div>
      </section>
    </>
  );
}

export function About({ data }) {
  return (
    <section className="hcm-statement" style={{ borderTop: 0 }}>
      <div className="hcm-inner">
        <p className="hcm-kicker">[ About ]</p>
        <h1 className="hcm-h2" style={{ marginBottom: 18 }}>{data.section_titles?.profile || "About"}</h1>
        <p className="hcm-bio">{data.basics?.summary}</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 24, marginTop: 32 }}>
          {(data.skills || []).map((g) => (
            <div key={g.category} style={{ padding: 20, background: "#fff", border: "1px solid var(--hcm-border)", borderRadius: 16 }}>
              <div className="hcm-kicker" style={{ marginBottom: 8 }}>{g.category}</div>
              <p style={{ margin: 0, fontSize: 14, color: "var(--hcm-muted)", lineHeight: 1.6 }}>{(g.items || []).join(" / ")}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Projects({ data, basePath = "", LinkComponent = Link }) {
  return (
    <section className="hcm-work">
      <div className="hcm-inner">
        <div className="hcm-work-head">
          <div>
            <p className="hcm-kicker" style={{ marginBottom: 6 }}>[ Selected Work ]</p>
            <h1 className="hcm-h2">{data.section_titles?.projects || "Featured Builds"}</h1>
          </div>
        </div>
        {(data.projects || []).map((p, i) => (
          <LinkComponent key={projectSlug(p)} href={pagePath(basePath, `projects/${projectSlug(p)}`)} className="hcm-row">
            <span className="hcm-row-num">{String(i + 1).padStart(2, "0")}</span>
            <div className="hcm-row-thumb" style={{ background: i % 2 === 1 ? "var(--hcm-cobalt)" : "var(--hcm-ink)" }}>
              {p.image ? <img src={p.image} alt={p.title} /> : initials(p.title)}
            </div>
            <div>
              <h3 className="hcm-row-title">{p.title}</h3>
              {p.description && <p className="hcm-row-desc">{p.description}</p>}
            </div>
            <span className="hcm-row-arrow">↗</span>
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
    <section className="hcm-statement" style={{ borderTop: 0 }}>
      <div className="hcm-inner">
        <LinkComponent href={pagePath(basePath, "projects")} className="hcm-pill-light" style={{ marginBottom: 24 }}>← Back to work</LinkComponent>
        <p className="hcm-kicker">{[project.category, project.year].filter(Boolean).join(" / ") || "CASE STUDY"}</p>
        <h1 className="hcm-h2" style={{ marginBottom: 16 }}>{project.title}</h1>
        <p className="hcm-bio">{project.description}</p>
        {project.image && (
          <div style={{ borderRadius: 20, overflow: "hidden", border: "1px solid var(--hcm-border)", marginBottom: 24 }}>
            <ImageMotion source={project.image} config={{ ...data?.image_motion, ...(project.image_effect ? { effect: project.image_effect } : {}) }} label={`Play animation for ${project.title}`}>
              <img src={project.image} alt={project.title} style={{ width: "100%", display: "block", maxHeight: 420, objectFit: "cover" }} />
            </ImageMotion>
          </div>
        )}
        {project.highlights?.length > 0 && (
          <ul style={{ fontSize: 15, lineHeight: 1.75, color: "var(--hcm-muted)", marginBottom: 24 }}>
            {project.highlights.map((h, i) => <li key={i}>{h}</li>)}
          </ul>
        )}
        <div className="hcm-cta-row">
          {live && <a href={live} target="_blank" rel="noopener noreferrer" className="hcm-pill-dark">Live Project ↗</a>}
          {github && <a href={github} target="_blank" rel="noopener noreferrer" className="hcm-pill-light">Source Code ↗</a>}
        </div>
      </div>
    </section>
  );
}

export function Contact({ data }) {
  const email = safeEmail(data.basics?.email);
  return (
    <section className="hcm-contact">
      <p className="hcm-kicker">[ Contact ]</p>
      <h1 className="hcm-big-cta">let&apos;s talk.</h1>
      <div className="hcm-cta-row" style={{ justifyContent: "center" }}>
        {email && <a href={`mailto:${email}`} className="hcm-pill-dark">{email} ↗</a>}
        {safeHttpUrl(data.basics?.github) && <a href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer" className="hcm-pill-light">GitHub ↗</a>}
        {safeHttpUrl(data.basics?.linkedin) && <a href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer" className="hcm-pill-light">LinkedIn ↗</a>}
      </div>
    </section>
  );
}
