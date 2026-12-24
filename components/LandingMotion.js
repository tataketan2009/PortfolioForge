"use client";
import { useEffect, useRef } from "react";

export function ScrollProgressBar() {
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / max));
      doc.style.setProperty("--pf-scroll-progress", progress.toFixed(4));
      doc.style.setProperty("--pf-scroll-y", `${Math.min(900, window.scrollY).toFixed(1)}px`);
      doc.style.setProperty("--pf-hero-p", Math.min(1, Math.max(0, window.scrollY / 620)).toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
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

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
      root.querySelectorAll("[data-count-to]").forEach((el) => {
        el.textContent = el.getAttribute("data-count-to");
      });
      return;
    }

    const animateCount = (el) => {
      if (el.dataset.counted === "1") return;
      el.dataset.counted = "1";
      const target = Number(el.getAttribute("data-count-to"));
      if (!Number.isFinite(target)) return;
      const duration = 900;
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

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          el.classList.add("is-in");
          el.querySelectorAll?.("[data-count-to]").forEach(animateCount);
          if (el.hasAttribute("data-count-to")) animateCount(el);
          observer.unobserve(el);
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -48px 0px" }
    );

    const targets = root.querySelectorAll("[data-reveal]");
    targets.forEach((el) => observer.observe(el));

    // Also observe counters directly in case they live inside an already-visible section.
    root.querySelectorAll("[data-count-to]").forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return null;
}

export function TiltPreviewCard({ className = "", style, children }) {
  const ref = useRef(null);

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 14;
    const ry = (x - 0.5) * 16;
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
