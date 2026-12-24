"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import StudioAccountPanel from "./StudioAccountPanel";
import { ScrollProgressBar, ScrollRevealObserver, TiltPreviewCard, LandingAtsDemo, ScrollLitQuote } from "./LandingMotion";

const designPreviews = [
  {
    id: "poster-checkerboard",
    name: "Poster Checkerboard",
    theme: "Poster Acid",
    tag: "01 / POSTER",
    typeLabel: "Condensed Sans",
    font: 'Arial, Helvetica, sans-serif',
    sampleTitle: "BUILD & SHIP.",
    sampleRole: "Frontend · Systems · Product",
    desc: "Condensed poster type and alternating project rows",
    bg: "#0d0e0d",
    ink: "#f2f2ec",
    accent: "#d7ff47",
    muted: "#9ca398",
    line: "#262925",
    surface: "#151715",
  },
  {
    id: "obsidian-monolith",
    name: "Obsidian Monolith",
    theme: "Obsidian Gold",
    tag: "02 / MONOLITH",
    typeLabel: "Display Serif",
    font: 'Georgia, "Times New Roman", serif',
    sampleTitle: "Selected Works",
    sampleRole: "Design Engineer · 2026",
    desc: "Luxury dark serif monolith with marquee & frosted cards",
    bg: "#070709",
    ink: "#f3f1ec",
    accent: "#d4af37",
    muted: "#9c978d",
    line: "#23201b",
    surface: "#111013",
  },
  {
    id: "atelier-gallery",
    name: "Atelier Gallery",
    theme: "Alabaster Stone",
    tag: "03 / ATELIER",
    typeLabel: "Swiss Serif",
    font: 'Georgia, "Times New Roman", serif',
    sampleTitle: "Archive Index",
    sampleRole: "Architecture & Digital Craft",
    desc: "Swiss architectural stone canvas with hairline grid & dock",
    bg: "#f3f1ec",
    ink: "#231f1b",
    accent: "#8b6f4e",
    muted: "#6d655b",
    line: "#d7d0c4",
    surface: "#eae6de",
  },
  {
    id: "kinetic-blueprint",
    name: "Kinetic Blueprint",
    theme: "Carbon Sapphire",
    tag: "04 / BLUEPRINT",
    typeLabel: "Tech Mono",
    font: '"Courier New", Courier, monospace',
    sampleTitle: "SYS.PORTFOLIO()",
    sampleRole: "Full-Stack · Cloud · Infra",
    desc: "Precision micro-grid, CMD+K palette & 3D tilt slabs",
    bg: "#060a12",
    ink: "#e6eefc",
    accent: "#3b82f6",
    muted: "#7f93b5",
    line: "#18243a",
    surface: "#0d1526",
  },
  {
    id: "research-dossier",
    name: "Research Dossier",
    theme: "Parchment Vermilion",
    tag: "05 / DOSSIER",
    typeLabel: "Editorial Serif",
    font: 'Georgia, "Times New Roman", serif',
    sampleTitle: "Case Monograph",
    sampleRole: "ML Research · Publications",
    desc: "Swiss hairline monograph, count-up metrics & expandable dossier",
    bg: "#f4f1ea",
    ink: "#181716",
    accent: "#b93822",
    muted: "#676058",
    line: "#d5cec2",
    surface: "#ebe6db",
  },
  {
    id: "carbon-index",
    name: "Carbon Index",
    theme: "Titanium Paper",
    tag: "06 / INDEX",
    typeLabel: "Clean Sans",
    font: 'Arial, Helvetica, sans-serif',
    sampleTitle: "Projects Index",
    sampleRole: "Software Engineer · Open Source",
    desc: "Matte carbon bento, CMD+K palette & spotlight borders",
    bg: "#f4f4f5",
    ink: "#09090b",
    accent: "#059669",
    muted: "#52525b",
    line: "#d4d4d8",
    surface: "#ffffff",
  },
];

export default function LoginLanding({ confirmationFailed = false }) {
  const router = useRouter();
  function handleSignedIn() {
    router.replace("/studio");
    router.refresh();
  }

  return (
    <main className="studio landing-page">
      <ScrollProgressBar />
      <ScrollRevealObserver />
      <div className="landing-shell">
        <header className="landing-nav pf-mount pf-mount-0">
          <Link href="/" className="landing-brand">
            PortfolioForge<span>.</span>
          </Link>
          <nav className="landing-nav-links" aria-label="Primary navigation">
            <Link href="/sample">Sample portfolio</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
            <a href="#get-started" className="landing-nav-cta">Sign in</a>
          </nav>
        </header>

        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-hero-copy">
            <p className="landing-eyebrow pf-mount pf-mount-1">Student &amp; developer portfolio studio</p>
            <h1 id="landing-title" className="pf-mount pf-mount-2">
              Your résumé, turned into a real portfolio site and styled PDF.
            </h1>
            <p className="landing-lede pf-mount pf-mount-3">
              Upload a PDF or DOCX résumé, pick from 12 structural layouts and 15 visual styles,
              check ATS readiness before you publish, and export a clickable vector PDF you keep
              forever.
            </p>
            <div className="landing-hero-actions pf-mount pf-mount-4">
              <Link href="/sample" className="landing-sample-link">Explore live sample portfolio ↗</Link>
              <span className="landing-hero-note">Drafts and photos stay private until you publish.</span>
            </div>
          </div>

          <section id="get-started" className="landing-auth pf-mount pf-mount-card" aria-label="Sign in or create an account">
            <h2>Sign in or create an account</h2>
            <p className="landing-auth-sub">
              New here? Check the agreement box and select <strong>Create account</strong>. We will
              email you a confirmation link.
            </p>
            <StudioAccountPanel embedded confirmationFailed={confirmationFailed} onSignedIn={handleSignedIn} />
          </section>
        </section>

        <section className="landing-specs" aria-label="Key product numbers" data-reveal="specs">
          <div className="landing-spec" style={{ "--d": "0ms" }} data-reveal="rise">
            <strong data-count-to="12">12</strong>
            <span>Structural portfolio layouts with exclusive colour themes</span>
          </div>
          <div className="landing-spec" style={{ "--d": "90ms" }} data-reveal="rise">
            <strong data-count-to="15">15</strong>
            <span>Visual styles shared across web preview and PDF export</span>
          </div>
          <div className="landing-spec" style={{ "--d": "180ms" }} data-reveal="rise">
            <strong>6 mo</strong>
            <span>Hosted public link window under /p/your-name</span>
          </div>
          <div className="landing-spec" style={{ "--d": "270ms" }} data-reveal="rise">
            <strong>Vector</strong>
            <span>Clickable PDF 1.4 export with working mailto and project URLs</span>
          </div>
        </section>

        <section className="landing-section" aria-labelledby="compare-title">
          <div data-reveal="strike">
            <h2 id="compare-title" className="pf-strike-replace">
              <span className="pf-strike-old">Plain PDF</span>{" "}
              <span className="pf-strike-arrow" aria-hidden="true">→</span>{" "}
              <span className="pf-strike-new">Live link + Vector PDF.</span>
            </h2>
            <p className="landing-section-lede">
              You shouldn&apos;t have to pick between sending a file or sharing a site. PortfolioForge
              gives you both from one structured draft.
            </p>
          </div>
          <div className="landing-compare-grid">
            <div className="landing-compare-card is-plain" data-reveal="left">
              <p className="landing-compare-label">Plain résumé PDF</p>
              <h3>Static file, zero context</h3>
              <ul className="landing-compare-list">
                <li data-reveal="row" style={{ "--d": "60ms" }}>
                  <span className="cmp-mark is-minus" aria-hidden="true">–</span>
                  <span>Re-attached and re-formatted every time you apply</span>
                </li>
                <li data-reveal="row" style={{ "--d": "120ms" }}>
                  <span className="cmp-mark is-minus" aria-hidden="true">–</span>
                  <span>Plain text bullets with no live project preview</span>
                </li>
                <li data-reveal="row" style={{ "--d": "180ms" }}>
                  <span className="cmp-mark is-minus" aria-hidden="true">–</span>
                  <span>No way to know if anyone opened your work</span>
                </li>
                <li data-reveal="row" style={{ "--d": "240ms" }}>
                  <span className="cmp-mark is-minus" aria-hidden="true">–</span>
                  <span>Fixed look—changing layouts means redoing everything</span>
                </li>
              </ul>
            </div>

            <div className="landing-compare-card is-forge" data-reveal="right">
              <p className="landing-compare-label">PortfolioForge</p>
              <h3>Live link + clickable vector PDF</h3>
              <ul className="landing-compare-list">
                <li data-reveal="row" style={{ "--d": "90ms" }}>
                  <span className="cmp-mark is-plus" aria-hidden="true">✓</span>
                  <span><strong>Both formats in one click:</strong> a hosted <code>/p/your-name</code> link and a style-matched vector PDF</span>
                </li>
                <li data-reveal="row" style={{ "--d": "150ms" }}>
                  <span className="cmp-mark is-plus" aria-hidden="true">✓</span>
                  <span><strong>Working links &amp; selectable text:</strong> clickable mailto, GitHub, and live project URLs in the PDF</span>
                </li>
                <li data-reveal="row" style={{ "--d": "210ms" }}>
                  <span className="cmp-mark is-plus" aria-hidden="true">✓</span>
                  <span><strong>Built-in view counter:</strong> see total views from Menu → Live links</span>
                </li>
                <li data-reveal="row" style={{ "--d": "270ms" }}>
                  <span className="cmp-mark is-plus" aria-hidden="true">✓</span>
                  <span><strong>Switch anytime:</strong> 12 layouts and 15 styles without retyping a single line</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="landing-section" aria-labelledby="gallery-title">
          <div className="landing-gallery-head" data-reveal="mask">
            <div>
              <h2 id="gallery-title">Preview 6 of 12 real layouts before you sign up.</h2>
              <p className="landing-section-lede">
                Every layout ships with its own colour themes and pairs with 15 visual styles
                shared between web preview and clickable vector PDF export.
              </p>
            </div>
            <Link href="/sample" className="landing-sample-link">Open full sample ↗</Link>
          </div>

          <div className="landing-gallery-grid">
            {designPreviews.map((item, idx) => (
              <TiltPreviewCard
                key={item.id}
                style={{ "--d": `${idx * 85}ms` }}
              >
                <div
                  className={`landing-mini landing-mini--${item.id}`}
                  style={{
                    "--mini-bg": item.bg,
                    "--mini-ink": item.ink,
                    "--mini-accent": item.accent,
                    "--mini-muted": item.muted,
                    "--mini-line": item.line,
                    "--mini-surface": item.surface,
                  }}
                  aria-hidden="true"
                >
                  <div className="mini-topbar">
                    <span className="mini-dot" />
                    <span className="mini-label">{item.tag}</span>
                    <span className="mini-pill">{item.typeLabel}</span>
                  </div>
                  <div className="mini-body">
                    <div className="mini-headline" style={{ fontFamily: item.font }}>
                      {item.sampleTitle}
                    </div>
                    <div className="mini-subline">{item.sampleRole}</div>
                    <div className="mini-blocks">
                      <span className="mini-block mini-block--primary" />
                      <span className="mini-block" />
                      <span className="mini-block mini-block--accent" />
                    </div>
                  </div>
                </div>
                <figcaption className="landing-design-meta">
                  <div className="landing-design-row">
                    <h3>{item.name}</h3>
                    <span className="landing-swatches" aria-label={`Palette: ${item.theme}`}>
                      <span style={{ background: item.bg }} />
                      <span style={{ background: item.ink }} />
                      <span style={{ background: item.accent }} />
                    </span>
                  </div>
                  <p className="landing-design-theme">{item.theme} · {item.typeLabel}</p>
                  <p className="landing-design-desc">{item.desc}</p>
                </figcaption>
              </TiltPreviewCard>
            ))}
          </div>

          <p className="landing-gallery-foot" data-reveal="rise" style={{ "--d": "120ms" }}>
            Plus 6 more layouts (Editorial / 001, Split Sidebar, Bento Grid, Editorial Strip,
            Imperial Sovereign, and Celestial Throne) and 15 global styles inside the studio.
          </p>
        </section>

        <section className="landing-section" aria-labelledby="how-title">
          <div data-reveal="mask">
            <h2 id="how-title">From uploaded résumé to live link in three steps.</h2>
            <p className="landing-section-lede">
              No blank canvas or hours of CSS tweaking. Your data stays structured so you can switch
              layouts or regenerate a styled PDF without retyping anything.
            </p>
          </div>
          <ol className="landing-steps" data-reveal="timeline">
            <li data-reveal="step" style={{ "--d": "60ms" }}>
              <span className="landing-step-num">01</span>
              <h3>Upload your PDF or DOCX</h3>
              <p>
                Common fields like name, summary, skills, projects, and education are extracted
                locally into an editable draft you can fix before anyone sees it.
              </p>
            </li>
            <li data-reveal="step" style={{ "--d": "220ms" }}>
              <span className="landing-step-num">02</span>
              <h3>Pick a layout, style, and check ATS</h3>
              <p>
                Preview Desktop, Tablet, and Mobile widths live while switching templates. Run the
                built-in readiness score and paste a job description to spot missing keywords.
              </p>
            </li>
            <li data-reveal="step" style={{ "--d": "380ms" }}>
              <span className="landing-step-num">03</span>
              <h3>Publish your link or export your PDF</h3>
              <p>
                Push a 6-month public URL, track total views from Menu → Live links, delete links
                whenever you want, and download a matching vector PDF to attach to applications.
              </p>
            </li>
          </ol>
        </section>

        <section className="landing-section" aria-labelledby="ats-title">
          <div data-reveal="mask">
            <h2 id="ats-title">Catch missing sections before recruiters do.</h2>
            <p className="landing-section-lede">
              PortfolioForge scores your draft on 7 weighted checks and matches keywords against any
              pasted job description—inside the studio, right before you publish.
            </p>
          </div>
          <LandingAtsDemo />
        </section>

        <section className="landing-section" aria-labelledby="inside-title">
          <h2 id="inside-title" data-reveal="mask">Built for job seekers who care how their work looks.</h2>
          <div className="landing-two-col">
            <div className="landing-col" data-reveal="left">
              <h3>Inside the studio</h3>
              <ul className="landing-list">
                <li data-reveal="row" style={{ "--d": "60ms" }}><strong>Multiple saved drafts:</strong> create a fresh draft per role from Account or the Studio toolbar.</li>
                <li data-reveal="row" style={{ "--d": "130ms" }}><strong>Live device toggle:</strong> inspect Desktop, Tablet, and 390px Mobile views side by side while editing.</li>
                <li data-reveal="row" style={{ "--d": "200ms" }}><strong>Photo controls:</strong> upload a portrait or project image and switch between black &amp; white and full colour.</li>
                <li data-reveal="row" style={{ "--d": "270ms" }}><strong>ATS readiness checker:</strong> 7 weighted section checks plus stopword-filtered keyword matching against any job description.</li>
              </ul>
            </div>
            <div className="landing-col" data-reveal="right">
              <h3>Publishing &amp; ownership</h3>
              <ul className="landing-list">
                <li data-reveal="row" style={{ "--d": "100ms" }}><strong>Private by default:</strong> drafts and uploaded photos are protected by authentication and row-level security.</li>
                <li data-reveal="row" style={{ "--d": "170ms" }}><strong>Live link management:</strong> open, copy, edit, track total views, or delete published links from Menu → Live links.</li>
                <li data-reveal="row" style={{ "--d": "240ms" }}><strong>Zero lock-in PDF:</strong> download a real vector PDF with selectable text and clickable links anytime.</li>
                <li data-reveal="row" style={{ "--d": "310ms" }}><strong>Clear legal terms:</strong> plain-language Terms of Service and Privacy Policy required before creating an account.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="landing-section" aria-label="Ownership note">
          <div className="landing-callout" data-reveal="callout">
            <div>
              <ScrollLitQuote text="You own your résumé, your projects, and the PDF you export—even if you unpublish your link." />
              <p>
                Hosted portfolio platforms can shut down or change pricing overnight. Keep your
                PortfolioForge live link for applications and always walk away with a permanent,
                clickable vector PDF stored on your own device.
              </p>
            </div>
            <a href="#get-started" className="landing-cta-btn pf-magnetic-btn">Create free account</a>
          </div>
        </section>

        <footer className="landing-footer" data-reveal="rise">
          <span>PortfolioForge.</span>
          <div className="landing-footer-links">
            <Link href="/sample">Sample portfolio</Link>
            <Link href="/terms">Terms of Service</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <a href="mailto:tataketan2009@gmail.com">tataketan2009@gmail.com</a>
          </div>
        </footer>
      </div>
    </main>
  );
}
