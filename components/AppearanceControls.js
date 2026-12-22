"use client";
import { defaultPresentation, moveSection, sectionKeys, sectionLabels, portfolioLayouts, portfolioLayoutId } from "../lib/presentation.mjs";
import DesignStylePicker from "./DesignStylePicker";

const colors = [["#315cff", "Blue"], ["#167b60", "Emerald"], ["#a04e83", "Orchid"], ["#bd492c", "Terracotta"], ["#6454b8", "Violet"]];

export default function AppearanceControls({ value, onChange, kind }) {
  const update = (key, setting) => onChange({ ...value, [key]: setting });
  function toggle(key) {
    update("hidden", value.hidden.includes(key) ? value.hidden.filter(item => item !== key) : [...value.hidden, key]);
  }
  return <details className="appearance-panel studio-panel" open>
    <summary><strong>Design controls</strong><span>Personalize your template</span></summary>
    <div className="appearance-grid">
      <fieldset><legend>Visual style</legend>
        <DesignStylePicker compact value={value.designStyle} onChange={style => update("designStyle", style)} />
      </fieldset>
      <fieldset><legend>Accent color</legend>
        <div className="color-options">
          {colors.map(([color, label]) => <button key={color} type="button" className="color-swatch"
            style={{ "--swatch": color }} aria-label={label} aria-pressed={value.accent === color} onClick={() => update("accent", color)} />)}
          <button type="button" className="color-default" aria-pressed={!value.accent} onClick={() => update("accent", "")}>Template</button>
        </div>
        <label className="custom-color">Custom color <input type="color" value={value.accent || "#315cff"} onChange={event => update("accent", event.target.value)} /></label>
      </fieldset>
      <fieldset><legend>Typography and spacing</legend>
        <label className="studio-field"><span>Typeface</span><select value={value.font} onChange={event => update("font", event.target.value)}>
          <option value="default">Template default</option><option value="sans">Sans serif</option>
          <option value="serif">Serif</option><option value="mono">Monospace</option>
        </select></label>
        <label className="studio-field"><span>Spacing</span><select value={value.density} onChange={event => update("density", event.target.value)}>
          <option value="comfortable">Comfortable</option><option value="compact">Compact</option><option value="spacious">Spacious</option>
        </select></label>
      </fieldset>
      {kind === "portfolio" && <fieldset><legend>Portfolio layout</legend>
        <label className="studio-field"><span>Structural layout</span><select value={portfolioLayoutId(value.portfolioLayout)} onChange={event => update("portfolioLayout", event.target.value)}>
          {portfolioLayouts.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select></label>
        <p className="control-hint">Changes navigation, image placement and the project grid.</p>
      </fieldset>}
      {kind === "portfolio" && <fieldset><legend>Hero layout</legend>
        <label className="studio-field"><span>Arrangement</span><select value={value.hero} onChange={event => update("hero", event.target.value)}>
          <option value="default">Template default</option><option value="centered">Centered</option><option value="portrait-left">Portrait on the left</option>
        </select></label>
      </fieldset>}
      <fieldset><legend>Sections</legend>
        <p className="control-hint">Hidden sections stay in your editable draft.{kind === "resume" && " Use the arrows to reorder them."}</p>
        {(kind === "resume" ? value.order : sectionKeys).map((key, index) => <div className="section-control" key={key}>
          <label><input type="checkbox" checked={!value.hidden.includes(key)} onChange={() => toggle(key)} /> {sectionLabels[key]}</label>
          {kind === "resume" && <span>
            <button type="button" aria-label={`Move ${sectionLabels[key]} up`} disabled={index === 0}
              onClick={() => update("order", moveSection(value.order, index, -1))}>↑</button>
            <button type="button" aria-label={`Move ${sectionLabels[key]} down`} disabled={index === value.order.length - 1}
              onClick={() => update("order", moveSection(value.order, index, 1))}>↓</button>
          </span>}
        </div>)}
      </fieldset>
      <details className="title-controls"><summary>Section titles</summary>
        <p className="control-hint">Leave a title blank to use the template default.</p>
        {sectionKeys.map(key => <label className="studio-field" key={key}><span>{sectionLabels[key]} title</span>
          <input maxLength={60} placeholder={sectionLabels[key]} value={value.titles?.[key] || ""}
            onChange={event => update("titles", { ...value.titles, [key]: event.target.value })} />
        </label>)}
      </details>
    </div>
    <button type="button" className="studio-button secondary" onClick={() => onChange(defaultPresentation())}>Reset design controls</button>
  </details>;
}
