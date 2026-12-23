"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import StudioAccountPanel from "./StudioAccountPanel";

export default function LoginLanding({ confirmationFailed = false }) {
  const router = useRouter();
  function handleSignedIn() {
    router.replace("/studio");
    router.refresh();
  }
  return <main className="studio login-landing">
    <div className="login-shell">
      <section className="login-intro" aria-labelledby="login-title">
        <p className="login-brand">PortfolioForge<span>.</span></p>
        <p className="studio-kicker">Student portfolio studio</p>
        <h1 id="login-title">Welcome to your portfolio studio.</h1>
        <p className="studio-lede">Sign in or create an account with your email to open the portfolio editor. Your drafts and photos stay private to your account.</p>
        <p className="login-legal-links">
          <Link href="/terms">Terms of Service</Link>
          <span aria-hidden="true"> · </span>
          <Link href="/privacy">Privacy Policy</Link>
        </p>
      </section>
      <section className="login-card" aria-label="Sign in or create an account">
        <h2>Sign in or create an account</h2>
        <p className="login-card-sub">New here? Check the agreement box and select <strong>Create account</strong> below. We will email you a confirmation link.</p>
        <StudioAccountPanel embedded confirmationFailed={confirmationFailed} onSignedIn={handleSignedIn} />
      </section>
    </div>
  </main>;
}
