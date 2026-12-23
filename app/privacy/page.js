import Link from "next/link";
import "../legal.css";

export const metadata = {
  title: "Privacy Policy — PortfolioForge",
  description: "How PortfolioForge collects, stores, and protects your résumé and account data.",
};

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <div className="legal-shell">
        <header className="legal-top">
          <Link href="/" className="legal-brand">
            PortfolioForge<span>.</span>
          </Link>
          <nav className="legal-nav" aria-label="Legal navigation">
            <Link href="/terms">Terms of Service</Link>
            <Link href="/privacy" aria-current="page">Privacy Policy</Link>
            <Link href="/">Back to sign in</Link>
          </nav>
        </header>

        <p className="legal-kicker">PortfolioForge Legal</p>
        <h1>Privacy Policy</h1>
        <p className="legal-updated">Last updated: December 24, 2026</p>

        <p className="legal-lead">
          Résumés contain personal information like your name, email, phone number, education, and
          work history. This page explains what PortfolioForge stores, who can see it, and how you
          control it.
        </p>

        <section className="legal-section">
          <h2>1. Information we collect</h2>
          <ul>
            <li><strong>Account data:</strong> your email address, authentication session tokens, and the timestamp when you accepted our Terms and Privacy Policy.</li>
            <li><strong>Résumé &amp; portfolio content:</strong> files you upload for extraction, parsed text, project links, descriptions, layout choices, and any profile photo you add.</li>
            <li><strong>Published link data:</strong> if you publish a link, the slug, portfolio snapshot, creation time, and 6-month expiration date.</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>2. How we use your data</h2>
          <ul>
            <li>To sign you in and verify your email address.</li>
            <li>To extract structured fields from your uploaded résumé so you can edit your draft.</li>
            <li>To save your private drafts, render previews, generate PDFs, and serve public links you explicitly publish.</li>
          </ul>
          <p>We do <strong>not</strong> sell your personal data or résumé contents to recruiters or advertisers.</p>
        </section>

        <section className="legal-section">
          <h2>3. Private drafts vs. public links</h2>
          <p>
            By default, your drafts and uploaded photos are protected by authentication and
            database row-level security (RLS) so only your account can access them.
          </p>
          <p>
            Only when you click <strong>Publish</strong> does a snapshot become publicly readable
            at its <code>/p/[slug]</code> URL. Leave out phone numbers, home addresses, or other
            sensitive details you do not want visible to anyone with the link.
          </p>
        </section>

        <section className="legal-section">
          <h2>4. Storage and service providers</h2>
          <p>
            Authentication, database storage, and file hosting are powered by Supabase. Depending
            on how the instance is configured, résumé extraction may run locally or through a
            configured AI provider API strictly to parse your document into portfolio fields.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Retention and deleting your data</h2>
          <ul>
            <li>You can delete any published public link immediately inside <strong>Menu → Live links</strong>.</li>
            <li>Published links expire automatically after 6 months unless renewed.</li>
            <li>To delete your account and all saved drafts permanently, email{" "}
              <a href="mailto:tataketan2009@gmail.com">tataketan2009@gmail.com</a>.
            </li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>6. Cookies and local browser state</h2>
          <p>
            PortfolioForge uses essential session cookies to keep you signed in and local browser
            storage for interface preferences (such as theme or preview settings). We do not use
            third-party advertising trackers.
          </p>
        </section>

        <section className="legal-section">
          <h2>7. Your rights</h2>
          <p>
            Depending on where you live (including under India&apos;s Digital Personal Data
            Protection Act, 2023), you have the right to access, correct, or request deletion of
            your personal data, and to withdraw consent by deleting your published links or closing
            your account. You can reach us at{" "}
            <a href="mailto:tataketan2009@gmail.com">tataketan2009@gmail.com</a>.
          </p>
          <p>
            <em>Note: This page is a plain-language policy starter and should be reviewed by a
            qualified lawyer before commercial public launch.</em>
          </p>
        </section>

        <footer className="legal-footer">
          <span>PortfolioForge</span>
          <span>
            <Link href="/terms">Terms of Service</Link> · <Link href="/">Sign in</Link>
          </span>
        </footer>
      </div>
    </main>
  );
}
