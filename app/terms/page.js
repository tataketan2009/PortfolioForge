import Link from "next/link";
import "../legal.css";

export const metadata = {
  title: "Terms of Service — PortfolioForge",
  description: "Plain-language terms governing your use of PortfolioForge.",
};

export default function TermsPage() {
  return (
    <main className="legal-page">
      <div className="legal-shell">
        <header className="legal-top">
          <Link href="/" className="legal-brand">
            PortfolioForge<span>.</span>
          </Link>
          <nav className="legal-nav" aria-label="Legal navigation">
            <Link href="/terms" aria-current="page">Terms of Service</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/">Back to sign in</Link>
          </nav>
        </header>

        <p className="legal-kicker">PortfolioForge Legal</p>
        <h1>Terms of Service</h1>
        <p className="legal-updated">Last updated: December 24, 2026</p>

        <p className="legal-lead">
          By creating a PortfolioForge account or using the studio, you agree to these terms.
          We wrote them in plain language so you know exactly what you own, what we host, and
          what rules apply.
        </p>

        <section className="legal-section">
          <h2>1. What PortfolioForge does</h2>
          <p>
            PortfolioForge helps students and professionals turn a résumé into a formatted portfolio
            draft, preview it across devices, export a vector PDF, and optionally publish a hosted
            public link under <code>/p/[slug]</code>.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. Your account and eligibility</h2>
          <ul>
            <li>You must provide a valid email address and keep your password secure.</li>
            <li>You are responsible for activity that happens under your signed-in account.</li>
            <li>You must be at least 18 years old, or have permission from a parent or guardian, to create an account.</li>
            <li>You must accept both these Terms of Service and the <Link href="/privacy">Privacy Policy</Link> before signing up.</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>3. Your content and ownership</h2>
          <p>
            <strong>You keep full ownership</strong> of the résumés, photos, project descriptions,
            links, and exported PDFs you upload or create in PortfolioForge.
          </p>
          <p>
            By uploading content, you grant PortfolioForge a limited permission to store, parse,
            format, and display it solely to provide the studio features you request (including
            making a link public when you choose to publish one).
          </p>
        </section>

        <section className="legal-section">
          <h2>4. Public links and 6-month hosting</h2>
          <ul>
            <li>Drafts and uploaded photos stay private unless you explicitly publish a public portfolio link.</li>
            <li>Published links (<code>/p/[slug]</code>) are intended to be viewed by anyone who has the URL and expire automatically after 6 months unless renewed.</li>
            <li>You can delete a published link at any time from <strong>Menu → Live links</strong> inside the studio.</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>5. Acceptable use</h2>
          <p>Do not use PortfolioForge to:</p>
          <ul>
            <li>Upload content you do not own or do not have permission to share (including someone else&apos;s private résumé or photo).</li>
            <li>Publish unlawful, harassing, fraudulent, malicious, or deceptive material.</li>
            <li>Attempt to bypass authentication, scrape other users&apos; accounts, overload the upload API, or probe the service for vulnerabilities.</li>
          </ul>
          <p>We may suspend accounts or remove public links that violate these rules.</p>
        </section>

        <section className="legal-section">
          <h2>6. Accuracy and no hiring guarantee</h2>
          <p>
            Automated résumé parsing can make mistakes. Always review your dates, titles, links,
            and contact details before exporting a PDF or publishing a link. PortfolioForge is a
            presentation tool and does not guarantee ATS acceptance, interviews, or job offers.
          </p>
        </section>

        <section className="legal-section">
          <h2>7. Availability and changes</h2>
          <p>
            PortfolioForge is provided &ldquo;as is&rdquo; and may change, pause, or discontinue
            features over time. Always keep a local backup of your résumé and exported PDF. We may
            update these terms occasionally and will revise the &ldquo;Last updated&rdquo; date at
            the top of this page.
          </p>
        </section>

        <section className="legal-section">
          <h2>8. Contact</h2>
          <p>
            Questions about these terms or requests to remove content can be emailed to{" "}
            <a href="mailto:tataketan2009@gmail.com">tataketan2009@gmail.com</a>.{" "}
            <em>Note: This page is a plain-language starting point and is not formal legal advice.</em>
          </p>
        </section>

        <footer className="legal-footer">
          <span>PortfolioForge</span>
          <span>
            <Link href="/privacy">Privacy Policy</Link> · <Link href="/">Sign in</Link>
          </span>
        </footer>
      </div>
    </main>
  );
}
