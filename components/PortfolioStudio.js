"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import DraftEditor from "./DraftEditor";
import PortfolioPreview from "./PortfolioPreview";
import TemplateGallery from "./TemplateGallery";
import LiveDraftPreview from "./LiveDraftPreview";
import ResumeResult from "./ResumeResult";
import AppearanceControls from "./AppearanceControls";
import PublishPortfolioPanel from "./PublishPortfolioPanel";
import ImageAnimationControls from "./ImageAnimationControls";
import { useSiteSidebar } from "./SiteSidebar";
import { defaultPresentation } from "../lib/presentation.mjs";
import { emptyPortfolio, safeEmail, SAMPLE_PORTRAIT } from "../lib/portfolio-draft.mjs";
import demo from "../data/demo-draft.json";
import { loadDraft, saveDraft } from "../lib/supabase/drafts";
import { browserSupabase } from "../lib/supabase/browser";

export default function PortfolioStudio({ aiAvailable }) {
  const [stage, setStage] = useState("upload");
  const [inputMode, setInputMode] = useState("file");
  const [file, setFile] = useState(null);
  const [pastedText, setPastedText] = useState("");
  const [useAI, setUseAI] = useState(false);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState(emptyPortfolio);
  const [source, setSource] = useState("");
  const [flags, setFlags] = useState([]);
  const [approved, setApproved] = useState(false);
  const [showEmail, setShowEmail] = useState(false);
  const [showLinks, setShowLinks] = useState(false);
  const [portrait, setPortrait] = useState("");
  const [kind, setKind] = useState("resume");
  const [theme, setTheme] = useState("classic");
  const [presentation, setPresentation] = useState(defaultPresentation);
  const [savedId, setSavedId] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const { openSidebar, registerDraftOpener, registerNewDraftCreator } = useSiteSidebar();
  const draftOpener = useRef(null);
  const newDraftCreator = useRef(null);
  const imagePaths = useRef(new Map());
  useEffect(() => {
    const params = new URL(window.location.href).searchParams;
    const id = params.get("draft");
    if (!id) return;
    let active = true;
    setBusy(true);
    loadDraft(id, imagePaths.current).then(result => {
      if (!active) return;
      setDraft(result.draft); setKind(result.kind); setTheme(result.theme);
      setPresentation(result.presentation); setPortrait(result.portrait);
      setShowEmail(result.showEmail); setShowLinks(result.showLinks);
      setSavedId(id); setApproved(false); setStage("review");
      setSaveMessage("Draft loaded.");
    }).catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, []);
  async function openAccountDraft(id, confirmed) {
    if (stage !== "upload" && !confirmed) return false;
    const paths = new Map();
    const result = await loadDraft(id, paths);
    imagePaths.current = paths;
    setDraft(result.draft); setKind(result.kind); setTheme(result.theme);
    setPresentation(result.presentation); setPortrait(result.portrait);
    setShowEmail(result.showEmail); setShowLinks(result.showLinks);
    setSource(""); setFlags([]); setSavedId(id); setApproved(false);
    setError(""); setSaveMessage("Draft loaded."); setStage("review");
    const url = new URL(window.location.href);
    url.searchParams.delete("account"); url.searchParams.set("draft", id);
    window.history.replaceState(null, "", url);
    return true;
  }
  draftOpener.current = openAccountDraft;
  useEffect(() => registerDraftOpener((...args) => draftOpener.current(...args)), [registerDraftOpener]);
  function startNewDraft() {
    setDraft(emptyPortfolio());
    setSource("");
    setFlags([]);
    setPortrait("");
    setFile(null);
    setKind("resume");
    setTheme("classic");
    setPresentation(defaultPresentation());
    setApproved(false);
    setShowEmail(false);
    setShowLinks(false);
    setSavedId("");
    setSaveMessage("");
    setError("");
    imagePaths.current.clear();
    setStage("upload");
    if (new URL(window.location.href).searchParams.has("draft")) window.history.replaceState(null, "", "/studio");
  }
  newDraftCreator.current = startNewDraft;
  useEffect(() => registerNewDraftCreator?.(() => newDraftCreator.current()), [registerNewDraftCreator]);
  async function saveCurrentDraft() {
    setSaving(true); setError(""); setSaveMessage("");
    try {
      const id = await saveDraft({ draft, kind, theme, presentation, portrait, showEmail, showLinks }, savedId, imagePaths.current);
      setSavedId(id);
      const url = new URL(window.location.href);
      url.searchParams.set("draft", id);
      window.history.replaceState(null, "", url);
      setSaveMessage("Draft saved to your account.");
      return id;
    } catch (err) { setError(err.message || "Could not save your draft."); return ""; }
    finally { setSaving(false); }
  }
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [stage]);
  useEffect(() => () => { if (portrait.startsWith("blob:")) URL.revokeObjectURL(portrait); }, [portrait]);
  const controller = useRef(null);
  const projectImages = useRef(new Set());
  useEffect(() => {
    const used = new Set(draft.projects.map(item => item.image).filter(Boolean));
    for (const url of projectImages.current) {
      if (!used.has(url)) { URL.revokeObjectURL(url); projectImages.current.delete(url); }
    }
  }, [draft.projects]);
  useEffect(() => () => {
    for (const url of projectImages.current) URL.revokeObjectURL(url);
    projectImages.current.clear();
  }, []);

  function selectFile(event) {
    const chosen = event.target.files?.[0] || null;
    setError(""); setConsent(false);
    if (chosen && (!/\.(pdf|docx)$/i.test(chosen.name) || chosen.size > 5 * 1024 * 1024)) {
      setFile(null); event.target.value = ""; setError("Choose a PDF or DOCX file up to 5 MB."); return;
    }
    setFile(chosen);
  }
  function acceptDraft(data, text, warnings) {
    setDraft(data); setSource(text); setFlags(warnings || []); setPortrait(""); setKind("resume"); setTheme("classic");
    setPresentation(defaultPresentation());
    setApproved(false); setShowEmail(false); setShowLinks(false); setError(""); setStage("template");
    setSavedId(""); setSaveMessage(""); imagePaths.current.clear();
    if (new URL(window.location.href).searchParams.has("draft")) window.history.replaceState(null, "", "/studio");
  }
  async function upload(event) {
    event.preventDefault();
    const trimmedText = pastedText.trim();
    if (inputMode === "text") {
      if (trimmedText.length < 20) { setError("Paste at least 20 characters of your résumé text."); return; }
    } else if (!file) {
      setError("Choose a résumé first."); return;
    }
    if (useAI && !consent) { setError("Confirm permission to send the text to OpenAI."); return; }
    const form = new FormData();
    if (inputMode === "text") form.set("rawText", trimmedText);
    else form.set("file", file);
    form.set("mode", useAI ? "ai" : "manual");
    if (useAI) form.set("consent", "yes");
    const abort = new AbortController(); controller.current = abort;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/resume", { method: "POST", body: form, signal: abort.signal });
      const result = await response.json();
      if (!response.ok) throw Error(result.message || "The résumé could not be read.");
      acceptDraft(result.data, result.text, result.flags);
      setFile(null);
      setPastedText("");
    } catch (err) {
      setError(err.name === "AbortError" ? "Upload cancelled." : err.message || "Upload failed. Try again.");
    } finally { setBusy(false); controller.current = null; }
  }
  function loadDemo() {
    acceptDraft(structuredClone(demo.draft), demo.text, []);
    setPortrait(SAMPLE_PORTRAIT);
    setFile(null);
  }
  function selectPortrait(event) {
    const image = event.target.files?.[0];
    if (!image) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(image.type) || image.size > 5 * 1024 * 1024) {
      setError("Choose a JPG, PNG or WebP photo up to 5 MB."); event.target.value = ""; return;
    }
    setError(""); setPortrait(URL.createObjectURL(image));
    event.target.value = "";
  }
  function selectProjectImage(index, image) {
    if (!image) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(image.type) || image.size > 5 * 1024 * 1024) {
      setError("Choose a JPG, PNG or WebP project image up to 5 MB."); return;
    }
    const url = URL.createObjectURL(image);
    projectImages.current.add(url);
    setError(""); setApproved(false);
    setDraft(current => ({ ...current, projects: current.projects.map((item, i) => i === index ? { ...item, image: url } : item) }));
  }
  function review(event) {
    event.preventDefault();
    if (!draft.basics.full_name.trim()) { setError("Add your full name before previewing."); return; }
    if (showEmail && !safeEmail(draft.basics.email)) { setError("Add a valid email or turn off email visibility."); return; }
    if (!approved) { setError("Confirm that you reviewed the details."); return; }
    setError(""); setStage("preview");
  }
  function startEditing() {
    setShowEmail(kind === "resume" && Boolean(safeEmail(draft.basics.email)));
    setShowLinks(kind === "resume");
    setApproved(false); setError(""); setStage("review");
  }
  const accountHeader = <div className="studio-top">
    <Link href="/" className="studio-brand">PortfolioForge<span>.</span></Link>
    <div className="studio-actions">
      <button type="button" className="text-button" onClick={() => openSidebar("account")}>Account / drafts</button>
      <Link href="/">View sample site ↗</Link>
    </div>
  </div>;


  if (stage === "preview") return <>
    <header className="studio-preview-header">{accountHeader}</header>
    {kind === "resume"
    ? <ResumeResult draft={draft} theme={theme} presentation={presentation} showEmail={showEmail} showLinks={showLinks} onBack={backToReview} />
    : <PortfolioPreview draft={draft} showEmail={showEmail} showLinks={showLinks} portrait={portrait} theme={theme} presentation={presentation} onBack={backToReview} />}</>;
  function backToReview() {
    setError(""); setStage("review"); window.scrollTo({ top: 0, behavior: "instant" });
  }

  return <main className="studio">
    {accountHeader}
    <div className="studio-wrap">
      <p className="studio-kicker">Portfolio workspace</p>
      <h1>Portfolio Studio</h1>
      <p className="studio-lede">Upload your résumé, choose a design, and edit your information with a live preview.</p>
      <ol className="studio-steps" aria-label="Progress">
        <li aria-current={stage === "upload" ? "step" : undefined}>01 · Upload</li>
        <li aria-current={stage === "template" ? "step" : undefined}>02 · Template</li>
        <li aria-current={stage === "review" ? "step" : undefined}>03 · Edit</li>
        <li>04 · Preview</li>
      </ol>
      {error && <p className="studio-error" role="alert">{error}</p>}
      {stage === "upload" ? <form className="studio-panel" onSubmit={upload}>
        <h2>Start with your résumé</h2>
        <p>Upload a text-based PDF or DOCX up to 5 MB, or paste plain text from Google Docs or Notion. Nothing is saved until you click Save.</p>
        <div className="site-choice-group" role="tablist" aria-label="Résumé input method" style={{ marginBottom: "16px" }}>
          <button type="button" role="tab" aria-selected={inputMode === "file"} aria-pressed={inputMode === "file"}
            disabled={busy} onClick={() => { setInputMode("file"); setError(""); }}>Upload PDF / DOCX</button>
          <button type="button" role="tab" aria-selected={inputMode === "text"} aria-pressed={inputMode === "text"}
            disabled={busy} onClick={() => { setInputMode("text"); setError(""); }}>Paste résumé text</button>
        </div>
        {inputMode === "file" ? (
          <label className="studio-field"><span>Résumé file</span><input type="file" accept=".pdf,.docx" onChange={selectFile} disabled={busy} /></label>
        ) : (
          <label className="studio-field"><span>Paste your résumé text</span>
            <textarea rows={9} value={pastedText} onChange={e => { setPastedText(e.target.value); setError(""); }} disabled={busy}
              placeholder={"Your Name\nRole · City · email@example.com\n\nSummary\n...\n\nSkills\n...\n\nProjects\n...\n\nExperience\n...\n\nEducation\n..."} /></label>
        )}
        {aiAvailable ? <div className="studio-options">
          <label><input type="checkbox" checked={useAI} onChange={e => { setUseAI(e.target.checked); setConsent(false); }} disabled={busy} /> Extract fields with OpenAI</label>
          {useAI && <label><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} disabled={busy} /> I agree to send the extracted résumé text to OpenAI. API charges may apply.</label>}
        </div> : <p className="studio-note">Common fields are filled locally when possible. You can review and correct them afterward.</p>}
        <div className="studio-actions">
          <button className="studio-button" disabled={busy || (inputMode === "file" ? !file : pastedText.trim().length < 20)}>{busy ? "Reading résumé…" : "Choose a template →"}</button>
          {busy ? <button type="button" className="studio-button secondary" onClick={() => controller.current?.abort()}>Cancel</button>
            : <button type="button" className="studio-button secondary" onClick={loadDemo}>Try fictional example</button>}
        </div>
      </form> : stage === "template" ? <TemplateGallery kind={kind} theme={theme} presentation={presentation} onPresentation={setPresentation} onKind={setKind} onTheme={setTheme}
        onContinue={startEditing} onBack={() => { setError(""); setStage("upload"); }} /> : <form onSubmit={review}>
        <div className="studio-panel review-intro">
          <h2>Edit your information</h2>
          <p>Check the extracted details and edit them while watching the live preview. Save your draft to your account to keep it across sessions.</p>
          <div className="studio-actions">
            <button type="button" className="studio-button" disabled={saving} onClick={saveCurrentDraft}>{saving ? "Saving…" : "Save private draft"}</button>
            <button type="button" className="studio-button secondary" onClick={() => { setError(""); setStage("template"); }}>Change template</button>
            <button type="button" className="studio-button secondary" onClick={startNewDraft}>+ New draft</button>
          </div>
          {!browserSupabase() && <p className="studio-note">Connect Supabase to enable account saving. See the setup guide.</p>}
          <p className="studio-note">Open Menu and select Account to sign in or load a saved draft.</p>
          {saveMessage && <p role="status">{saveMessage}</p>}
          {flags.length > 0 && <div className="studio-warning"><strong>Check these extracted fields</strong>
            <ul>{flags.map((flag, i) => <li key={i}>{flag.path} — {flag.reason}</li>)}</ul></div>}
          {source && <details className="source-details"><summary>Show original résumé text</summary><pre>{source}</pre></details>}
        </div>
          {kind === "portfolio" && <div className="studio-panel">
            <h2>Portfolio photo</h2>
          <p>Add a JPG, PNG or WebP up to 5 MB. Save your private draft to store the photo.</p>
          {portrait && <div className="portrait-picker-preview"><img src={portrait} alt="Selected portfolio photo"
            style={{ filter: presentation.photoColor === "color" ? "none" : "grayscale(1) contrast(1.08)" }} />
            <button type="button" className="studio-button secondary" onClick={() => setPortrait("")}>Remove photo</button></div>}
          <label className="studio-field"><span>{portrait ? "Replace photo" : "Choose a photo"}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={selectPortrait} /></label>
          <fieldset className="photo-color-control">
            <legend>Photo colour</legend>
            <div className="site-choice-group" role="group" aria-label="Portfolio photo colour">
              <button type="button" aria-pressed={presentation.photoColor !== "color"}
                onClick={() => setPresentation(current => ({ ...current, photoColor: "bw" }))}>Black &amp; white</button>
              <button type="button" aria-pressed={presentation.photoColor === "color"}
                onClick={() => setPresentation(current => ({ ...current, photoColor: "color" }))}>Full colour</button>
            </div>
            <p className="control-hint">Choose how your portfolio photo appears in the live preview and published design.</p>
          </fieldset>
        </div>}
        <div className="studio-panel">
          <div className="studio-options">
            <label><input type="checkbox" checked={showEmail} onChange={e => setShowEmail(e.target.checked)} /> Show my email in the preview</label>
            <label><input type="checkbox" checked={showLinks} onChange={e => setShowLinks(e.target.checked)} /> Show my profile links in the preview</label>
          </div>
        </div>
        <div className="editor-workspace">
          <div className="editor-controls">
            <AppearanceControls value={presentation} onChange={setPresentation} kind={kind} />
            {kind === "portfolio" && <ImageAnimationControls value={presentation.imageMotion}
              onChange={imageMotion => setPresentation(current => ({ ...current, imageMotion }))} portrait={portrait} photoColor={presentation.photoColor} />}
            <DraftEditor draft={draft} kind={kind} onProjectImage={selectProjectImage} onChange={value => { setDraft(value); setApproved(false); }} />
          </div>
          <LiveDraftPreview draft={draft} kind={kind} theme={theme} presentation={presentation} portrait={portrait} showEmail={showEmail} showLinks={showLinks} />
        </div>
        {kind === "portfolio" && (
          <PublishPortfolioPanel draft={draft} draftName={draft.basics.full_name} savedId={savedId} onEnsureSaved={saveCurrentDraft} />
        )}
        <div className="studio-panel">
          <div className="studio-options">
            <label><input type="checkbox" checked={approved} onChange={e => setApproved(e.target.checked)} /> I have reviewed these details for accuracy.</label>
          </div>
          <div className="studio-actions">
            <button className="studio-button">Preview {kind === "resume" ? "résumé" : "portfolio"} →</button>
            <button type="button" className="studio-button secondary" onClick={() => { setError(""); setStage("template"); }}>← Choose template</button>
          </div>
        </div>
      </form>}
    </div>
  </main>;
}
