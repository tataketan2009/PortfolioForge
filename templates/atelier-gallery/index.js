"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import PortfolioMotion from "../../components/PortfolioMotion";
import ImageMotion from "../../components/ImageMotion";
import { safeEmail, safeHttpUrl } from "../../lib/portfolio-draft.mjs";

const homePath = (basePath) => basePath || "/";
const pagePath = (basePath, path) => `${basePath}/${path}`;
const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "AG";
const hasContact = (data) => Boolean(safeEmail(data.basics?.email) || [data.basics?.linkedin, data.basics?.github, data.basics?.website].some(safeHttpUrl));
export const projectSlug = (project) => project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function PortfolioShell({ data, basePath = "", active = "home", children, LinkComponent = Link, theme = "atelier-stone", presentation = {} }) {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function jump(event, id) {
    if (active !== "home") return;
    const el = document.getElementById(id);
    if (!el) return;
    event.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <PortfolioMotion theme={theme} presentation={{ ...presentation, portfolioLayout: "atelier-gallery" }}>
      <div className="ag-shell">
        <div className="ag-gridlines" aria-hidden="true"><i /><i /><i /><i /></div>
        <header className="ag-header">
          <LinkComponent href={homePath(basePath)} className="ag-brand">
            <strong>{data.basics?.full_name}</strong>
            <span>{data.basics?.location || "GALLERY ARCHIVE"}</span>
          </LinkComponent>
          <nav className="ag-topnav" aria-label="Main navigation">
            {!data.hidden_sections?.includes("projects") && <LinkComponent href={active === "home" ? "#ag-work" : pagePath(basePath, "projects")} onClick={e => jump(e, "ag-work")}>Exhibitions</LinkComponent>}
            <LinkComponent href={active === "home" ? "#ag-about" : pagePath(basePath, "about")} onClick={e => jump(e, "ag-about")}>About</LinkComponent>
            {hasContact(data) && <LinkComponent href={active === "home" ? "#ag-contact" : pagePath(basePath, "contact")} onClick={e => jump(e, "ag-contact")}>Contact</LinkComponent>}
          </nav>
          <span className="ag-coords">{new Date().getFullYear()} / ED. 01</span>
        </header>

        <main>{children}</main>

        <nav className="ag-dock" data-compact={compact ? "true" : "false"} aria-label="Floating dock">
          <LinkComponent href={homePath(basePath)} onClick={e => { if (active === "home") { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); } }}>Overview</LinkComponent>
          {!data.hidden_sections?.includes("projects") && <LinkComponent href={active === "home" ? "#ag-work" : pagePath(basePath, "projects")} onClick={e => jump(e, "ag-work")}>Exhibitions</LinkComponent>}
          <LinkComponent href={active === "home" ? "#ag-about" : pagePath(basePath, "about")} onClick={e => jump(e, "ag-about")}>About</LinkComponent>
          {hasContact(data) && <LinkComponent href={active === "home" ? "#ag-contact" : pagePath(basePath, "contact")} onClick={e => jump(e, "ag-contact")}>Contact</LinkComponent>}
        </nav>
      </div>
    </PortfolioMotion>
  );
}

function ExhibitionGrid({ data, basePath, LinkComponent }) {
  if (!data.projects?.length) return <p className="tpl-empty">No projects have been added yet.</p>;
  return (
    <div className="ag-exhibitions">
      {data.projects.map((project, index) => {
        const motion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "parallax", ...(project.image_effect ? { effect: project.image_effect } : {}) };
        return (
          <LinkComponent key={projectSlug(project)} href={pagePath(basePath, `projects/${projectSlug(project)}`)} className={`ag-exhibit ${index % 2 === 1 ? "ag-exhibit-offset" : ""}`} data-reveal="" style={{ "--reveal-delay": `${Math.min(index, 6) * 85}ms` }}>
            <div className="ag-exhibit-figure">
              <div className="ag-exhibit-media">
                <ImageMotion source={project.image} config={motion} index={index} label={`Play animation for ${project.title}`}>
                  {project.image ? <img src={project.image} alt={`Project image for ${project.title}`} /> : <div className="ag-exhibit-fallback" aria-hidden="true">{initials(project.title)}</div>}
                </ImageMotion>
              </div>
              <span className="ag-watermark" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <span className="ag-margin-caption" aria-hidden="true">{String(index + 1).padStart(2, "0")} / {project.title}{project.year ? ` · ${project.year}` : ""}</span>
            </div>
            <div className="ag-exhibit-body">
              <p className="ag-exhibit-meta">{[project.category, project.year].filter(Boolean).join(" — ")}</p>
              <h3>{project.title}</h3>
              {project.description && <p>{project.description}</p>}
            </div>
          </LinkComponent>
        );
      })}
    </div>
  );
}

export function Home({ data, basePath = "", LinkComponent = Link, portrait = "" }) {
  const [parallax, setParallax] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onScroll = () => setParallax(Math.min(48, window.scrollY * 0.08));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const portraitMotion = { ...data.image_motion, trigger: data.image_motion?.trigger === "click" ? "click" : "load" };

  return <>
    <section className="ag-hero">
      <div className="ag-hero-media" style={{ transform: `translateY(${parallax * -0.5}px)` }}>
        <div className={portrait ? "ag-portrait" : "ag-portrait ag-portrait-fallback"} data-photo-color={data.photo_color === "color" ? "color" : "bw"}>
          {portrait ? (
            <ImageMotion source={portrait} config={portraitMotion} label="Play portrait animation">
              <img src={portrait} alt={data.basics?.full_name || "Portfolio portrait"} />
            </ImageMotion>
          ) : <span>{initials(data.basics?.full_name)}</span>}
        </div>
      </div>
      <div className="ag-hero-copy" style={{ transform: `translateY(${parallax * 0.35}px)` }}>
        <h1 className="ag-title"><span className="ag-title-mask">{data.basics?.full_name}</span></h1>
        {data.basics?.headline && <p className="ag-subtitle">{data.basics.headline}</p>}
        <div className="ag-meta-block">
          <span>MONOGRAPH NO. {String(data.projects?.length || 1).padStart(2, "0")}</span>
          {data.basics?.location && <span>{data.basics.location}</span>}
          {data.basics?.summary && <p>{data.basics.summary}</p>}
        </div>
      </div>
    </section>

    {!data.hidden_sections?.includes("projects") && (
      <section id="ag-work" className="ag-section">
        <div className="ag-section-head" data-reveal="">
          <span>01 / Exhibitions</span>
          <h2>{data.section_titles?.projects || "Selected Works"}</h2>
        </div>
        <ExhibitionGrid data={data} basePath={basePath} LinkComponent={LinkComponent} />
      </section>
    )}

    <section id="ag-about" className="ag-section ag-about">
      <div className="ag-section-head" data-reveal="">
        <span>02 / Biography</span>
        <h2>{data.section_titles?.profile || "About"}</h2>
      </div>
      <div className="ag-about-grid">
        <p className="ag-lede" data-reveal="">{data.basics?.summary || data.basics?.headline}</p>
        <div className="ag-about-cols">
          {data.experience?.length > 0 && <div className="ag-col" data-reveal=""><h3>Experience</h3>{data.experience.map((e, i) => <div key={i} className="ag-item"><small>{[e.start_date, e.end_date].filter(Boolean).join(" – ")}</small><strong>{e.role}</strong><span>{e.company}</span></div>)}</div>}
          {data.education?.length > 0 && <div className="ag-col" data-reveal=""><h3>Education</h3>{data.education.map(e => <div key={e.institution} className="ag-item"><small>{[e.start_year, e.end_year].filter(Boolean).join(" – ")}</small><strong>{e.institution}</strong><span>{e.degree} {e.field ? `in ${e.field}` : ""}</span></div>)}</div>}
          {data.skills?.length > 0 && <div className="ag-col" data-reveal=""><h3>Practice</h3>{data.skills.map(g => <div key={g.category} className="ag-item"><strong>{g.category}</strong><span>{g.items.join(" / ")}</span></div>)}</div>}
        </div>
      </div>
    </section>

    {hasContact(data) && (
      <section id="ag-contact" className="ag-section ag-contact" data-reveal="">
        <span>03 / Inquiries</span>
        <h2>Available for commissions & roles.</h2>
        <div className="ag-contact-links">
          {safeEmail(data.basics?.email) && <a href={`mailto:${data.basics.email}`}>{data.basics.email} ↗</a>}
          {safeHttpUrl(data.basics?.github) && <a href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
          {safeHttpUrl(data.basics?.linkedin) && <a href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
          {safeHttpUrl(data.basics?.website) && <a href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer">Website ↗</a>}
        </div>
      </section>
    )}
  </>;
}

export function About({ data }) {
  return <section className="ag-section ag-inner">
    <div className="ag-section-head"><span>Biography</span><h1>{data.section_titles?.profile || "About"}</h1></div>
    <p className="ag-lede">{data.basics?.summary}</p>
    <div className="ag-about-cols">
      {data.education?.length > 0 && <div className="ag-col"><h3>Education</h3>{data.education.map(e => <div key={e.institution} className="ag-item"><small>{[e.start_year, e.end_year].filter(Boolean).join(" – ")}</small><strong>{e.institution}</strong><span>{e.degree} {e.field ? `in ${e.field}` : ""}</span></div>)}</div>}
      {data.skills?.length > 0 && <div className="ag-col"><h3>Practice</h3>{data.skills.map(g => <div key={g.category} className="ag-item"><strong>{g.category}</strong><span>{g.items.join(" / ")}</span></div>)}</div>}
    </div>
  </section>;
}

export function Projects({ data, basePath = "", LinkComponent = Link }) {
  return <section className="ag-section ag-inner">
    <div className="ag-section-head"><span>Exhibitions</span><h1>{data.section_titles?.projects || "Selected Works"}</h1></div>
    <ExhibitionGrid data={data} basePath={basePath} LinkComponent={LinkComponent} />
  </section>;
}

export function ProjectDetail({ project, data, basePath = "", LinkComponent = Link }) {
  const github = safeHttpUrl(project.links?.github);
  const live = safeHttpUrl(project.links?.live);
  return <article className="ag-section ag-inner">
    <LinkComponent href={pagePath(basePath, "projects")} className="ag-back">← All exhibitions</LinkComponent>
    <div className="ag-section-head"><span>{[project.category, project.year].filter(Boolean).join(" — ")}</span><h1>{project.title}</h1></div>
    <p className="ag-lede">{project.description}</p>
    {project.image && <div className="ag-detail-media"><ImageMotion source={project.image} config={{ ...data?.image_motion, ...(project.image_effect ? { effect: project.image_effect } : {}) }} label={`Play animation for ${project.title}`}><img src={project.image} alt={`Project image for ${project.title}`} /></ImageMotion></div>}
    {project.highlights?.length > 0 && <ul className="ag-detail-list">{project.highlights.map(item => <li key={item}>{item}</li>)}</ul>}
    <div className="ag-contact-links">{live && <a href={live} target="_blank" rel="noopener noreferrer">Live project ↗</a>}{github && <a href={github} target="_blank" rel="noopener noreferrer">Source code ↗</a>}</div>
  </article>;
}

export function Contact({ data }) {
  return <section className="ag-section ag-inner ag-contact">
    <span>Inquiries</span><h1>Get in touch.</h1>
    <div className="ag-contact-links">
      {safeEmail(data.basics?.email) && <a href={`mailto:${data.basics.email}`}>{data.basics.email} ↗</a>}
      {safeHttpUrl(data.basics?.github) && <a href={safeHttpUrl(data.basics.github)} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
      {safeHttpUrl(data.basics?.linkedin) && <a href={safeHttpUrl(data.basics.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
      {safeHttpUrl(data.basics?.website) && <a href={safeHttpUrl(data.basics.website)} target="_blank" rel="noopener noreferrer">Website ↗</a>}
    </div>
  </section>;
}
