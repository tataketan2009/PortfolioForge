import { safeEmail, safeHttpUrl } from "../lib/portfolio-draft.mjs";
import { sectionKeys, sectionLabels, presentationStyle, presentDraft, designStyleId } from "../lib/presentation.mjs";

export default function ResumeDocument({ draft, theme, presentation = {}, showEmail = true, showLinks = true }) {
  const data = presentDraft(draft, presentation);
  const { basics } = data;
  const links = showLinks ? [basics.linkedin, basics.github, basics.website].map(safeHttpUrl).filter(Boolean) : [];
  const contacts = [basics.location, showEmail && safeEmail(basics.email), ...links].filter(Boolean);
  const sections = {
    profile: basics.summary && <p>{basics.summary}</p>,
    education: data.education.filter(item => item.institution.trim()).map((item, i) =>
      <div className="resume-item" key={i}><h3>{item.institution}</h3>
        <p>{[item.degree, item.field, item.grade].filter(Boolean).join(" · ")}</p>
        <p className="resume-date">{[item.start_year, item.end_year].filter(Boolean).join(" – ")}</p></div>),
    experience: data.experience.filter(item => item.company.trim()).map((item, i) =>
      <div className="resume-item" key={i}><h3>{item.company}</h3><p>{item.role}</p>
        <p className="resume-date">{[item.start_date, item.end_date].filter(Boolean).join(" – ")}</p>
        {item.highlights.some(Boolean) && <ul>{item.highlights.filter(Boolean).map((line, j) => <li key={j}>{line}</li>)}</ul>}</div>),
    projects: data.projects.filter(item => item.title.trim()).map((item, i) =>
      <div className="resume-item" key={i}><h3>{item.title}</h3>
        {item.role && <p>{item.role}</p>}{item.description && <p>{item.description}</p>}
        {item.tech_stack.some(Boolean) && <p>{item.tech_stack.filter(Boolean).join(" · ")}</p>}
        {item.highlights.some(Boolean) && <ul>{item.highlights.filter(Boolean).map((line, j) => <li key={j}>{line}</li>)}</ul>}
        {[item.links?.github, item.links?.live].map(safeHttpUrl).filter(Boolean).map(url => <p key={url}>{url}</p>)}
      </div>),
    skills: data.skills.filter(item => item.category.trim()).map((item, i) =>
      <p key={i}><strong>{item.category}</strong> {item.items.filter(Boolean).join(", ")}</p>),
    achievements: data.achievements.some(item => item.text.trim()) && <ul>
      {data.achievements.filter(item => item.text.trim()).map((item, i) => <li key={i}>{item.text}</li>)}
    </ul>,
  };
  return <article className="resume-document" data-resume-style={theme} data-font={presentation.font}
    data-design-style={designStyleId(presentation.designStyle)}
    data-density={presentation.density} data-custom-accent={presentation.accent ? "true" : undefined} style={presentationStyle(presentation)}>
    <header className="resume-header">
      <h1>{basics.full_name || "Your name"}</h1>
      {basics.headline && <p className="resume-headline">{basics.headline}</p>}
      {contacts.length > 0 && <p className="resume-contacts">{contacts.join(" · ")}</p>}
    </header>
    <div className="resume-body">
      {(presentation.order || sectionKeys).map(key => {
        const content = sections[key];
        if (!content || (Array.isArray(content) && !content.length)) return null;
        return <section key={key} data-section={key}><h2>{data.section_titles?.[key] || sectionLabels[key]}</h2>{content}</section>;
      })}
    </div>
  </article>;
}
