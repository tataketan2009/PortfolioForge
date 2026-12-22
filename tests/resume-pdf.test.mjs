import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { buildResumePdfBytes, resumePdfFilename } from "../lib/resume-pdf.mjs";

const { draft } = JSON.parse(await readFile(new URL("../data/demo-draft.json", import.meta.url), "utf8"));

test("buildResumePdfBytes creates a valid PDF 1.4 document with draft content", () => {
  const bytes = buildResumePdfBytes(draft, { theme: "modern", showEmail: true, showLinks: true });
  const text = new TextDecoder("latin1").decode(bytes);
  assert.ok(text.startsWith("%PDF-1.4\n"), "starts with PDF header");
  assert.ok(text.includes("%%EOF"), "ends with EOF marker");
  assert.ok(text.includes("xref"), "includes xref table");
  assert.ok(text.includes(draft.basics.full_name), "includes candidate full name");
  assert.ok(resumePdfFilename(draft.basics.full_name).endsWith("-resume.pdf"));
});

test("glassmorphism design style renders backdrop orbs and translucent frosted cards", () => {
  const bytes = buildResumePdfBytes(draft, { theme: "technical", presentation: { designStyle: "glassmorphism" } });
  const text = new TextDecoder("latin1").decode(bytes);
  assert.ok(text.includes("/ExtGState"), "includes PDF transparency resources");
  assert.ok(text.includes("/A16 gs"), "draws translucent frosted glass card fills");
  assert.ok(text.includes("/A65 gs"), "draws ambient gradient glow orbs");
  assert.ok(text.includes(draft.basics.full_name), "keeps selectable candidate text");
});

test("all 15 visual design styles render valid styled PDFs", () => {
  const styles = [
    "minimalism", "maximalism", "glassmorphism", "neumorphism", "claymorphism",
    "brutalism", "neo-brutalism", "skeuomorphism", "flat", "material",
    "bento", "y2k", "retro", "cyberpunk", "editorial",
  ];
  for (const designStyle of styles) {
    const bytes = buildResumePdfBytes(draft, { theme: "modern", presentation: { designStyle } });
    const text = new TextDecoder("latin1").decode(bytes);
    assert.ok(text.startsWith("%PDF-1.4\n"), `${designStyle}: valid PDF header`);
    assert.ok(text.includes("%%EOF"), `${designStyle}: EOF marker`);
    assert.ok(text.includes(draft.basics.full_name), `${designStyle}: selectable candidate name`);
    assert.ok(text.includes("0 0 595.28 841.89 re f Q"), `${designStyle}: draws full-page backdrop`);
  }
});

test("styled PDFs include clickable link annotations and style-matched Type1 fonts", () => {
  const edText = new TextDecoder("latin1").decode(
    buildResumePdfBytes(draft, { theme: "classic", presentation: { designStyle: "editorial" }, showEmail: true, showLinks: true })
  );
  assert.ok(edText.includes("/Subtype /Link"), "includes clickable PDF link annotation");
  assert.ok(edText.includes("/F4 22 Tf"), "uses Times-Bold serif heading for editorial style");
  assert.ok(edText.includes("/F3 "), "uses Times-Roman serif body for editorial style");

  const cpText = new TextDecoder("latin1").decode(
    buildResumePdfBytes(draft, { theme: "technical", presentation: { designStyle: "cyberpunk" }, showEmail: true, showLinks: true })
  );
  assert.ok(cpText.includes("/F6 22 Tf"), "uses Courier-Bold mono heading for cyberpunk style");
});
