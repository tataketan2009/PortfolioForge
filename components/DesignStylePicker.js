"use client";
import { designStyles, designStyleId } from "../lib/presentation.mjs";

export default function DesignStylePicker({ value, onChange, compact = false }) {
  const selected = designStyleId(value);
  if (compact) return <label className="studio-field"><span>Visual design style</span>
    <select value={selected} onChange={event => onChange(event.target.value)}>
      <option value="template">Template default</option>
      {designStyles.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
    </select>
  </label>;
  return <section className="style-library" id="design-styles">
    <div className="studio-panel">
      <p className="gallery-kicker">Visual styles</p>
      <h2>Choose a design style</h2>
      <p>Apply a visual style to any résumé or portfolio template. You can switch styles while editing.</p>
      <button type="button" className="studio-button secondary" aria-pressed={selected === "template"} onClick={() => onChange("template")}>Template default</button>
    </div>
    <div className="style-grid" role="group" aria-label="Visual design styles">
      {designStyles.map(([id, name, description]) => <button type="button" key={id} className="style-card"
        aria-pressed={selected === id} onClick={() => onChange(id)}>
        <span className="style-sample" data-design-style={id} aria-hidden="true">
          <span className="style-sample-panel"><i className="sample-heading">Aa</i><i className="sample-line" /><i className="sample-line short" /></span>
          <span className="sample-block" />
        </span>
        <span className="style-card-caption"><strong>{name}</strong><span>{description}</span>
          {selected === id && <b>Selected ✓</b>}</span>
      </button>)}
    </div>
  </section>;
}
