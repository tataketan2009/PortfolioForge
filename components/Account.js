"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { browserSupabase } from "../lib/supabase/browser";

export default function Account() {
  const [client, setClient] = useState(null);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("login");
  const [acceptedLegal, setAcceptedLegal] = useState(false);
  const [drafts, setDrafts] = useState([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (new URL(window.location.href).searchParams.get("error") === "confirmation") setMessage("The confirmation link could not be verified. Try signing in.");
    let supabase;
    try { supabase = browserSupabase(); }
    catch { setMessage("Could not initialize Supabase. Check the project settings."); setReady(true); return; }
    if (!supabase) { setReady(true); return; }
    setClient(supabase);
    let active = true;
    let authEventSeen = false;
    const timeout = window.setTimeout(() => {
      if (active) { setReady(true); setMessage("Session check took too long. You can try signing in again."); }
    }, 6000);
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      authEventSeen = true;
      window.clearTimeout(timeout);
      setUser(session?.user || null); setReady(true);
    });
    // Reading the local session lets the form appear without waiting for a network request.
    // Database access remains protected by Supabase's authenticated policies.
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      window.clearTimeout(timeout);
      if (!authEventSeen) setUser(data.session?.user || null);
      setReady(true);
      if (error) setMessage("Could not restore your session. Please sign in again.");
    }).catch(() => {
      if (!active) return;
      window.clearTimeout(timeout);
      setReady(true); setMessage("Could not restore your session. Please sign in again.");
    });
    return () => { active = false; window.clearTimeout(timeout); subscription.subscription.unsubscribe(); };
  }, []);
  useEffect(() => {
    if (!client || !user) { setDrafts([]); return; }
    let active = true;
    client.from("portfolio_drafts").select("id,title,updated_at").eq("user_id", user.id)
      .order("updated_at", { ascending: false }).then(({ data, error }) => {
        if (!active) return;
        if (error) setMessage("Could not load drafts. Check the database setup.");
        else setDrafts(data || []);
      });
    return () => { active = false; };
  }, [client, user?.id]);
  async function submit(event) {
    event.preventDefault();
    if (mode === "signup" && !acceptedLegal) {
      setMessage("Please agree to the Terms of Service and Privacy Policy before creating an account.");
      return;
    }
    setBusy(true); setMessage("");
    try {
      const result = mode === "signup"
        ? await client.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: window.location.origin + "/auth/callback",
              data: { accepted_legal_at: new Date().toISOString() },
            },
          })
        : await client.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      setPassword("");
      if (mode === "signup" && !result.data.session) setMessage("Check your email to confirm your account.");
      else setMessage("Signed in.");
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  async function signOut() {
    setBusy(true);
    const { error } = await client.auth.signOut({ scope: "local" });
    setMessage(error ? error.message : "Signed out."); setBusy(false);
  }
  return <main className="studio"><div className="studio-top">
    <Link href="/" className="studio-brand">PortfolioForge<span>.</span></Link><Link href="/studio">Portfolio Studio ↗</Link>
  </div><div className="studio-wrap"><p className="studio-kicker">Student workspace</p><h1>Account</h1>
    {!ready ? <p>Checking your session…</p> : !client ? <div className="studio-panel"><h2>Connect Supabase</h2><p>Add the Supabase URL and publishable key to .env.local, then restart the app. See the setup guide in docs/supabase-setup.md.</p></div>
      : user ? <><div className="studio-panel"><h2>Your account</h2><p>{user.email}</p>
        <button className="studio-button secondary" onClick={signOut} disabled={busy}>Sign out</button></div>
        <div className="studio-panel"><h2>Saved drafts</h2>
          {drafts.length ? <ul>{drafts.map(d => <li key={d.id}><Link href={"/studio?draft=" + d.id}>{d.title}</Link> · {new Date(d.updated_at).toLocaleDateString()}</li>)}</ul> : <p>No saved drafts yet.</p>}
          <div className="studio-actions">
            <Link className="studio-button" href="/studio">+ New draft</Link>
            <Link className="studio-button secondary" href="/studio">Open Studio</Link>
          </div>
        </div></>
      : <form className="studio-panel" onSubmit={submit}><h2>{mode === "signup" ? "Create an account" : "Sign in"}</h2>
        <label className="studio-field"><span>Email</span><input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label className="studio-field"><span>Password</span><input type="password" required minLength={8} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={e => setPassword(e.target.value)} /></label>
        {mode === "signup" && (
          <label className="studio-consent">
            <input type="checkbox" checked={acceptedLegal} onChange={e => setAcceptedLegal(e.target.checked)} />
            <span>I agree to the <Link href="/terms" target="_blank" rel="noopener noreferrer">Terms of Service</Link> and <Link href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>.</span>
          </label>
        )}
        <div className="studio-actions"><button className="studio-button" disabled={busy || (mode === "signup" && !acceptedLegal)}>{mode === "signup" ? "Create account" : "Sign in"}</button>
          <button type="button" className="studio-button secondary" onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setMessage(""); }}>{mode === "signup" ? "Back to sign in" : "Create account"}</button></div>
      </form>}
    {message && <p role="status">{message}</p>}
  </div></main>;
}
