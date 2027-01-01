"use client";
import { useState } from "react";
import { getTemplate } from "../templates";
import { preparePreview } from "../lib/portfolio-draft.mjs";
import { presentDraft } from "../lib/presentation.mjs";

export default function PublicPortfolioView({ draft, showEmail, showLinks, portrait, theme, presentation }) {
  const [page, setPage] = useState("Home");
  const [projectSlug, setProjectSlug] = useState("");
  const data = {
    ...preparePreview(presentDraft(draft, presentation), showEmail, showLinks),
    hidden_sections: presentation?.hidden || [],
  };

  function navigate(href) {
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
    if (href === "/" || !href) setPage("Home");
    else if (href === "/about") setPage("About");
    else if (href === "/projects") setPage("Projects");
    else if (href === "/contact") setPage("Contact");
    else if (href.startsWith("/projects/")) {
      setProjectSlug(href.slice("/projects/".length));
      setPage("ProjectDetail");
    }
  }

  function PublicLink({ href, children, onClick, ...props }) {
    return (
      <a
        {...props}
        href={`#${href === "/" ? "home" : (href || "").replace(/^\//, "")}`}
        onClick={(event) => {
          onClick?.(event);
          event.preventDefault();
          navigate(href);
        }}
      >
        {children}
      </a>
    );
  }

  const template = getTemplate(presentation?.portfolioLayout);
  const Page = template[page] || template.Home;
  const project = data.projects.find((item) => item.slug === projectSlug);
  const active = page === "ProjectDetail" ? "projects" : page.toLowerCase();

  return (
    <>
      <template.PortfolioShell
        data={data}
        active={active}
        LinkComponent={PublicLink}
        theme={theme}
        presentation={presentation}
        portrait={portrait}
      >
        <Page data={data} project={project} portrait={portrait} basePath="" LinkComponent={PublicLink} />
      </template.PortfolioShell>
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Built with PortfolioForge"
        style={{
          position: "fixed",
          right: "14px",
          bottom: "14px",
          zIndex: 9999,
          display: "inline-flex",
          alignItems: "center",
          gap: "7px",
          padding: "7px 12px",
          borderRadius: "999px",
          background: "rgba(9, 9, 11, 0.88)",
          color: "#ffffff",
          border: "1px solid rgba(255, 255, 255, 0.16)",
          backdropFilter: "blur(8px)",
          fontFamily: "var(--font-body), Arial, sans-serif",
          fontSize: "12px",
          fontWeight: 600,
          letterSpacing: "0.01em",
          textDecoration: "none",
          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.25)",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: "7px",
            height: "7px",
            borderRadius: "999px",
            background: "#2563eb",
          }}
        />
        Built with PortfolioForge ↗
      </a>
    </>
  );
}
