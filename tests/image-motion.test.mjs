import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { imageEffects, imageTriggers, defaultImageMotion, normalizeImageMotion, particleEffects } from "../lib/image-motion.mjs";
import { defaultPresentation, presentDraft } from "../lib/presentation.mjs";

test("image library includes all requested effects and triggers", async () => {
  const ids = imageEffects.flatMap(([, effects]) => effects.map(([id]) => id));
  assert.equal(ids.length, 31);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(imageTriggers.map(([id]) => id), ["load", "scroll", "parallax", "stagger", "click"]);
  for (const id of ids) assert.equal(normalizeImageMotion({ effect: id }).effect, id);
  const css = await readFile(new URL("../app/image-motion.css", import.meta.url), "utf8");
  for (const id of ["clip", "curtain", "iris", "shutter", "flip-x", "flip-y", "rotate", "tilt", "blur", "glitch", "dissolve", "zoom-in", "zoom-out", "pop", "ken-burns"]) {
    assert.ok(css.includes(`data-effect="${id}"`), id);
  }
  assert.deepEqual([...particleEffects], ["particles", "pixels", "dispersion"]);
});

test("click is a supported image trigger", () => {
  assert.equal(normalizeImageMotion({ effect: "iris", trigger: "click" }).trigger, "click");
});
test("invalid motion settings fall back and timing is bounded", () => {
  assert.deepEqual(normalizeImageMotion({ effect: "bad", trigger: "bad" }), defaultImageMotion());
  assert.equal(normalizeImageMotion({ duration: 99999 }).duration, 3000);
  assert.equal(normalizeImageMotion({ stagger: -10 }).stagger, 0);
  assert.equal(normalizeImageMotion({ duration: "invalid" }).duration, 800);
});
test("portfolio preview receives the selected motion settings", () => {
  const draft = { basics: { summary: "" }, education: [], experience: [], projects: [], skills: [], achievements: [] };
  const settings = defaultPresentation();
  settings.imageMotion.effect = "particles";
  settings.imageMotion.trigger = "stagger";
  assert.equal(presentDraft(draft, settings).image_motion.effect, "particles");
  assert.equal(defaultPresentation().imageMotion.effect, "fade-up");
});

test("reduced-motion override requires an explicit opt-in", () => {
  assert.equal(normalizeImageMotion().allowReducedMotion, false);
  assert.equal(normalizeImageMotion({ allowReducedMotion: "true" }).allowReducedMotion, false);
  assert.equal(normalizeImageMotion({ allowReducedMotion: true }).allowReducedMotion, true);
  const settings = defaultPresentation();
  settings.imageMotion.allowReducedMotion = true;
  assert.equal(presentDraft({ basics: { summary: "" } }, settings).image_motion.allowReducedMotion, true);
});
