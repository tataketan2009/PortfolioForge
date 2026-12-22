"use client";
import { useState } from "react";
import ResumeDocument from "./ResumeDocument";
import { getTemplate } from "../templates";
import { preparePreview } from "../lib/portfolio-draft.mjs";
import { presentDraft } from "../lib/presentation.mjs";

const DEVICES = [
  ["desktop", "Desktop"],
  ["tablet", "Tablet"],
  ["mobile", "Mobile"],
];

function PreviewAnchor({ href, children, onClick, ...props }) {
  return <a href={href} {...props} onClick={event => { onClick?.(event); event.preventDefault(); }} tabIndex={-1}>{children}</a>;
}

export default function LiveDraftPreview({ draft, kind, theme, portrait, showEmail, showLinks, presentation }) {
  const [device, setDevice] = useState("desktop");
  // The editor is an explicit testing surface. Keep visitor preferences intact in the final preview.
  const previewPresentation = { ...presentation, imageMotion: { ...presentation.imageMotion, allowReducedMotion: true } };
  const data = { ...preparePreview(presentDraft(draft, previewPresentation), showEmail, showLinks), hidden_sections: presentation.hidden };
  data.image_motion = { ...data.image_motion, allowReducedMotion: true };

  return <aside className="live-draft-preview">
    <div className="live-preview-label">
      <div><strong>Live preview</strong><span>Updates as you type</span></div>
      <div className="live-device-toggle" role="group" aria-label="Preview viewport size">
        {DEVICES.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={device === id} onClick={() => setDevice(id)}>{label}</button>
        ))}
      </div>
    </div>
    <div className="live-preview-canvas" data-device={device}>
      <div className="live-preview-frame">
        {kind === "resume" ? <ResumeDocument draft={draft} theme={theme} presentation={presentation} showEmail={showEmail} showLinks={showLinks} />
          : (() => { const template = getTemplate(presentation.portfolioLayout); return <div><template.PortfolioShell data={data} active="home" basePath="" theme={theme} presentation={previewPresentation} portrait={portrait} LinkComponent={PreviewAnchor}>
            <template.Home data={data} portrait={portrait} basePath="" LinkComponent={PreviewAnchor} />
          </template.PortfolioShell></div>; })()}
      </div>
    </div>
  </aside>;
}
