"use client";
import { useState } from "react";
import * as editorial from "../templates/editorial-001";
import { preparePreview } from "../lib/portfolio-draft.mjs";
import { presentDraft } from "../lib/presentation.mjs";

export default function PortfolioPreview({ draft, showEmail, showLinks, portrait, theme, presentation, onBack }) {
  const [page, setPage] = useState("Home");
  const [projectSlug, setProjectSlug] = useState("");
  const data = { ...preparePreview(presentDraft(draft, presentation), showEmail, showLinks), hidden_sections: presentation.hidden };
  function navigate(href) {
    document.getElementById("portfolio-preview")?.scrollIntoView();
    if (href === "/") setPage("Home");
    else if (href === "/about") setPage("About");
    else if (href === "/projects") setPage("Projects");
    else if (href === "/contact") setPage("Contact");
    else if (href.startsWith("/projects/")) {
      setProjectSlug(href.slice("/projects/".length));
      setPage("ProjectDetail");
    }
  }
  function PreviewLink({ href, children, ...props }) {
    return <a {...props} href="#portfolio-preview" onClick={event => { event.preventDefault(); navigate(href); }}>{children}</a>;
  }
  const Page = editorial[page];
  const project = data.projects.find(item => item.slug === projectSlug);
  const active = page === "ProjectDetail" ? "projects" : page.toLowerCase();
  return <div id="portfolio-preview">
    <div className="preview-toolbar">
      <div><strong>Portfolio preview</strong><span> · Private to this session</span></div>
      <button type="button" className="studio-button secondary" onClick={onBack}>← Back to review</button>
    </div>
    <editorial.PortfolioShell data={data} active={active} LinkComponent={PreviewLink} theme={theme} presentation={presentation}>
      <Page data={data} project={project} portrait={portrait} LinkComponent={PreviewLink} />
    </editorial.PortfolioShell>
  </div>;
}
