"use client";
import { Suspense, createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import StudioAccountPanel from "./StudioAccountPanel";
import DeployedLinksPanel from "./DeployedLinksPanel";
import "../app/studio/studio.css";
import "../app/studio/account-panel.css";

const SidebarContext = createContext(null);
export function useSiteSidebar() { return useContext(SidebarContext); }
const themes = ["dark", "light"];
const sizes = [["small", "Small"], ["normal", "Default"], ["large", "Large"], ["larger", "Extra large"]];
function SidebarRouteSync({ onRoute }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  useEffect(() => { onRoute(searchParams, pathname); }, [searchParams, pathname, onRoute]);
  return null;
}
export default function SiteSidebar({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const onLoginPage = pathname === "/";
  const dialog = useRef(null);
  const trigger = useRef(null);
  const draftOpener = useRef(null);
  const newDraftCreator = useRef(null);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("settings");
  const [theme, setTheme] = useState("dark");
  const [size, setSize] = useState("normal");
  const [confirmationFailed, setConfirmationFailed] = useState(false);
  const syncRoute = useCallback((searchParams, pathname) => {
    if (pathname === "/") return;
    if (searchParams.get("account") === "1") { setTab("account"); setOpen(true); }
    if (searchParams.get("confirmation") === "failed") setConfirmationFailed(true);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    setTheme(root.dataset.siteTheme === "light" ? "light" : "dark");
    setSize(sizes.some(([id]) => id === root.dataset.siteText) ? root.dataset.siteText : "normal");
    function sync(event) {
      if (event.key !== "portfolioforge-preferences") return;
      try {
        const p = JSON.parse(event.newValue || "{}");
        const t = themes.includes(p.theme) ? p.theme : "dark";
        const s = sizes.some(([id]) => id === p.size) ? p.size : "normal";
        root.dataset.siteTheme = t; root.dataset.siteText = s;
        setTheme(t); setSize(s);
      } catch { /* Ignore invalid stored preferences. */ }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open, onLoginPage]);
  const openSidebar = useCallback((section = "settings") => {
    setTab(section === "account" || section === "links" ? section : "settings");
    setOpen(true);
  }, []);
  const registerDraftOpener = useCallback(fn => {
    draftOpener.current = fn;
    return () => { if (draftOpener.current === fn) draftOpener.current = null; };
  }, []);
  const registerNewDraftCreator = useCallback(fn => {
    newDraftCreator.current = fn;
    return () => { if (newDraftCreator.current === fn) newDraftCreator.current = null; };
  }, []);
  function closeSidebar() { setOpen(false); }
  function handleSignedIn() {
    closeSidebar(); router.replace("/studio"); router.refresh();
  }
  function handleSignedOut() {
    closeSidebar(); router.replace("/"); router.refresh();
  }
  function updatePreferences(t, s) {
    document.documentElement.dataset.siteTheme = t;
    document.documentElement.dataset.siteText = s;
    setTheme(t); setSize(s);
    try { localStorage.setItem("portfolioforge-preferences", JSON.stringify({ theme: t, size: s })); } catch { /* Preferences remain active for this visit. */ }
  }
  async function openDraft(id, confirmed) {
    if (draftOpener.current) return draftOpener.current(id, confirmed);
    router.push("/studio?draft=" + encodeURIComponent(id));
    return true;
  }
  function startNewDraft() {
    if (newDraftCreator.current) newDraftCreator.current();
    else router.push("/studio");
    closeSidebar();
  }
  return <SidebarContext.Provider value={{ openSidebar, registerDraftOpener, registerNewDraftCreator }}>
    <Suspense fallback={null}><SidebarRouteSync onRoute={syncRoute} /></Suspense>
    <div className="site-content">{children}</div>
    {!onLoginPage && <button ref={trigger} type="button" className="site-menu-trigger" aria-haspopup="dialog" aria-expanded={open}
      onClick={() => openSidebar("settings")}><span aria-hidden="true">☰</span> Menu</button>}
    {!onLoginPage && <dialog ref={dialog} className="site-sidebar" aria-labelledby="site-sidebar-title"
      onCancel={() => setOpen(false)} onClose={() => { setOpen(false); trigger.current?.focus(); }}
      onClick={event => { if (event.target === event.currentTarget) closeSidebar(); }}>
      <div className="site-sidebar-inner">
        <header className="site-sidebar-header"><h2 id="site-sidebar-title">Menu</h2>
          <button type="button" className="site-sidebar-close" aria-label="Close menu" onClick={closeSidebar}>×</button></header>
        <nav className="site-sidebar-tabs" aria-label="Menu sections">
          <button type="button" aria-pressed={tab === "account"} onClick={() => setTab("account")}>Account</button>
          <button type="button" aria-pressed={tab === "links"} onClick={() => setTab("links")}>Live links</button>
          <button type="button" aria-pressed={tab === "settings"} onClick={() => setTab("settings")}>Settings</button>
        </nav>
        {tab === "account" ? <div className="studio site-sidebar-account">
          <StudioAccountPanel embedded onOpenDraft={openDraft} onNewDraft={startNewDraft} confirmationFailed={confirmationFailed} onClose={closeSidebar}
            onSignedIn={handleSignedIn} onSignedOut={handleSignedOut} />
        </div> : tab === "links" ? <DeployedLinksPanel onOpenDraft={openDraft} onOpenAccount={() => setTab("account")} onClose={closeSidebar} />
          : <section className="site-settings" aria-label="Website settings">
          <h3>Appearance</h3><p>Choose the website color theme.</p>
          <div className="site-choice-group" role="group" aria-label="Color theme">
            {themes.map(t => <button type="button" key={t} aria-pressed={theme === t} onClick={() => updatePreferences(t, size)}>{t === "dark" ? "Dark" : "Light"}</button>)}
          </div>
          <h3>Text size</h3><p>Adjust text throughout the website.</p>
          <div className="site-choice-group" role="group" aria-label="Text size">
            {sizes.map(([id, label]) => <button type="button" key={id} aria-pressed={size === id} onClick={() => updatePreferences(theme, id)}>{label}</button>)}
          </div>
          <button type="button" className="site-reset" onClick={() => updatePreferences("dark", "normal")}>Reset appearance</button>
        </section>}
      </div>
    </dialog>}
  </SidebarContext.Provider>;
}
