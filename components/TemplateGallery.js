"use client";
import { templates } from "../lib/presentation.mjs";
import DesignStylePicker from "./DesignStylePicker";

export default function TemplateGallery({ kind, theme, presentation, onPresentation, onKind, onTheme, onContinue, onBack }) {
  function changeKind(next) {
    onKind(next);
    onTheme(templates[next][0][0]);
  }
  return <section className="template-picker">
    <div className="studio-panel">
      <p className="gallery-kicker">Design library</p>
      <h2>Choose your template</h2>
      <p>Pick a document type and a design. You can customize its colors, typography and sections in the editor.</p>
      <div className="template-tabs" aria-label="Document type">
        {[["resume", "Résumé"], ["portfolio", "Portfolio website"]].map(([value, label]) =>
          <button key={value} type="button" aria-pressed={kind === value} onClick={() => changeKind(value)}>{label}</button>)}
      </div>
      <a className="style-jump" href="#design-styles">Browse 15 visual styles ↓</a>
    </div>
    <div className="template-grid" role="group" aria-label="Available templates">
      {templates[kind].map(([id, label, description], index) => <button key={id} type="button"
        className={`template-card template-${id} template-kind-${kind}`} aria-pressed={theme === id} onClick={() => onTheme(id)}>
        <span className="template-thumbnail" aria-hidden="true">
          <span className="thumb-number">{String(index + 1).padStart(2, "0")}</span>
          {kind === "portfolio" ? <span className="thumb-website">
            <span className="thumb-nav" /><span className="thumb-title" /><span className="thumb-title second" />
            <span className="thumb-portrait" /><span className="thumb-detail" />
          </span> : <span className="thumb-sheet"><i className="thumb-name" /><i className="thumb-rule" />
            <i className="thumb-line" /><i className="thumb-line short" /><i className="thumb-rule" />
            <i className="thumb-line" /><i className="thumb-line" /><i className="thumb-line short" /></span>}
        </span>
        <span className="template-caption"><strong>{label}</strong><span>{description}</span>
          {theme === id && <b>Selected ✓</b>}</span>
      </button>)}
    </div>
    <DesignStylePicker value={presentation.designStyle} onChange={designStyle => onPresentation({ ...presentation, designStyle })} />
    <div className="studio-actions">
      <button type="button" className="studio-button" onClick={onContinue}>Edit information →</button>
      <button type="button" className="studio-button secondary" onClick={onBack}>← Upload another résumé</button>
    </div>
  </section>;
}
