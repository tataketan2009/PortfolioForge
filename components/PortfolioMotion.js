"use client";
import { useEffect, useRef } from "react";
import { presentationStyle, designStyleId } from "../lib/presentation.mjs";

export default function PortfolioMotion({ children, theme = "cobalt", presentation = {} }) {
  const root = useRef(null);
  useEffect(() => {
    const element = root.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer;
    function setup() {
      observer?.disconnect();
      const items = element.querySelectorAll("[data-reveal]");
      if (preference.matches || !("IntersectionObserver" in window)) {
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
      }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });
      items.forEach(item => {
        if (item.dataset.revealState === "visible") return;
        const rect = item.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          item.dataset.revealState = "visible";
        } else {
          item.dataset.revealState = "pending";
          observer.observe(item);
        }
      });
    }
    setup();
    preference.addEventListener("change", setup);
    return () => {
      observer?.disconnect();
      preference.removeEventListener("change", setup);
      element.querySelectorAll("[data-reveal-state]").forEach(item => delete item.dataset.revealState);
    };
  }, [children]);
  return <div className="portfolio-theme" data-theme={theme} data-font={presentation.font}
    data-design-style={designStyleId(presentation.designStyle)}
    data-density={presentation.density} data-hero={presentation.hero} data-custom-accent={presentation.accent ? "true" : undefined}
    style={presentationStyle(presentation)} ref={root}>{children}</div>;
}
