import Link from "next/link";
import "./landing.css";

export const metadata = {
  title: "Page not found — PortfolioForge",
  description: "The page you are looking for could not be found.",
};

export default function NotFound() {
  return (
    <main className="studio landing-page">
      <div className="landing-shell" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <header className="landing-nav">
          <Link href="/" className="landing-brand">
            PortfolioForge<span>.</span>
          </Link>
          <nav className="landing-nav-links" aria-label="Primary navigation">
            <Link href="/sample">Sample portfolio</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
          </nav>
        </header>

        <section
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "flex-start",
            padding: "64px 0",
            maxWidth: "560px",
          }}
          aria-labelledby="not-found-title"
        >
          <p className="landing-eyebrow">Error 404</p>
          <h1
            id="not-found-title"
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: "clamp(2rem, 4vw, 3.2rem)",
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              margin: "0 0 16px",
            }}
          >
            This page doesn&apos;t exist.
          </h1>
          <p className="landing-lede" style={{ marginBottom: "28px" }}>
            The link may be outdated, unpublished, or mistyped. Head back to PortfolioForge or
            explore the live sample portfolio.
          </p>
          <div className="landing-hero-actions">
            <Link href="/" className="landing-cta-btn">Back to home</Link>
            <Link href="/sample" className="landing-sample-link">Explore live sample ↗</Link>
          </div>
        </section>

        <footer className="landing-footer">
          <span>PortfolioForge.</span>
          <div className="landing-footer-links">
            <Link href="/terms">Terms of Service</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <a href="mailto:tataketan2009@gmail.com">tataketan2009@gmail.com</a>
          </div>
        </footer>
      </div>
    </main>
  );
}
