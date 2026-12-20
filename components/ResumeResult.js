"use client";
import ResumeDocument from "./ResumeDocument";

export default function ResumeResult({ draft, theme, presentation, showEmail, showLinks, onBack }) {
  return <main className="resume-result">
    <div className="resume-result-actions">
      <button type="button" className="studio-button secondary" onClick={onBack}>← Back to editing</button>
      <button type="button" className="studio-button" onClick={() => window.print()}>Print / Save as PDF</button>
    </div>
    <ResumeDocument draft={draft} theme={theme} presentation={presentation} showEmail={showEmail} showLinks={showLinks} />
  </main>;
}
