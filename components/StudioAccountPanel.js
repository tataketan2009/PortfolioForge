"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getStudioAccount, studioAuthenticate, studioSignOut, studioResend } from "../app/studio/account-actions";

export default function StudioAccountPanel({ onOpenDraft, onNewDraft, onClose, onSignedIn, onSignedOut, onAccountChange, confirmationFailed, embedded = false }) {
  const [account, setAccount] = useState(null);
  const [message, setMessage] = useState(confirmationFailed ? "The confirmation link could not be verified. Request a new email or sign in." : "");
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [ready, setReady] = useState(false);
  const [pendingDraft, setPendingDraft] = useState("");
  const [acceptedLegal, setAcceptedLegal] = useState(false);
  const [errorTick, setErrorTick] = useState(0);
  const [isError, setIsError] = useState(Boolean(confirmationFailed));
  const showError = (text) => {
    setMessage(text);
    setIsError(true);
    setErrorTick((n) => n + 1);
  };
  useEffect(() => { onAccountChange?.(account); }, [account, onAccountChange]);
  useEffect(() => { setReady(true); }, []);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  async function refresh() {
    if (mounted.current) setChecking(true);
    let timeoutId;
    try {
      const result = await Promise.race([
        getStudioAccount(),
        new Promise((_, reject) => { timeoutId = window.setTimeout(() => reject(Error("Account check timed out")), 10000); }),
      ]);
      if (mounted.current) setAccount(result || { configured: true, user: null, drafts: [] });
    } catch {
      // The sign-in / create-account form stays available even if the account check fails.
      if (mounted.current) showError("Could not load your account. You can still sign in or create an account below.");
    } finally {
      window.clearTimeout(timeoutId);
      if (mounted.current) setChecking(false);
    }
  }
  useEffect(() => { refresh(); }, []);
  async function authenticate(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget, event.nativeEvent.submitter);
    if (form.get("intent") === "signup" && !acceptedLegal) {
      showError("Please agree to the Terms of Service and Privacy Policy before creating an account.");
      return;
    }
    setBusy(true); setMessage(""); setIsError(false);
    try {
      const result = await studioAuthenticate(form);
      if (result.error) showError(result.error);
      else {
        setIsError(false);
        setMessage(result.confirm ? "Check your email to confirm, then sign in." : "Signed in.");
        await refresh();
        if (!result.confirm) onSignedIn?.();
      }
    } catch { showError("Could not sign in. Please try again."); }
    finally { setBusy(false); }
  }
  async function resend(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true); setMessage(""); setIsError(false);
    try {
      const result = await studioResend(form);
      if (result.error) showError(result.error);
      else { setIsError(false); setMessage("If the address can receive a confirmation, check your inbox and spam folder."); }
    } catch { showError("Could not request a confirmation. Please try again later."); }
    finally { setBusy(false); }
  }
  async function signOut(reason = "out") {
    setBusy(true); setMessage(""); setIsError(false);
    try {
      const result = await studioSignOut();
      if (result.error) showError(result.error);
      else {
        setAccount({ configured: true, user: null, drafts: [] });
        setMessage(reason === "switch" ? "Signed out. Enter the new details below, then select Create account." : "Signed out.");
        onSignedOut?.(reason);
      }
    } catch { showError("Could not sign out. Please try again."); }
    finally { setBusy(false); }
  }
  async function openDraft(id) {
    setBusy(true); setMessage(""); setIsError(false);
    try {
      const opened = await onOpenDraft(id, Boolean(pendingDraft));
      if (opened) { setPendingDraft(""); onClose(); }
      else setPendingDraft(id);
    } catch (error) { showError(error.message || "Could not open the draft."); }
    finally { setBusy(false); }
  }
  return <section className="studio-panel studio-account-panel" aria-label="Account and saved drafts">
    {!embedded && <div className="studio-account-heading"><h2>Account / drafts</h2>
      <button type="button" className="studio-button secondary" onClick={onClose}>Close</button></div>}
    {message && (
      <p key={isError ? `err-${errorTick}` : "status"} role={isError ? "alert" : "status"} className={isError ? "studio-account-error" : undefined}>
        {message}
      </p>
    )}
    {account?.configured === false ? <p>Connect Supabase to use your account.</p>
      : account?.error ? <><p>{account.error}</p><button type="button" onClick={refresh} disabled={checking} className="studio-button secondary">Retry</button></>
      : account?.user ? <>
        <div className="studio-account-heading"><p>{account.user.email}</p>
          <span className="studio-account-actions">
            <button type="button" className="studio-button secondary" disabled={busy} onClick={() => signOut("switch")}>Create another account</button>
            <button type="button" className="studio-button secondary" disabled={busy} onClick={() => signOut("out")}>Sign out</button>
          </span></div>
        <h3>Saved drafts</h3>
        <div className="studio-actions" style={{ marginTop: "6px", marginBottom: "10px" }}>
          <button type="button" className="studio-button" disabled={busy} onClick={() => { onNewDraft?.(); onClose?.(); }}>+ New draft</button>
        </div>
        {account.draftError ? <p>Could not load drafts. <button type="button" onClick={refresh}>Retry</button></p>
          : account.drafts?.length ? <ul className="studio-account-list">{account.drafts.map(d =>
            <li key={d.id}><span>{d.title}</span><button type="button" className="studio-button secondary" disabled={busy} onClick={() => openDraft(d.id)}>Open draft</button></li>)}</ul>
          : <p>No saved drafts yet.</p>}
        {pendingDraft && <div className="studio-warning"><p>Opening this draft replaces the current editor contents. Save your current work first if you need it.</p>
          <div className="studio-actions"><button type="button" className="studio-button" disabled={busy} onClick={() => openDraft(pendingDraft)}>Replace editor contents</button>
            <button type="button" className="studio-button secondary" onClick={() => setPendingDraft("")}>Cancel</button></div></div>}
      </> : <form key={isError ? `form-err-${errorTick}` : "form-ok"} className={isError ? "studio-account-form is-shaking" : "studio-account-form"} onSubmit={authenticate}>
        <label className="studio-field"><span>Email</span><input name="email" type="email" required autoComplete="email" /></label>
        <label className="studio-field"><span>Password</span><input name="password" type="password" required minLength={8} maxLength={256} autoComplete="current-password" /></label>
        <label className="studio-consent">
          <input type="checkbox" name="acceptedLegal" checked={acceptedLegal} onChange={e => setAcceptedLegal(e.target.checked)} />
          <span>I agree to the <Link href="/terms" target="_blank" rel="noopener noreferrer">Terms of Service</Link> and <Link href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link> (required to create an account).</span>
        </label>
        <div className="studio-actions">
          <button className="studio-button" name="intent" value="login" disabled={busy || !ready}>Sign in</button>
          <button className="studio-button secondary" name="intent" value="signup" disabled={busy || !ready || !acceptedLegal}>Create account</button>
        </div>
      </form>}
    {account?.configured && !account.user && <details className="studio-resend">
      <summary>Resend confirmation email</summary>
      <form onSubmit={resend}><label className="studio-field"><span>Email used at signup</span><input name="email" type="email" required autoComplete="email" /></label>
        <button className="studio-button secondary" disabled={busy || !ready}>Resend email</button></form>
    </details>}
  </section>;
}
