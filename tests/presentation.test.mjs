import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { templates, defaultPresentation, presentDraft, moveSection, presentationStyle, sectionKeys, designStyles, designStyleId } from "../lib/presentation.mjs";

const { draft } = JSON.parse(await readFile(new URL("../data/demo-draft.json", import.meta.url), "utf8"));

test("template library has unique designs for each document type", () => {
  const ids = [...templates.resume, ...templates.portfolio].map(([id]) => id);
  assert.equal(templates.resume.length, 7);
  assert.equal(templates.portfolio.length, 7);
  assert.equal(new Set(ids).size, ids.length);
});
test("presentation defaults are independent and section moves stay in bounds", () => {
  const first = defaultPresentation();
  first.hidden.push("projects");
  assert.deepEqual(defaultPresentation().hidden, []);
  const moved = moveSection(first.order, 1, -1);
  assert.equal(moved[0], "education");
  assert.equal(first.order[0], "profile");
  assert.deepEqual(moveSection(first.order, 0, -1), sectionKeys);
});
test("hiding sections does not alter the editable draft", () => {
  const original = structuredClone(draft);
  const shown = presentDraft(draft, { hidden: ["profile", "projects"] });
  assert.equal(shown.basics.summary, "");
  assert.deepEqual(shown.projects, []);
  assert.deepEqual(draft, original);
  assert.equal(presentDraft(draft, defaultPresentation()).projects.length, draft.projects.length);
  assert.equal(presentDraft(draft, { titles: { projects: "  My builds  " } }).section_titles.projects, "My builds");
});
test("custom colors accept only hex color values", () => {
  assert.deepEqual(presentationStyle({ accent: "#12aBcD" }), { "--custom-accent": "#12aBcD" });
  assert.deepEqual(presentationStyle({ accent: "url(https://example.com)" }), {});
});
test("all fifteen visual styles have unique CSS definitions", async () => {
  const css = await readFile(new URL("../app/design-styles.css", import.meta.url), "utf8");
  assert.equal(designStyles.length, 15);
  assert.equal(new Set(designStyles.map(([id]) => id)).size, 15);
  for (const [id] of designStyles) {
    assert.equal(designStyleId(id), id);
    assert.ok(css.includes(`[data-design-style="${id}"]`), id);
  }
  assert.equal(designStyleId("unknown"), "template");
  assert.equal(defaultPresentation().designStyle, "template");
});
