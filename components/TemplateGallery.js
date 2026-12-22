"use client";
import { templates, portfolioLayouts, themesForLayout, defaultThemeForLayout } from "../lib/presentation.mjs";
import DesignStylePicker from "./DesignStylePicker";

const layoutSketches = {
  "editorial-001": <><i className="ls-bar" /><i className="ls-title" /><i className="ls-portrait" /><i className="ls-grid" /></>,
  "split-sidebar": <><i className="ls-side" /><i className="ls-main" /><i className="ls-row" /><i className="ls-row" /></>,
  "bento-grid": <><i className="ls-pill" /><i className="ls-bento a" /><i className="ls-bento b" /><i className="ls-bento c" /><i className="ls-bento d" /><i className="ls-bento e" /></>,
  "poster-checkerboard": <><i className="ls-poster" /><i className="ls-krow" /><i className="ls-krow flip" /></>,
  "editorial-strip": <><i className="ls-rail" /><i className="ls-hero" /><i className="ls-strip" /></>,
  "obsidian-monolith": <><i className="ls-monolith-top" /><i className="ls-monolith-type" /><i className="ls-monolith-card" /><i className="ls-monolith-ticker" /></>,
  "atelier-gallery": <><i className="ls-atelier-grid" /><i className="ls-atelier-photo" /><i className="ls-atelier-title" /><i className="ls-atelier-dock" /></>,
  "kinetic-blueprint": <><i className="ls-bp-grid" /><i className="ls-bp-copy" /><i className="ls-bp-frame" /><i className="ls-bp-rail" /></>,
  "imperial-sovereign": <><i className="ls-imp-bar" /><i className="ls-imp-seal" /><i className="ls-imp-arch" /><i className="ls-imp-cards" /></>,
  "celestial-throne": <><i className="ls-cel-ring" /><i className="ls-cel-orb" /><i className="ls-cel-rail" /><i className="ls-cel-cards" /></>,
  "research-dossier": <><i className="ls-rd-top" /><i className="ls-rd-name" /><i className="ls-rd-photo" /><i className="ls-rd-table" /></>,
  "carbon-index": <><i className="ls-ci-pill" /><i className="ls-ci-hero" /><i className="ls-ci-portrait" /><i className="ls-ci-bento" /></>,
};

export default function TemplateGallery({ kind, theme, presentation, onPresentation, onKind, onTheme, onContinue, onBack }) {
  function changeKind(next) {
    onKind(next);
    onTheme(templates[next][0][0]);
  }
  const activeLayout = presentation.portfolioLayout || "poster-checkerboard";
  const exclusiveThemes = kind === "portfolio" ? themesForLayout(activeLayout) : [];
  const activeLayoutName = portfolioLayouts.find(([id]) => id === activeLayout)?.[1] || activeLayout;

  function selectLayout(id) {
    onPresentation({ ...presentation, portfolioLayout: id });
    const exclusive = themesForLayout(id);
    if (exclusive.length > 0 && !exclusive.some(([tid]) => tid === theme)) {
      onTheme(defaultThemeForLayout(id));
    }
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
      <a className="style-jump" href={kind === "portfolio" ? "#portfolio-layouts" : "#design-styles"}>{kind === "portfolio" ? `Browse ${portfolioLayouts.length} structural layouts ↓` : "Browse 15 visual styles ↓"}</a>
    </div>
    {kind === "portfolio" && <section className="layout-library" id="portfolio-layouts">
      <div className="studio-panel">
        <p className="gallery-kicker">Layouts</p>
        <h2>Choose a portfolio layout</h2>
        <p>Each layout changes image placement, navigation, type hierarchy and the project grid. Flagship layouts include their own default and exclusive colour themes.</p>
      </div>
      <div className="layout-grid" role="group" aria-label="Portfolio layouts">
        {portfolioLayouts.map(([id, label, description], index) => {
          const selected = activeLayout === id;
          const exclusiveCount = themesForLayout(id).length;
          return <button key={id} type="button" className={`layout-card layout-${id}`} aria-pressed={selected}
            onClick={() => selectLayout(id)}>
            <span className="layout-thumb" aria-hidden="true">
              <span className="thumb-number">{String(index + 1).padStart(2, "0")}</span>
              {exclusiveCount > 0 && <span className="layout-badge">{exclusiveCount} themes</span>}
              {layoutSketches[id]}
            </span>
            <span className="template-caption"><strong>{label}</strong><span>{description}</span>{selected && <b>Selected ✓</b>}</span>
          </button>;
        })}
      </div>
      {exclusiveThemes.length > 0 && <div className="exclusive-themes" role="group" aria-label={`Exclusive themes for ${activeLayoutName}`}>
        <div className="exclusive-themes-head">
          <p className="gallery-kicker">Exclusive to {activeLayoutName}</p>
          <h3>Layout-only colour themes</h3>
        </div>
        <div className="exclusive-theme-grid">
          {exclusiveThemes.map(([id, label, description, paperHex, accentHex], idx) => (
            <button key={id} type="button" className="exclusive-theme-card" aria-pressed={theme === id}
              style={{ "--swatch-paper": paperHex, "--swatch-accent": accentHex }}
              onClick={() => onTheme(id)}>
              <span className="exclusive-swatch" aria-hidden="true" />
              <span className="exclusive-theme-meta">
                <strong>{label}{idx === 0 ? " (Default)" : ""}</strong>
                <span>{description}</span>
                {theme === id && <b>Selected ✓</b>}
              </span>
            </button>
          ))}
        </div>
      </div>}
    </section>}
    <div className="template-theme-heading">
      <p className="gallery-kicker">{kind === "portfolio" ? "Shared colour themes" : "Resume templates"}</p>
      <h3>{kind === "portfolio" ? "Choose a colour theme" : "Choose a resume template"}</h3>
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
