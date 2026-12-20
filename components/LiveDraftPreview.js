"use client";
import ResumeDocument from "./ResumeDocument";
import * as editorial from "../templates/editorial-001";
import { preparePreview } from "../lib/portfolio-draft.mjs";
import { presentDraft } from "../lib/presentation.mjs";

function PreviewAnchor({ href, children, ...props }) {
  return <a href={href} {...props} onClick={event => event.preventDefault()} tabIndex={-1}>{children}</a>;
}

export default function LiveDraftPreview({ draft, kind, theme, portrait, showEmail, showLinks, presentation }) {
  const data = { ...preparePreview(presentDraft(draft, presentation), showEmail, showLinks), hidden_sections: presentation.hidden };
  return <aside className="live-draft-preview">
    <div className="live-preview-label"><strong>Live preview</strong><span>Updates as you type</span></div>
    <div className="live-preview-canvas">
      {kind === "resume" ? <ResumeDocument draft={draft} theme={theme} presentation={presentation} showEmail={showEmail} showLinks={showLinks} />
        : <div inert><editorial.PortfolioShell data={data} active="home" theme={theme} presentation={presentation} LinkComponent={PreviewAnchor}>
          <editorial.Home data={data} portrait={portrait} LinkComponent={PreviewAnchor} />
        </editorial.PortfolioShell></div>}
    </div>
  </aside>;
}
