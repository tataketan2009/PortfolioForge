import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseSavedPayload, ownedImagePath } from "../lib/supabase/draft-format.mjs";
import { defaultPresentation } from "../lib/presentation.mjs";
import { SAMPLE_PORTRAIT } from "../lib/portfolio-draft.mjs";

const demo = JSON.parse(readFileSync(new URL("../data/demo-draft.json", import.meta.url)));
const owner = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";
function payload() {
  return { version: 1, draft: structuredClone(demo.draft), kind: "portfolio", theme: "cobalt",
    presentation: defaultPresentation(), portrait: "", showEmail: false, showLinks: true };
}
test("draft round trip preserves content, style, motion and owned image references", () => {
  const value = payload();
  value.presentation.designStyle = "cyberpunk";
  value.presentation.hero = "portrait-left";
  value.presentation.imageMotion.trigger = "click";
  value.presentation.photoColor = "color";
  value.presentation.portfolioLayout = "bento-grid";
  value.portrait = owner + "/image-1.jpg";
  value.draft.projects[0].image = owner + "/image-2.webp";
  value.draft.projects[0].image_effect = "iris";
  assert.deepEqual(parseSavedPayload(value, owner), value);
});
test("rejects other users' images, arbitrary URLs and blob URLs", () => {
  for (const image of [other + "/image.jpg", "https://example.com/image.jpg", "blob:abc", owner + "/../image.jpg"]) {
    const value = payload(); value.portrait = image;
    assert.throws(() => parseSavedPayload(value, owner));
  }
  assert.equal(ownedImagePath(owner + "/image.png", owner), true);
  const sample = payload(); sample.portrait = SAMPLE_PORTRAIT;
  assert.equal(parseSavedPayload(sample, owner).portrait, SAMPLE_PORTRAIT);
});
test("rejects unknown templates and malformed data and bounds presentation", () => {
  const invalid = payload(); invalid.theme = "unknown";
  assert.throws(() => parseSavedPayload(invalid, owner));
  const value = payload(); value.presentation.imageMotion.duration = 999999;
  value.presentation.order = ["projects", "invalid", "projects"];
  value.presentation.photoColor = "sepia";
  value.presentation.portfolioLayout = "unknown-layout";
  const parsed = parseSavedPayload(value, owner);
  assert.equal(parsed.presentation.imageMotion.duration, 3000);
  assert.equal(new Set(parsed.presentation.order).size, 6);
  assert.equal(parsed.presentation.photoColor, "bw");
  assert.equal(parsed.presentation.portfolioLayout, "poster-checkerboard");
  const chosen = payload(); chosen.presentation.portfolioLayout = "split-sidebar";
  assert.equal(parseSavedPayload(chosen, owner).presentation.portfolioLayout, "split-sidebar");
  const poster = payload(); poster.theme = "poster";
  assert.equal(parseSavedPayload(poster, owner).theme, "poster");
});
