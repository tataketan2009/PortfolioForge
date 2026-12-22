import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { templates, defaultPresentation, presentDraft, moveSection, presentationStyle, sectionKeys, designStyles, designStyleId, portfolioLayouts, portfolioLayoutId, defaultPortfolioLayout, defaultPortfolioTheme } from "../lib/presentation.mjs";

const { draft } = JSON.parse(await readFile(new URL("../data/demo-draft.json", import.meta.url), "utf8"));

test("template library has unique designs for each document type", () => {
  const ids = [...templates.resume, ...templates.portfolio].map(([id]) => id);
  assert.equal(templates.resume.length, 7);
  assert.equal(templates.portfolio.length, 8);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(defaultPortfolioTheme, "poster");
  assert.equal(templates.portfolio[0][0], defaultPortfolioTheme);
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
test("portfolio layouts are unique and default to the poster reference look", () => {
  const ids = portfolioLayouts.map(([id]) => id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(ids, ["poster-checkerboard", "editorial-001", "split-sidebar", "bento-grid", "editorial-strip", "obsidian-monolith", "atelier-gallery", "kinetic-blueprint", "imperial-sovereign", "celestial-throne", "research-dossier", "carbon-index"]);
  assert.equal(defaultPortfolioLayout, "poster-checkerboard");
  assert.equal(defaultPresentation().portfolioLayout, defaultPortfolioLayout);
  assert.equal(portfolioLayoutId("split-sidebar"), "split-sidebar");
  assert.equal(portfolioLayoutId("obsidian-monolith"), "obsidian-monolith");
  assert.equal(portfolioLayoutId("atelier-gallery"), "atelier-gallery");
  assert.equal(portfolioLayoutId("kinetic-blueprint"), "kinetic-blueprint");
  assert.equal(portfolioLayoutId("imperial-sovereign"), "imperial-sovereign");
  assert.equal(portfolioLayoutId("celestial-throne"), "celestial-throne");
  assert.equal(portfolioLayoutId("research-dossier"), "research-dossier");
  assert.equal(portfolioLayoutId("carbon-index"), "carbon-index");
  assert.equal(portfolioLayoutId("unknown-layout"), "poster-checkerboard");
  assert.equal(portfolioLayoutId(undefined), "poster-checkerboard");
});
test("default colour theme is the near-black, off-white and acid-lime poster palette", async () => {
  assert.equal(defaultPortfolioTheme, "poster");
  assert.deepEqual(templates.portfolio[0].slice(0, 2), ["poster", "Poster Acid"]);
  assert.ok(templates.portfolio.some(([id]) => id === "cobalt"), "cobalt stays available");
  const css = await readFile(new URL("../app/presentation.css", import.meta.url), "utf8");
  const block = css.match(/\.portfolio-theme\[data-theme="poster"\]\s*\{([^}]*)\}/);
  assert.ok(block, "poster palette rule exists");
  for (const token of ["--paper: #090a0a", "--ink: #f2f2ec", "--muted: #a3a59e", "--accent: #c8f53e"]) assert.ok(block[1].includes(token), token);
});
test("photo colour defaults to black and white and accepts full colour", () => {
  assert.equal(defaultPresentation().photoColor, "bw");
  assert.equal(presentDraft(draft, defaultPresentation()).photo_color, "bw");
  assert.equal(presentDraft(draft, { photoColor: "color" }).photo_color, "color");
  assert.equal(presentDraft(draft, { photoColor: "sepia" }).photo_color, "bw");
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
