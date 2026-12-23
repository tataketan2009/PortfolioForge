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
  );
}
