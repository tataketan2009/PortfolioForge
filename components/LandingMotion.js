"use client";
import { useEffect, useRef, useState } from "react";

export function ScrollProgressBar() {
  useEffect(() => {
    let raf = 0;

    const getScrollTop = () =>
      window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;

    const sectionProgress = (el) => {
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // 0 when top enters bottom of viewport, 1 when bottom passes top
      const total = Math.max(1, vh + r.height * 0.4);
      return Math.min(1, Math.max(0, (vh - r.top) / total));
    };

    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const scrollTop = getScrollTop();
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, scrollTop / max));
      const heroP = Math.min(1, Math.max(0, scrollTop / Math.max(380, window.innerHeight * 0.72)));

      doc.style.setProperty("--pf-scroll-progress", progress.toFixed(4));
      doc.style.setProperty("--pf-scroll-y", `${scrollTop.toFixed(1)}px`);
      doc.style.setProperty("--pf-hero-p", heroP.toFixed(4));

      const gallery = document.querySelector(".landing-gallery-grid");
      const steps = document.querySelector(".landing-steps");
      const callout = document.querySelector(".landing-callout");

      if (gallery) {
        doc.style.setProperty("--pf-gallery-p", sectionProgress(gallery).toFixed(4));
      }
      if (steps) {
        doc.style.setProperty("--pf-steps-p", sectionProgress(steps).toFixed(4));
      }
      if (callout) {
        doc.style.setProperty("--pf-callout-p", sectionProgress(callout).toFixed(4));
      }
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return <div className="pf-scroll-bar" aria-hidden="true" />;
}

export function ScrollRevealObserver() {
  useEffect(() => {
    const root = document.querySelector(".landing-page");
    if (!root) return;

    const animateCount = (el) => {
      if (el.dataset.counted === "1") return;
      el.dataset.counted = "1";
      const target = Number(el.getAttribute("data-count-to"));
      if (!Number.isFinite(target)) return;
      const duration = 950;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.round(target * eased));
        if (t < 1) window.requestAnimationFrame(tick);
        else el.textContent = String(target);
      };
      el.textContent = "0";
      window.requestAnimationFrame(tick);
    };

    const reveal = (el) => {
      if (el.classList.contains("is-in")) return;
      el.classList.add("is-in");
      el.querySelectorAll?.("[data-count-to]").forEach(animateCount);
      if (el.hasAttribute("data-count-to")) animateCount(el);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal(entry.target);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    const targets = root.querySelectorAll("[data-reveal]");
    targets.forEach((el) => observer.observe(el));
    root.querySelectorAll("[data-count-to]").forEach((el) => observer.observe(el));

    // Safety sweep: ensure anything already in viewport on scroll also reveals
    const onScrollCheck = () => {
      const vh = window.innerHeight || 800;
      targets.forEach((el) => {
        if (el.classList.contains("is-in")) return;
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.94 && r.bottom > 0) reveal(el);
      });
    };
    window.addEventListener("scroll", onScrollCheck, { passive: true });
    const timer = window.setTimeout(onScrollCheck, 120);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScrollCheck);
      window.clearTimeout(timer);
    };
  }, []);

  return null;
}

export function TiltPreviewCard({ className = "", style, children }) {
  const ref = useRef(null);

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 16;
    const ry = (x - 0.5) * 18;
    el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--gx", "50%");
    el.style.setProperty("--gy", "50%");
  };

  return (
    <figure
      ref={ref}
      className={`landing-design-card pf-tilt-card ${className}`.trim()}
      style={style}
      data-reveal="card"
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div className="pf-tilt-glare" aria-hidden="true" />
      {children}
    </figure>
  );
}

const ATS_DEMO_BASE = 45; // Name+Headline (15) + short summary (8) + contact (10) + 1 project (12)
const ATS_DEMO_FIXES = [
  { id: "summary", label: "Expand summary to 60+ chars", hint: "Crisp 1–2 sentence role pitch.", gain: 7 },
  { id: "links", label: "Add GitHub or LinkedIn URL", hint: "Gives recruiters instant proof.", gain: 10 },
  { id: "projects", label: "Add 2nd project with live link", hint: "Moves project check from 12 → 20.", gain: 8 },
  { id: "background", label: "Add experience or education", hint: "Populates timeline section.", gain: 15 },
  { id: "skills", label: "List 5+ specific skills", hint: "Unlocks full JD keyword matching.", gain: 15 },
];

export function LandingAtsDemo() {
  const [checked, setChecked] = useState(() => ({
    summary: true,
    links: true,
    projects: true,
    background: true,
    skills: false,
  }));

  const score = ATS_DEMO_FIXES.reduce(
    (sum, item) => sum + (checked[item.id] ? item.gain : 0),
    ATS_DEMO_BASE
  );
  const label = score >= 85 ? "Ready to publish" : score >= 60 ? "Almost ready" : "Needs polish";
  const tone = score >= 85 ? "is-good" : score >= 60 ? "is-mid" : "is-low";

  const toggle = (id) => setChecked((cur) => ({ ...cur, [id]: !cur[id] }));
  const setPreset = (mode) => {
    const next = {};
    for (const item of ATS_DEMO_FIXES) next[item.id] = mode === "after";
    setChecked(next);
  };

  return (
    <div className="landing-ats-card" data-reveal="rise">
      <div className="landing-ats-top">
        <div>
          <p className="landing-ats-kicker">Interactive preview · real publish rubric</p>
          <h3>See what moves your score from 45 → 100.</h3>
        </div>
        <div className="landing-ats-presets" role="group" aria-label="ATS demo presets">
          <button type="button" onClick={() => setPreset("before")} aria-pressed={score === ATS_DEMO_BASE}>
            Before ({ATS_DEMO_BASE})
          </button>
          <button type="button" onClick={() => setPreset("after")} aria-pressed={score === 100}>
            After (100)
          </button>
        </div>
      </div>

      <div className="landing-ats-score-row">
        <div className="landing-ats-compare">
          <div className="landing-ats-num is-before">
            <span>Raw draft</span>
            <strong>{ATS_DEMO_BASE}</strong>
          </div>
          <span className="landing-ats-arrow" aria-hidden="true">→</span>
          <div className={`landing-ats-num ${tone}`}>
            <span>{label}</span>
            <strong>{score}</strong>
          </div>
        </div>
        <div className="landing-ats-meter" aria-label={`Readiness score ${score} out of 100`}>
          <div className={`landing-ats-meter-fill ${tone}`} style={{ width: `${score}%` }} />
        </div>
      </div>

      <ul className="landing-ats-checklist">
        {ATS_DEMO_FIXES.map((item) => {
          const on = Boolean(checked[item.id]);
          return (
            <li key={item.id}>
              <label className={`landing-ats-item ${on ? "is-checked" : ""}`}>
                <input type="checkbox" checked={on} onChange={() => toggle(item.id)} />
                <span className="landing-ats-item-text">
                  <strong>{item.label}</strong>
                  <span>{item.hint}</span>
                </span>
                <span className="landing-ats-gain">+{item.gain} pts</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ScrollLitQuote({ text }) {
  const ref = useRef(null);
  const [progress, setProgress] = useState(0);
  const words = text.split(" ");

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Starts lighting as quote enters lower 85% of viewport, completes by upper 35%
      const start = vh * 0.88;
      const end = vh * 0.34;
      const p = Math.min(1, Math.max(0, (start - r.top) / Math.max(1, start - end)));
      setProgress(p);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <blockquote ref={ref} className="pf-lit-quote">
      {words.map((word, idx) => {
        const threshold = idx / Math.max(1, words.length);
        const lit = progress >= threshold;
        return (
          <span key={idx} className={`pf-lit-word ${lit ? "is-lit" : ""}`}>
            {word}{idx < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </blockquote>
  );
}
