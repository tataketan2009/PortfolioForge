import Link from "next/link";
import PortfolioMotion from "../../components/PortfolioMotion";
import ImageMotion from "../../components/ImageMotion";
import { SAMPLE_PORTRAIT } from "../../lib/portfolio-draft.mjs";
import { safeHttpUrl, safeEmail } from "../../lib/portfolio-draft.mjs";

const hasContact = data => Boolean(safeEmail(data.basics.email) || [data.basics.linkedin, data.basics.github, data.basics.website].some(safeHttpUrl));
const homePath = (basePath) => basePath || "/";
const pagePath = (basePath, path) => `${basePath}/${path}`;
export const projectSlug = (project) => project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function WaveField() {
  return <svg className="wave-field" viewBox="0 0 700 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {Array.from({ length: 48 }, (_, row) => {
      const points = Array.from({ length: 81 }, (_, col) => {
        const x = col * 9;
        const y = row * 9 - 35 + 34 * Math.sin(x / 105 + row / 11) + 20 * Math.sin(x / 61 - row / 16);
        return `${col ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
      }).join(" ");
      return <path key={row} d={points} />;
    })}
  </svg>;
}

function ProjectVisual({ variant }) {
  return <svg className="project-visual" viewBox="0 0 400 210" aria-hidden="true">
    {variant === 0 ? <>
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M 44 ${34 + i * 18} H 356`} />)}
      <path className="visual-strong" d="M44 158 L87 125 L128 139 L169 79 L211 99 L253 53 L296 72 L356 35" />
      {[44, 87, 128, 169, 211, 253, 296, 356].map((x, i) => <circle key={x} cx={x} cy={[158, 125, 139, 79, 99, 53, 72, 35][i]} r="4" className="visual-point" />)}
    </> : variant === 1 ? <>
      {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx="200" cy="105" rx={26 + i * 21} ry={13 + i * 12} transform="rotate(-24 200 105)" />)}
      <circle className="visual-point" cx="200" cy="105" r="8" />
    </> : <>
      {Array.from({ length: 5 }, (_, i) => <g key={i} transform={`translate(${45 + i * 37} ${66 - i * 9})`}>
        <rect width="145" height="95" rx="3" className="visual-panel" />
        <path d="M12 20 H100 M12 32 H74 M12 75 H52" />
      </g>)}
    </>}
  </svg>;
}

export function PortfolioShell({ data, basePath = "", active, children, LinkComponent = Link, theme = "cobalt", presentation }) {
  const links = [
    ["home", "Home", homePath(basePath)],
    ...(!data.hidden_sections?.includes("projects") ? [["projects", "Work", pagePath(basePath, "projects")]] : []),
    ["about", "About", pagePath(basePath, "about")],
    ...(hasContact(data) ? [["contact", "Contact", pagePath(basePath, "contact")]] : []),
  ];
  return (
    <PortfolioMotion theme={theme} presentation={presentation}><div className="site-shell">
      <header className="site-header">
        <LinkComponent href={homePath(basePath)} className="wordmark"><span className="brand-mark" aria-hidden="true">{data.basics.full_name.split(/\s+/).slice(0, 2).map(part => part[0]).join("")}</span>{data.basics.full_name}<span className="wordmark-dot">.</span></LinkComponent>
        <nav aria-label="Main navigation" className="nav-links">
          {links.map(([key, label, href]) => <LinkComponent key={key} href={href} aria-current={active === key ? "page" : undefined}>{label}</LinkComponent>)}
        </nav>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <span>{data.basics.full_name} · EDITORIAL / 001</span>
        {hasContact(data) && <LinkComponent href={pagePath(basePath, "contact")}>Get in touch ↗</LinkComponent>}
      </footer>
    </div></PortfolioMotion>
  );
}

function ProjectCard({ project, index, basePath, LinkComponent, imageMotion }) {
  const motion = project.image_effect ? { ...imageMotion, effect: project.image_effect } : imageMotion;
  const art = <div className={`project-art art-${index % 3}`} aria-hidden={!project.image && motion?.trigger !== "click" ? true : undefined}>
    <ImageMotion source={project.image} config={motion} index={index + 1} label={`Play animation for ${project.title}`}>
      {project.image ? <img className="project-photo" src={project.image} alt={`Project image for ${project.title}`} /> : <ProjectVisual variant={index % 3} />}
    </ImageMotion>
    {!project.image && <span className="art-index">FIG. {String(index + 1).padStart(2, "0")}</span>}
  </div>;
  const clickToPlay = motion?.trigger === "click";
  return (
    <article className="project-card" data-reveal="">
      {clickToPlay && art}
      <LinkComponent href={pagePath(basePath, `projects/${projectSlug(project)}`)} className="project-card-link">
        {!clickToPlay && art}
        <div className="project-meta"><span>{project.category}</span><span>{project.year}</span></div>
        <h3>{project.title} <span className="card-arrow" aria-hidden="true">↗</span></h3>
      </LinkComponent>
      <p>{project.description}</p>
      {project.tech_stack?.length > 0 && <p className="stack">{project.tech_stack.join(" / ")}</p>}
    </article>
  );
}

function ProjectGrid({ data, basePath, LinkComponent }) {
  if (!data.projects?.length) return <p className="empty-state">No projects have been added yet.</p>;
  return <div className="project-grid grid grid-cols-1 md:grid-cols-2">
    {data.projects.map((project, index) => <ProjectCard key={projectSlug(project)} project={project} index={index} basePath={basePath} LinkComponent={LinkComponent} imageMotion={data.image_motion} />)}
  </div>;
}

export function Home({ data, basePath = "", LinkComponent = Link, portrait = "" }) {
  const { basics } = data;
  return <>
    <section className={`hero editorial-hero ${portrait ? "hero-with-portrait" : ""}`}>
      <div className="hero-heading">
        <div className="eyebrow"><span className="status-dot" /> Student portfolio <span className="eyebrow-divider">/</span> {basics.location}</div>
        <h1>{basics.full_name}<span className="wordmark-dot">.</span></h1>
      </div>
      <div className="hero-copy">
        <p className="hero-role">{basics.headline}</p>
        <p className="hero-intro">{basics.summary}</p>
        {data.projects?.length > 0 && <LinkComponent href={pagePath(basePath, "projects")} className="work-link">Explore selected work <span aria-hidden="true">↘</span></LinkComponent>}
      </div>
      {portrait && <figure className="hero-portrait">
        <div className="portrait-frame">
          <WaveField />
          <span className="portrait-coordinate" aria-hidden="true">PF / 001</span>
          <div className="portrait-image" data-photo-color={data.photo_color === "color" ? "color" : "bw"}><ImageMotion source={portrait} config={data.image_motion} label="Play portrait animation">
            <img src={portrait} alt={portrait === SAMPLE_PORTRAIT ? "Illustrative sample portrait" : "Portfolio portrait"} />
          </ImageMotion></div>
        </div>
        <figcaption>{portrait === SAMPLE_PORTRAIT
          ? <a href="https://commons.wikimedia.org/wiki/File:Xavier_(Unsplash).jpg" target="_blank" rel="noopener noreferrer">Sample portrait · William Stitt / CC0 ↗</a>
          : "Portfolio portrait"}</figcaption>
      </figure>}
    </section>
    {!data.hidden_sections?.includes("projects") && <section className="work-section" data-reveal="">
      <div className="section-heading"><div><p className="eyebrow">01 / Portfolio</p><h2>{data.section_titles?.projects || "Selected work"}</h2></div><span className="count">{String(data.projects?.length || 0).padStart(2, "0")} projects</span></div>
      <ProjectGrid data={data} basePath={basePath} LinkComponent={LinkComponent} />
    </section>}
    <section className="home-about" data-reveal="">
      <p className="eyebrow">02 / Background</p>
      <h2>{data.section_titles?.profile || "About"}<span className="wordmark-dot">.</span></h2>
      <p>{basics.summary}</p>
      <LinkComponent href={pagePath(basePath, "about")} className="work-link">More about me ↗</LinkComponent>
    </section>
    {hasContact(data) && <section className="home-contact" data-reveal="">
      <p className="eyebrow">03 / Contact</p>
      <LinkComponent href={pagePath(basePath, "contact")} className="contact-display">Get in touch <span aria-hidden="true">↗</span></LinkComponent>
    </section>}
  </>;
}

export function About({ data }) {
  return <section className="inner-page">
    <p className="eyebrow">02 / Background</p><h1>{data.section_titles?.profile || "About"}<span className="wordmark-dot">.</span></h1>
    <p className="hero-intro">{data.basics.summary}</p>
    {data.education?.length > 0 && <div className="detail-section" data-reveal=""><h2>{data.section_titles?.education || "Education"}</h2>
      {data.education.map((entry) => <div key={entry.institution} className="detail-item">
        <h3>{entry.institution}</h3><p>{entry.degree} in {entry.field}</p>
        <p className="muted">{[entry.start_year, entry.end_year].filter(Boolean).join(" – ")}</p>
      </div>)}
    </div>}
    {data.skills?.length > 0 && <div className="detail-section" data-reveal=""><h2>{data.section_titles?.skills || "Skills"}</h2>
      {data.skills.map((group) => <div key={group.category} className="detail-item"><h3>{group.category}</h3><p>{group.items.join(" / ")}</p></div>)}
    </div>}
    {data.experience?.length > 0 && <div className="detail-section" data-reveal=""><h2>{data.section_titles?.experience || "Experience"}</h2>
      {data.experience.map((entry, index) => <div key={index} className="detail-item"><h3>{entry.role}</h3><p>{entry.company}</p>
        <p className="muted">{[entry.start_date, entry.end_date].filter(Boolean).join(" – ")}</p>
        {entry.highlights?.length > 0 && <ul>{entry.highlights.map((item, i) => <li key={i}>{item}</li>)}</ul>}
      </div>)}
    </div>}
    {data.achievements?.length > 0 && <div className="detail-section" data-reveal=""><h2>{data.section_titles?.achievements || "Achievements"}</h2>
      <ul>{data.achievements.map((entry, index) => <li key={index}>{entry.text}</li>)}</ul>
    </div>}
  </section>;
}

export function Projects({ data, basePath = "", LinkComponent = Link }) {
  return <section className="inner-page">
    <p className="eyebrow">01 / Portfolio</p><h1>{data.section_titles?.projects || "Work"}<span className="wordmark-dot">.</span></h1>
    <p className="hero-intro">A selection of projects and the ideas behind them.</p>
    <ProjectGrid data={data} basePath={basePath} LinkComponent={LinkComponent} />
  </section>;
}

export function ProjectDetail({ project, data, basePath = "", LinkComponent = Link }) {
  const github = safeHttpUrl(project.links?.github);
  const live = safeHttpUrl(project.links?.live);
  return <article className="inner-page">
    <LinkComponent href={pagePath(basePath, "projects")} className="work-link">← All work</LinkComponent>
    <p className="eyebrow detail-kicker">{[project.category, project.year].filter(Boolean).join(" / ")}</p>
    <h1>{project.title}<span className="wordmark-dot">.</span></h1>
    <p className="hero-intro">{project.description}</p>
    {project.image && <div className="project-detail-image">
      <ImageMotion source={project.image} config={{ ...data?.image_motion, ...(project.image_effect ? { effect: project.image_effect } : {}) }} label={`Play animation for ${project.title}`}>
        <img src={project.image} alt={`Project image for ${project.title}`} />
      </ImageMotion>
    </div>}
    {project.tech_stack?.length > 0 && <section className="detail-section" data-reveal=""><h2>Tools</h2><p>{project.tech_stack.join(" / ")}</p></section>}
    {project.highlights?.length > 0 && <section className="detail-section" data-reveal=""><h2>Highlights</h2><ul>{project.highlights.map((item) => <li key={item}>{item}</li>)}</ul></section>}
    {(github || live) && <section className="detail-section" data-reveal=""><h2>Links</h2>
      {github && <p><a className="work-link" href={github} target="_blank" rel="noopener noreferrer">Source code ↗</a></p>}
      {live && <p><a className="work-link" href={live} target="_blank" rel="noopener noreferrer">Live project ↗</a></p>}
    </section>}
  </article>;
}

export function Contact({ data }) {
  const profiles = [["LinkedIn", data.basics.linkedin], ["GitHub", data.basics.github], ["Website", data.basics.website]].map(([label, url]) => [label, safeHttpUrl(url)]).filter(([, url]) => url);
  return <section className="inner-page">
    <p className="eyebrow">03 / Contact</p><h1>Get in touch<span className="wordmark-dot">.</span></h1>
    <p className="hero-intro">Reach out to {data.basics.full_name}.</p>
    {safeEmail(data.basics.email) && <p><a className="work-link" href={`mailto:${data.basics.email}`}>{data.basics.email} ↗</a></p>}
    {profiles.map(([label, url]) => <p key={label}><a className="work-link" href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a></p>)}
    {!hasContact(data) && <p>Contact details are not available.</p>}
  </section>;
}
