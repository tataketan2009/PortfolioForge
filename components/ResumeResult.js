"use client";
import { useState } from "react";
import ResumeDocument from "./ResumeDocument";
import { downloadResumePdf } from "../lib/resume-pdf.mjs";

export default function ResumeResult({ draft, theme, presentation, showEmail, showLinks, onBack }) {
  const [downloading, setDownloading] = useState(false);

  function handleDownload() {
    setDownloading(true);
    try {
      downloadResumePdf(draft, { theme, presentation, showEmail, showLinks });
    } finally {
      window.setTimeout(() => setDownloading(false), 300);
    }
  }

  return <main className="resume-result">
    <div className="resume-result-actions">
      <button type="button" className="studio-button secondary" onClick={onBack}>← Back to editing</button>
      <button type="button" className="studio-button secondary" onClick={() => window.print()}>Print</button>
      <button type="button" className="studio-button" disabled={downloading} onClick={handleDownload}>
        {downloading ? "Preparing PDF…" : "Download PDF ↓"}
      </button>
    </div>
    <ResumeDocument draft={draft} theme={theme} presentation={presentation} showEmail={showEmail} showLinks={showLinks} />
  </main>;
}
