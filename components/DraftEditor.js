"use client";
import { newEntry } from "../lib/portfolio-draft.mjs";
import { EffectOptions } from "./ImageAnimationControls";

const sections = {
  education: { label: "Education", fields: [["institution", "Institution"], ["degree", "Degree"], ["field", "Field of study"], ["start_year", "Start year"], ["end_year", "End year"], ["grade", "Grade"]] },
  skills: { label: "Skills", fields: [["category", "Category"], ["items", "Skills (one per line)", "list"]] },
  projects: { label: "Projects", fields: [["title", "Project name"], ["description", "Description", "long"], ["role", "Your role"], ["tech_stack", "Tools (one per line)", "list"], ["highlights", "Highlights (one per line)", "list"], ["links.github", "Source code URL"], ["links.live", "Live project URL"]] },
  experience: { label: "Experience", fields: [["company", "Organization"], ["role", "Role"], ["start_date", "Start date"], ["end_date", "End date"], ["highlights", "Highlights (one per line)", "list"]] },
  achievements: { label: "Achievements", fields: [["text", "Achievement", "long"]] },
};
const get = (obj, path) => path.split(".").reduce((value, key) => value?.[key], obj) ?? "";
function set(obj, path, value) {
  const [first, ...rest] = path.split(".");
  return { ...obj, [first]: rest.length ? set(obj[first] || {}, rest.join("."), value) : value };
}
function Field({ label, value, kind, onChange }) {
  const shown = kind === "list" ? (Array.isArray(value) ? value.join("\n") : "") : value || "";
  const change = event => onChange(kind === "list" ? event.target.value.split("\n") : event.target.value);
  return <label className="studio-field"><span>{label}</span>
    {kind === "long" || kind === "list"
      ? <textarea rows={kind === "long" ? 4 : 3} value={shown} onChange={change} maxLength={4000} />
      : <input value={shown} onChange={change} maxLength={4000} />}
  </label>;
}
export default function DraftEditor({ draft, onChange, kind, onProjectImage }) {
  function updateBasic(key, value) { onChange({ ...draft, basics: { ...draft.basics, [key]: value } }); }
  function updateItem(section, index, key, value) {
    onChange({ ...draft, [section]: draft[section].map((item, i) => i === index ? set(item, key, value) : item) });
  }
  function remove(section, index) { onChange({ ...draft, [section]: draft[section].filter((_, i) => i !== index) }); }
  function move(section, index, direction) {
    const items = [...draft[section]];
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    [items[index], items[target]] = [items[target], items[index]];
    onChange({ ...draft, [section]: items });
  }
  function duplicate(section, index) {
    if (draft[section].length >= 50) return;
    const items = [...draft[section]];
    items.splice(index + 1, 0, structuredClone(items[index]));
    onChange({ ...draft, [section]: items });
  }
  return <div className="draft-editor">
    <fieldset><legend>Personal details</legend>
      {[["full_name", "Full name"], ["headline", "Headline"], ["location", "Location"], ["email", "Contact email"], ["phone", "Phone (kept private)"], ["linkedin", "LinkedIn URL"], ["github", "GitHub URL"], ["website", "Website URL"], ["summary", "About you", "long"]].map(([key, label, kind]) =>
        <Field key={key} label={label} kind={kind} value={draft.basics[key]} onChange={value => updateBasic(key, value)} />)}
    </fieldset>
    {Object.entries(sections).map(([section, config]) => <fieldset key={section}>
      <legend>{config.label}</legend>
      {draft[section].map((item, index) => <div className="studio-item" key={index}>
        <div className="studio-item-heading"><strong>{config.label} {index + 1}</strong>
          <div className="item-actions">
            <button type="button" className="text-button" aria-label={`Move ${config.label} ${index + 1} up`} disabled={index === 0} onClick={() => move(section, index, -1)}>↑</button>
            <button type="button" className="text-button" aria-label={`Move ${config.label} ${index + 1} down`} disabled={index === draft[section].length - 1} onClick={() => move(section, index, 1)}>↓</button>
            <button type="button" className="text-button" disabled={draft[section].length >= 50} onClick={() => duplicate(section, index)}>Duplicate</button>
            <button type="button" className="text-button" onClick={() => remove(section, index)}>Remove</button>
          </div></div>
        {config.fields.map(([key, label, kind]) => <Field key={key} label={label} kind={kind} value={get(item, key)}
          onChange={value => updateItem(section, index, key, value)} />)}
        {section === "projects" && kind === "portfolio" && <>
          {item.image && <div className="portrait-picker-preview"><img src={item.image} alt="Selected project image" />
            <button type="button" className="studio-button secondary" onClick={() => updateItem(section, index, "image", "")}>Remove image</button></div>}
          <label className="studio-field"><span>{item.image ? "Replace project image" : "Project image (optional)"}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => {
              onProjectImage?.(index, event.target.files?.[0]); event.target.value = "";
            }} /></label>
          <label className="studio-field"><span>Image animation</span>
            <select value={item.image_effect || ""} onChange={event => updateItem(section, index, "image_effect", event.target.value)}>
              <option value="">Use portfolio default</option><EffectOptions />
            </select></label>
        </>}
        {item.source_quote && <p className="source-quote">Source: {item.source_quote}</p>}
      </div>)}
      <button type="button" className="studio-button secondary" disabled={draft[section].length >= 50} onClick={() => onChange({ ...draft, [section]: [...draft[section], newEntry[section]()] })}>+ Add {config.label.toLowerCase()}</button>
    </fieldset>)}
  </div>;
}
