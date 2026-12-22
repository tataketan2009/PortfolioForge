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
