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
    .toUpperCase() || "OS";

export const projectSlug = (project) =>
  project?.slug ||
  String(project?.title || "project")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") ||
  "project";

function useIstClock() {
  const [parts, setParts] = useState({ hh: "--", mm: "--", ss: "--" });
  useEffect(() => {
    const tick = () => {
      try {
        const list = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).formatToParts(new Date());
        setParts({
          hh: list.find((p) => p.type === "hour")?.value || "--",
          mm: list.find((p) => p.type === "minute")?.value || "--",
          ss: list.find((p) => p.type === "second")?.value || "--",
        });
      } catch {}
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return parts;
}

function TiltCard({ className = "", style = {}, children, onClick }) {
  const ref = useRef(null);
  function handleMove(e) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--spot-x", `${x}px`);
    el.style.setProperty("--spot-y", `${y}px`);
    const rx = (y / rect.height - 0.5) * -4;
    const ry = (x / rect.width - 0.5) * 4;
    el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  }
  function handleLeave() {
    if (ref.current) ref.current.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
  }
  return (
    <div
      ref={ref}
      className={`bos-card ${className}`}
      style={style}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

function NeuralGlobe() {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    let gw = 320;
    let gh = 200;
    let rotY = 0;
    let rotX = 0.28;
    let drag = false;
    let lastX = 0;
    let lastY = 0;
    let tick = 0;
    let raf = 0;

    const nodes = Array.from({ length: 64 }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 64);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return {
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.sin(phi) * Math.sin(theta),
        z: Math.cos(phi),
      };
    });

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      gw = canvas.width = Math.max(180, Math.floor(r.width));
      gh = canvas.height = Math.max(150, Math.floor(r.height));
    };
    resize();

    const onDown = (e) => { drag = true; lastX = e.clientX; lastY = e.clientY; };
    const onUp = () => { drag = false; };
    const onMove = (e) => {
      if (!drag) return;
      rotY += (e.clientX - lastX) * 0.008;
      rotX += (e.clientY - lastY) * 0.008;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    wrap.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("resize", resize);

    const frame = () => {
      tick += 0.015;
      if (!drag) rotY += 0.0045;
      ctx.clearRect(0, 0, gw, gh);
      const cx = gw / 2;
      const cy = gh / 2;
      const rad = Math.min(gw, gh) * 0.38;

      const pts = nodes.map((n) => {
        const x1 = n.x * Math.cos(rotY) - n.z * Math.sin(rotY);
        const z1 = n.x * Math.sin(rotY) + n.z * Math.cos(rotY);
        const y1 = n.y * Math.cos(rotX) - z1 * Math.sin(rotX);
        const z2 = n.y * Math.sin(rotX) + z1 * Math.cos(rotX);
        const sc = 2.4 / (2.9 - z2);
        return { x: cx + x1 * rad * sc, y: cy + y1 * rad * sc, z: z2, sc };
      });

      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (d < 46) {
            const alpha = (1 - d / 46) * 0.35;
            const pulse = (i + j) % 29 === 0 && Math.sin(tick * 3 + i) > 0.4;
            ctx.strokeStyle = pulse
              ? `rgba(245, 158, 11, ${Math.min(0.95, alpha + 0.45)})`
              : `rgba(34, 211, 238, ${alpha})`;
            ctx.lineWidth = pulse ? 1.5 : 0.8;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }

      pts.forEach((p, idx) => {
        const pulse = idx % 13 === 0 && Math.sin(tick * 4 + idx) > 0.5;
        ctx.fillStyle = pulse ? "#f59e0b" : p.z > 0.1 ? "#22d3ee" : "rgba(34, 211, 238, 0.4)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.4, p.sc * (pulse ? 2.8 : 1.9)), 0, Math.PI * 2);
        ctx.fill();
      });

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      wrap.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div ref={wrapRef} className="bos-globe-wrap">
      <canvas ref={canvasRef} className="bos-globe-canvas" />
      <div className="bos-globe-note">NODES: 64 · DRAG TO ROTATE</div>
    </div>
  );
}

function ActivityHeatmap() {
  const [tip, setTip] = useState("Hover any square to inspect activity.");
  const cells = useMemo(() => {
    const palette = ["rgba(255,255,255,0.05)", "#164e63", "#0e7490", "#06b6d4", "#22d3ee"];
    const now = new Date();
    let total = 0;
    const list = [];
    for (let i = 139; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const seed = (i * 37 + 13) % 17;
      const count = seed < 5 ? 0 : seed < 9 ? 2 : seed < 13 ? 5 : seed < 16 ? 9 : 14;
      total += count;
      const lvl = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
      list.push({
        key: i,
        count,
        color: palette[lvl],
        label: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      });
    }
    return { list, total };
  }, []);

  return (
    <div>
      <div className="bos-kicker" style={{ marginBottom: 4 }}>
        <span style={{ color: "#f8fafc", fontSize: 13, fontFamily: "var(--bos-display)", fontWeight: 700, textTransform: "none", letterSpacing: 0 }}>
          Contribution Activity
        </span>
        <span style={{ color: "var(--bos-cyan)" }}>{cells.total} commits</span>
      </div>
      <div className="bos-heat-grid">
        {cells.list.map((c) => (
          <div
            key={c.key}
            className="bos-heat-cell"
            style={{ background: c.color }}
            onMouseEnter={() => setTip(`${c.count} commits on ${c.label}`)}
          />
        ))}
      </div>
      <div className="bos-heat-tip">{tip}</div>
    </div>
  );
}

function TerminalPanel({ data, full = false }) {
  const [input, setInput] = useState("");
  const [lines, setLines] = useState([
    { type: "sys", text: "Bento OS v2.4 ready. Type help, whoami, projects, skills, contact, or matrix." },
  ]);
  const outRef = useRef(null);

  useEffect(() => {
    if (outRef.current) outRef.current.scrollTop = outRef.current.scrollHeight;
  }, [lines]);

  function run(e) {
    e.preventDefault();
    const raw = input.trim();
    if (!raw) return;
    const cmd = raw.toLowerCase();
    setInput("");
    if (cmd === "clear") {
      setLines([]);
      return;
    }
    const projects = (data.projects || []).map((p, i) => `[0${i + 1}] ${p.title}${p.category ? ` (${p.category})` : ""}`).join(" · ") || "No projects yet.";
    const skills = (data.skills || []).flatMap((g) => g.items || []).slice(0, 12).join(" · ") || "No skills listed.";
    const map = {
      help: "Commands: help · whoami · projects · skills · contact · date · matrix · clear",
      whoami: `${data.basics?.full_name || "Builder"} — ${data.basics?.headline || "Developer"}${data.basics?.location ? ` · ${data.basics.location}` : ""}`,
      projects,
      skills,
      contact: `${safeEmail(data.basics?.email) || "No email added"}${safeHttpUrl(data.basics?.github) ? ` · ${safeHttpUrl(data.basics.github)}` : ""}`,
      date: new Date().toLocaleString(),
      matrix: "01001011 01000101 01000101 01010000 00100000 01010011 01001000 01001001 01010000 01010000 01001001 01001110 01000111",
    };
    setLines((prev) => [
      ...prev,
      { type: "cmd", text: raw },
      { type: map[cmd] ? "out" : "err", text: map[cmd] || `Command not found: ${cmd}. Type help.` },
    ]);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div className="bos-term-head">
        <div className="bos-term-dots">
          <i style={{ background: "#f43f5e" }} />
          <i style={{ background: "#fbbf24" }} />
          <i style={{ background: "#34d399" }} />
          <span style={{ fontFamily: "var(--bos-mono)", fontSize: 10, color: "var(--bos-muted)", marginLeft: 6 }}>
            {full ? "bento-os — bash" : "mini-shell"}
          </span>
        </div>
        <span style={{ fontFamily: "var(--bos-mono)", fontSize: 10, color: "rgba(34,211,238,0.8)" }}>type: help</span>
      </div>
      <div ref={outRef} className={`bos-term-out ${full ? "bos-term-full" : ""}`}>
        {lines.map((l, i) => (
          <div
            key={i}
            style={{
              color:
                l.type === "cmd"
                  ? "#f8fafc"
                  : l.type === "err"
                  ? "#fb7185"
                  : l.type === "sys"
                  ? "#64748b"
                  : "#22d3ee",
            }}
          >
            {l.type === "cmd" ? `$ ${l.text}` : l.text}
          </div>
        ))}
      </div>
      <form className={`bos-term-form ${full ? "bos-term-form-lg" : ""}`} onSubmit={run}>
        <span>{full ? "guest@bento-os:~$" : "$"}</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="enter command..."
          autoComplete="off"
        />
      </form>
    </div>
  );
}

function CaseStudyDrawer({ project, basePath, LinkComponent, onClose }) {
  if (!project) return null;
  const github = safeHttpUrl(project.links?.github);
  const live = safeHttpUrl(project.links?.live);
  return (
    <>
      <div className="bos-backdrop" onClick={onClose} />
      <aside className="bos-drawer" role="dialog" aria-modal="true" aria-label={project.title}>
        <div className="bos-drawer-head">
          <div>
            {(project.category || project.year) && (
              <span className="bos-mock-tag" style={{ display: "inline-block", marginBottom: 10 }}>
                {[project.category, project.year].filter(Boolean).join(" / ")}
              </span>
            )}
            <h2 style={{ margin: 0, fontSize: 26, lineHeight: 1.15 }}>{project.title}</h2>
          </div>
          <button type="button" className="bos-drawer-close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div style={{ flex: 1, padding: "22px 0", display: "flex", flexDirection: "column", gap: 20 }}>
          {project.description && (
            <div>
              <div className="bos-kicker" style={{ marginBottom: 6 }}>Overview</div>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: "#cbd5e1" }}>{project.description}</p>
            </div>
          )}
          {project.highlights?.length > 0 && (
            <div>
              <div className="bos-kicker" style={{ marginBottom: 8 }}>Highlights</div>
              <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 8, fontSize: 13.5, color: "#cbd5e1", lineHeight: 1.55 }}>
                {project.highlights.map((h, i) => <li key={i}>{h}</li>)}
              </ul>
            </div>
          )}
          {project.tech_stack?.length > 0 && (
            <div>
              <div className="bos-kicker" style={{ marginBottom: 8 }}>Tech Stack</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {project.tech_stack.map((t) => (
                  <span key={t} className="bos-mock-tag" style={{ color: "#f1f5f9", border: "1px solid rgba(255,255,255,0.12)", padding: "5px 10px" }}>
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 10, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          {live && <a href={live} target="_blank" rel="noopener noreferrer" className="bos-btn-primary" style={{ flex: 1, justifyContent: "center" }}>Live Demo ↗</a>}
          {github && <a href={github} target="_blank" rel="noopener noreferrer" className="bos-btn-ghost" style={{ flex: 1, justifyContent: "center" }}>Source</a>}
          <LinkComponent href={pagePath(basePath, `projects/${projectSlug(project)}`)} className="bos-btn-ghost" style={{ flex: 1, justifyContent: "center" }}>
            Full Page
          </LinkComponent>
        </div>
      </aside>
    </>
  );
}

export function PortfolioShell({ data, basePath = "", active = "home", children, LinkComponent = Link, theme = "cobalt", presentation = {} }) {
  const nav = [
    ["overview", "Overview", homePath(basePath)],
    ["projects", "Projects", pagePath(basePath, "projects")],
    ["about", "Stack", pagePath(basePath, "about")],
    ["contact", "Contact", pagePath(basePath, "contact")],
  ];

  return (
    <PortfolioMotion theme={theme} presentation={{ ...presentation, portfolioLayout: "bento-grid" }}>
      <div className="bos-root" data-force-motion="true">
        <div className="bos-grid-bg" aria-hidden="true" />
        <div className="bos-glow-bg" aria-hidden="true" />
        <div className="bos-layout">
          <aside className="bos-dock" aria-label="Workspace navigation">
            <LinkComponent href={homePath(basePath)} className="bos-brand">
              <div className="bos-monogram">{initials(data.basics?.full_name)}</div>
              <div className="bos-brand-text">
                <div className="bos-brand-name">{data.basics?.full_name || "Portfolio"}</div>
                <div className="bos-brand-ver">BENTO.OS v2.4</div>
              </div>
            </LinkComponent>

            <nav className="bos-nav">
              {nav.map(([key, label, href]) => (
                <LinkComponent
                  key={key}
                  href={href}
                  className="bos-dock-item"
                  data-active={(active === "home" && key === "overview") || active === key ? "true" : "false"}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    {key === "overview" && <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>}
                    {key === "projects" && <path strokeLinecap="round" strokeLinejoin="round" d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />}
                    {key === "about" && <path strokeLinecap="round" strokeLinejoin="round" d="M12 2l9 4.5-9 4.5-9-4.5L12 2zM3 12l9 4.5 9-4.5M3 17.5L12 22l9-4.5" />}
                    {key === "contact" && <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>}
                  </svg>
                  <span>{label}</span>
                </LinkComponent>
              ))}
            </nav>

            <div className="bos-dock-foot">
              <i className="bos-live-dot" aria-hidden="true" />
              <span>SYS.ONLINE</span>
            </div>
          </aside>

          <main className="bos-main">{children}</main>
        </div>
      </div>
    </PortfolioMotion>
  );
}

function ProjectCard({ project, index, onOpen }) {
  const accent = index % 3 === 1 ? "#f59e0b" : index % 3 === 2 ? "#34d399" : "#22d3ee";
  return (
    <TiltCard className="bos-project-card" onClick={() => onOpen(project)}>
      <div className="bos-inner" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div>
          <div className="bos-project-mock">
            {project.image ? (
              <img src={project.image} alt={project.title} />
            ) : (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="bos-mock-tag" style={{ color: accent }}>{project.category || `MODULE 0${index + 1}`}</span>
                  <span style={{ width: 8, height: 8, borderRadius: 999, background: accent }} />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div className="bos-mock-line" style={{ width: "74%" }} />
                  <div className="bos-mock-line" style={{ width: "48%", background: accent, opacity: 0.6 }} />
                </div>
              </>
            )}
          </div>
          <h3 className="bos-project-title">{project.title}</h3>
          {project.description && <p className="bos-project-desc">{project.description}</p>}
        </div>
        <div className="bos-project-foot">
          <span>{(project.tech_stack || []).slice(0, 2).join(" · ") || project.year || "Build"}</span>
          <span style={{ color: "var(--bos-cyan)" }}>Inspect ↗</span>
        </div>
      </div>
    </TiltCard>
  );
}

export function Home({ data, basePath = "", LinkComponent = Link }) {
  const clock = useIstClock();
  const [view, setView] = useState("overview");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [toast, setToast] = useState("");
  const email = safeEmail(data.basics?.email);
  const skillCount = (data.skills || []).reduce((sum, g) => sum + (g.items?.length || 0), 0);
  const categories = useMemo(() => {
    const set = new Set((data.projects || []).map((p) => p.category).filter(Boolean));
    return ["All", ...set];
  }, [data.projects]);
  const visibleProjects = filter === "All" ? (data.projects || []) : (data.projects || []).filter((p) => p.category === filter);

  function copyEmail() {
    if (!email) return;
    try {
      navigator.clipboard?.writeText(email);
    } catch {}
    setToast(`Copied: ${email}`);
    setTimeout(() => setToast(""), 2200);
  }

  return (
    <div className="bos-view-fade">
      {toast && <div className="bos-toast">● {toast}</div>}

      <div className="bos-status-bar">
        <div className="bos-status-left">
          <i className="bos-live-dot" aria-hidden="true" />
          <span>SYS.ONLINE</span>
          <span style={{ opacity: 0.3 }}>/</span>
          <span className="bos-status-view">{view}</span>
        </div>
        <div className="bos-filters">
          {["overview", "projects", "terminal", "stack"].map((tab) => (
            <button
              key={tab}
              type="button"
              className="bos-filter-btn"
              data-active={view === tab ? "true" : "false"}
              onClick={() => setView(tab)}
              style={{ textTransform: "uppercase" }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {view === "overview" && (
        <div className="bos-bento">
          <TiltCard className="bos-span-7">
            <div className="bos-orb" aria-hidden="true" />
            <div className="bos-inner bos-identity">
              <div>
                <div className="bos-pill-live">
                  <i className="bos-live-dot" aria-hidden="true" />
                  <span>{data.basics?.location || "Open For Work"}</span>
                </div>
                <h1 className="bos-name">{data.basics?.full_name || "Portfolio"}</h1>
                {data.basics?.headline && <p className="bos-role">{data.basics.headline}</p>}
                {data.basics?.summary && <p className="bos-bio">{data.basics.summary}</p>}
              </div>
              <div className="bos-actions">
                {email ? (
                  <button type="button" className="bos-btn-primary" onClick={copyEmail}>Copy Email</button>
                ) : (
                  <button type="button" className="bos-btn-primary" onClick={() => setView("projects")}>View Projects</button>
                )}
                <button type="button" className="bos-btn-ghost" onClick={() => setView("terminal")}>Open Terminal</button>
                {email && <span className="bos-email-inline">{email}</span>}
              </div>
            </div>
          </TiltCard>

          <TiltCard className="bos-span-5">
            <div className="bos-inner">
              <div className="bos-kicker">
                <span style={{ color: "var(--bos-cyan)" }}>● Neural Mesh // 3D</span>
                <span>Interactive</span>
              </div>
              <NeuralGlobe />
            </div>
          </TiltCard>

          <TiltCard className="bos-span-4">
            <div className="bos-inner" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div className="bos-kicker">
                <span>Local Time // IST</span>
                <span style={{ color: "var(--bos-amber)" }}>● UTC+5:30</span>
              </div>
              <div className="bos-clock">
                {clock.hh}<span className="bos-colon">:</span>{clock.mm}<span className="bos-colon">:</span>
                <span style={{ color: "var(--bos-cyan)" }}>{clock.ss}</span>
              </div>
              <div className="bos-clock-foot">
                <span style={{ color: "#e2e8f0" }}>{data.basics?.location || "Available Remote"}</span>
                <span style={{ fontFamily: "var(--bos-mono)", fontSize: 10 }}>LIVE</span>
              </div>
            </div>
          </TiltCard>

          <TiltCard className="bos-span-4">
            <div className="bos-inner">
              <TerminalPanel data={data} />
            </div>
          </TiltCard>

          <TiltCard className="bos-span-4">
            <div className="bos-inner" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div className="bos-kicker">Quick Connect</div>
              <div className="bos-links-grid">
                {safeHttpUrl(data.basics?.github) && <a className="bos-quick-link" href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer"><span>GitHub</span><span>↗</span></a>}
                {safeHttpUrl(data.basics?.linkedin) && <a className="bos-quick-link" href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer"><span>LinkedIn</span><span>↗</span></a>}
                {safeHttpUrl(data.basics?.website) && <a className="bos-quick-link" href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer"><span>Website</span><span>↗</span></a>}
                {email && <a className="bos-quick-link" href={`mailto:${email}`}><span>Email</span><span>↗</span></a>}
              </div>
            </div>
          </TiltCard>

          <TiltCard className="bos-span-8">
            <div className="bos-inner">
              <ActivityHeatmap />
            </div>
          </TiltCard>

          <TiltCard className="bos-span-4">
            <div className="bos-inner">
              <div className="bos-kicker">System Telemetry</div>
              <div className="bos-stats-grid">
                <div className="bos-stat-box">
                  <div className="bos-stat-val" style={{ color: "var(--bos-cyan)" }}>{data.projects?.length || 0}</div>
                  <div className="bos-stat-label">Projects</div>
                </div>
                <div className="bos-stat-box">
                  <div className="bos-stat-val" style={{ color: "var(--bos-amber)" }}>{skillCount}</div>
                  <div className="bos-stat-label">Skills</div>
                </div>
                <div className="bos-stat-box">
                  <div className="bos-stat-val">{data.experience?.length || 0}</div>
                  <div className="bos-stat-label">Roles</div>
                </div>
                <div className="bos-stat-box">
                  <div className="bos-stat-val" style={{ color: "var(--bos-emerald)" }}>60fps</div>
                  <div className="bos-stat-label">UI Motion</div>
                </div>
              </div>
            </div>
          </TiltCard>

          {!data.hidden_sections?.includes("projects") && (data.projects?.length || 0) > 0 && (
            <>
              <div className="bos-span-12 bos-section-bar">
                <h2>[ Featured Modules — Click to inspect ]</h2>
                <button type="button" className="bos-text-btn" onClick={() => setView("projects")}>View All ↗</button>
              </div>
              <div className="bos-span-12 bos-projects-grid">
                {data.projects.slice(0, 4).map((p, i) => (
                  <ProjectCard key={projectSlug(p)} project={p} index={i} onOpen={setSelected} />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {view === "projects" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="bos-section-bar" style={{ flexWrap: "wrap" }}>
            <h2 style={{ fontSize: 13, color: "#f8fafc" }}>Projects Command Grid</h2>
            <div className="bos-filters">
              {categories.map((cat) => (
                <button key={cat} type="button" className="bos-filter-btn" data-active={filter === cat ? "true" : "false"} onClick={() => setFilter(cat)}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div className="bos-projects-grid">
            {visibleProjects.map((p, i) => (
              <ProjectCard key={projectSlug(p)} project={p} index={i} onOpen={setSelected} />
            ))}
          </div>
        </div>
      )}

      {view === "terminal" && (
        <TiltCard>
          <div className="bos-inner">
            <TerminalPanel data={data} full />
          </div>
        </TiltCard>
      )}

      {view === "stack" && (
        <div className="bos-bento">
          <TiltCard className="bos-span-7">
            <div className="bos-inner">
              <div className="bos-kicker" style={{ color: "var(--bos-cyan)" }}>Core Constellation</div>
              <div className="bos-stack-grid">
                {(data.skills || []).map((g) => (
                  <div key={g.category} className="bos-stack-tile">
                    <div style={{ fontWeight: 700, fontSize: 13, color: "#f8fafc" }}>{g.category}</div>
                    <div style={{ fontFamily: "var(--bos-mono)", fontSize: 10.5, color: "var(--bos-muted)", marginTop: 6, lineHeight: 1.5 }}>
                      {(g.items || []).join(" · ")}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TiltCard>

          <TiltCard className="bos-span-5">
            <div className="bos-inner">
              <div className="bos-kicker" style={{ color: "var(--bos-amber)" }}>Experience &amp; Education</div>
              <div className="bos-timeline">
                {(data.experience || []).map((e, i) => (
                  <div key={`exp-${i}`} className="bos-tl-item">
                    <i className="bos-tl-dot" aria-hidden="true" />
                    <div style={{ fontFamily: "var(--bos-mono)", fontSize: 10, color: "var(--bos-cyan)" }}>
                      {[e.start_date, e.end_date].filter(Boolean).join(" – ") || "ROLE"}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15, marginTop: 2 }}>{e.role}</div>
                    {e.company && <div style={{ fontSize: 12.5, color: "var(--bos-muted)", marginTop: 2 }}>{e.company}</div>}
                  </div>
                ))}
                {(data.education || []).map((edu, i) => (
                  <div key={`edu-${i}`} className="bos-tl-item">
                    <i className="bos-tl-dot" style={{ background: "var(--bos-amber)" }} aria-hidden="true" />
                    <div style={{ fontFamily: "var(--bos-mono)", fontSize: 10, color: "var(--bos-amber)" }}>
                      {[edu.start_year, edu.end_year].filter(Boolean).join(" – ") || "EDU"}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15, marginTop: 2 }}>{edu.institution}</div>
                    <div style={{ fontSize: 12.5, color: "var(--bos-muted)", marginTop: 2 }}>
                      {edu.degree}{edu.field ? ` in ${edu.field}` : ""}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TiltCard>
        </div>
      )}

      <CaseStudyDrawer
        project={selected}
        basePath={basePath}
        LinkComponent={LinkComponent}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}

export function About({ data }) {
  return (
    <div className="bos-bento bos-view-fade">
      <TiltCard className="bos-span-12">
        <div className="bos-inner">
          <div className="bos-kicker" style={{ color: "var(--bos-cyan)" }}>Architecture // Profile</div>
          <h1 className="bos-name" style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)" }}>{data.section_titles?.profile || "About"}</h1>
          <p className="bos-bio">{data.basics?.summary}</p>
        </div>
      </TiltCard>
      {(data.skills || []).map((g) => (
        <TiltCard key={g.category} className="bos-span-4">
          <div className="bos-inner">
            <div className="bos-kicker" style={{ color: "var(--bos-amber)" }}>{g.category}</div>
            <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: "#cbd5e1" }}>{(g.items || []).join(" / ")}</p>
          </div>
        </TiltCard>
      ))}
    </div>
  );
}

export function Projects({ data, basePath = "", LinkComponent = Link }) {
  const [selected, setSelected] = useState(null);
  return (
    <div className="bos-view-fade" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="bos-section-bar">
        <h2 style={{ fontSize: 13, color: "#f8fafc" }}>{data.section_titles?.projects || "Projects Command Grid"}</h2>
      </div>
      <div className="bos-projects-grid">
        {(data.projects || []).map((p, i) => (
          <ProjectCard key={projectSlug(p)} project={p} index={i} onOpen={setSelected} />
        ))}
      </div>
      <CaseStudyDrawer project={selected} basePath={basePath} LinkComponent={LinkComponent} onClose={() => setSelected(null)} />
    </div>
  );
}

export function ProjectDetail({ project, data, basePath = "", LinkComponent = Link }) {
  const github = safeHttpUrl(project.links?.github);
  const live = safeHttpUrl(project.links?.live);
  return (
    <TiltCard className="bos-view-fade">
      <div className="bos-inner" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <LinkComponent href={pagePath(basePath, "projects")} className="bos-text-btn" style={{ alignSelf: "flex-start" }}>← Back to projects</LinkComponent>
        <div>
          <div className="bos-kicker" style={{ color: "var(--bos-cyan)" }}>{[project.category, project.year].filter(Boolean).join(" / ") || "Case Study"}</div>
          <h1 className="bos-name" style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)" }}>{project.title}</h1>
          {project.description && <p className="bos-bio">{project.description}</p>}
        </div>
        {project.image && (
          <div style={{ borderRadius: 14, overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)" }}>
            <ImageMotion source={project.image} config={{ ...data?.image_motion, ...(project.image_effect ? { effect: project.image_effect } : {}) }} label={`Play animation for ${project.title}`}>
              <img src={project.image} alt={project.title} style={{ width: "100%", display: "block", maxHeight: 420, objectFit: "cover" }} />
            </ImageMotion>
          </div>
        )}
        {project.highlights?.length > 0 && (
          <ul style={{ margin: 0, paddingLeft: 18, color: "#cbd5e1", fontSize: 14, lineHeight: 1.7 }}>
            {project.highlights.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        )}
        <div className="bos-actions">
          {live && <a className="bos-btn-primary" href={live} target="_blank" rel="noopener noreferrer">Live Demo ↗</a>}
          {github && <a className="bos-btn-ghost" href={github} target="_blank" rel="noopener noreferrer">Source Code ↗</a>}
        </div>
      </div>
    </TiltCard>
  );
}

export function Contact({ data }) {
  const email = safeEmail(data.basics?.email);
  return (
    <TiltCard className="bos-view-fade">
      <div className="bos-inner" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div className="bos-kicker" style={{ color: "var(--bos-cyan)" }}>Initiate Contact</div>
        <h1 className="bos-name" style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)" }}>Get in touch.</h1>
        <div className="bos-links-grid" style={{ maxWidth: 520 }}>
          {email && <a className="bos-quick-link" href={`mailto:${email}`}><span>{email}</span><span>↗</span></a>}
          {safeHttpUrl(data.basics?.github) && <a className="bos-quick-link" href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer"><span>GitHub</span><span>↗</span></a>}
          {safeHttpUrl(data.basics?.linkedin) && <a className="bos-quick-link" href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer"><span>LinkedIn</span><span>↗</span></a>}
          {safeHttpUrl(data.basics?.website) && <a className="bos-quick-link" href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer"><span>Website</span><span>↗</span></a>}
        </div>
      </div>
    </TiltCard>
  );
}
