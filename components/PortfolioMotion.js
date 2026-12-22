"use client";
import { useEffect, useRef } from "react";
import { presentationStyle, designStyleId, portfolioLayoutId } from "../lib/presentation.mjs";

const AUTO_REVEAL_SELECTOR = [
  "[data-reveal]",
  ".project-card",
  ".ss-card",
  ".ss-exp",
  ".bg-card",
  ".bg-project",
  ".pc-row",
  ".es-project",
  ".es-about-col",
  ".om-card",
  ".ag-piece",
  ".kb-slab",
  ".kb-panel",
  ".imp-card",
  ".cel-card",
  ".rd-col",
  ".rd-dossier-item",
  ".rd-ledger-row",
  ".ci-card",
  ".ci-trow",
  "main section",
].join(", ");

export default function PortfolioMotion({ children, theme = "cobalt", presentation = {} }) {
  const root = useRef(null);
  const bar = useRef(null);
  const rippleLayer = useRef(null);
  const timers = useRef([]);
  const forceMotion = Boolean(presentation.imageMotion?.allowReducedMotion);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer;
    let raf = 0;

    function updateScrollVars() {
      raf = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / max));
      element.style.setProperty("--pm-scroll-y", `${window.scrollY.toFixed(1)}px`);
      element.style.setProperty("--pm-scroll-progress", progress.toFixed(4));
      if (bar.current) {
        bar.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
    }

    function onScroll() {
      if (!raf) raf = requestAnimationFrame(updateScrollVars);
    }

    function onClick(event) {
      if (preference.matches && !forceMotion) return;
      const layer = rippleLayer.current;
      if (!layer) return;
      // Avoid duplicating dedicated shockwaves in royal layouts that already render their own.
      const layout = element.dataset.portfolioLayout;
      if (layout === "imperial-sovereign" || layout === "celestial-throne") return;

      const dot = document.createElement("span");
      dot.className = "pm-click-ripple";
      dot.style.left = `${event.clientX}px`;
      dot.style.top = `${event.clientY}px`;
      const interactive = Boolean(event.target?.closest?.("a, button, [role='button'], .bg-card, .ci-card, .om-card, .kb-slab, .ag-piece, .project-card"));
      if (interactive) dot.classList.add("is-interactive");
      layer.appendChild(dot);

      const timer = window.setTimeout(() => dot.remove(), 680);
      timers.current.push(timer);
    }

    function setup() {
      observer?.disconnect();
      const rawItems = Array.from(element.querySelectorAll(AUTO_REVEAL_SELECTOR));
      // Avoid double-hiding a parent and its already-tracked child inside hero sections.
      const items = rawItems.filter((node, idx) => {
        if (node.closest(".om-hero, .imp-hero, .cel-hero, .rd-hero, .ci-hero")) return node.hasAttribute("data-reveal");
        return rawItems.indexOf(node) === idx;
      });

      if ((preference.matches && !forceMotion) || !("IntersectionObserver" in window)) {
        items.forEach(item => delete item.dataset.revealState);
        return;
      }

      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.dataset.revealState = "visible";
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -18px 0px" });

      items.forEach((item, index) => {
        if (item.dataset.revealState === "visible") return;
        if (!item.style.getPropertyValue("--reveal-delay")) {
          item.style.setProperty("--reveal-delay", `${(index % 6) * 55}ms`);
        }
        const rect = item.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
          item.dataset.revealState = "visible";
        } else {
          item.dataset.revealState = "pending";
          observer.observe(item);
        }
      });
    }

    setup();
    updateScrollVars();
    window.addEventListener("scroll", onScroll, { passive: true });
    element.addEventListener("click", onClick);
    preference.addEventListener("change", setup);

    return () => {
      observer?.disconnect();
      if (raf) cancelAnimationFrame(raf);
      timers.current.forEach(window.clearTimeout);
      timers.current = [];
      if (rippleLayer.current) rippleLayer.current.innerHTML = "";
      window.removeEventListener("scroll", onScroll);
      element.removeEventListener("click", onClick);
      preference.removeEventListener("change", setup);
      element.querySelectorAll("[data-reveal-state]").forEach(item => delete item.dataset.revealState);
    };
  }, [children, forceMotion]);

  return (
    <div
      className="portfolio-theme"
      data-theme={theme}
      data-font={presentation.font}
      data-portfolio-layout={portfolioLayoutId(presentation.portfolioLayout)}
      data-design-style={designStyleId(presentation.designStyle)}
      data-density={presentation.density}
      data-hero={presentation.hero}
      data-force-motion={forceMotion ? "true" : undefined}
      data-custom-accent={presentation.accent ? "true" : undefined}
      style={presentationStyle(presentation)}
      ref={root}
    >
      <div className="pm-scroll-progress" ref={bar} aria-hidden="true" />
      <div className="pm-ripple-layer" ref={rippleLayer} aria-hidden="true" />
      {children}
    </div>
  );
}
