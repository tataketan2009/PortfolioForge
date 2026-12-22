export const imageEffects = [
  ["Fade", [["fade-in", "Fade In"], ["fade-up", "Fade In Up"], ["fade-down", "Fade In Down"], ["fade-left", "Fade In Left"], ["fade-right", "Fade In Right"]]],
  ["Slide", [["slide-up", "Slide In Up"], ["slide-down", "Slide In Down"], ["slide-left", "Slide In Left"], ["slide-right", "Slide In Right"],
    ["bounce-up", "Bounce In Up"], ["bounce-down", "Bounce In Down"], ["bounce-left", "Bounce In Left"], ["bounce-right", "Bounce In Right"]]],
  ["Zoom and scale", [["zoom-in", "Zoom In"], ["zoom-out", "Zoom Out"], ["pop", "Pop In"], ["ken-burns", "Ken Burns Effect"]]],
  ["Reveal and masking", [["clip", "Clip-Path Reveal"], ["curtain", "Curtain Reveal"], ["iris", "Circle / Iris Reveal"], ["shutter", "Shutter / Blinds Reveal"]]],
  ["Flip and 3D", [["flip-x", "Flip In X"], ["flip-y", "Flip In Y"], ["rotate", "Rotate In"], ["tilt", "Tilt / Skew In"]]],
  ["Blur and focus", [["blur", "Blur In"], ["glitch", "Glitch In"]]],
  ["Particles and pixels", [["particles", "Particle Image Assembly"], ["pixels", "Pixel Scatter Reveal"], ["dispersion", "Image-to-Particles"], ["dissolve", "Morph / Dissolve In"]]],
];
export const imageTriggers = [["load", "On Load"], ["scroll", "Scroll Reveal"], ["parallax", "Parallax"], ["stagger", "Staggered Entrance"], ["click", "On Click"]];
const effectIds = new Set(imageEffects.flatMap(([, items]) => items.map(([id]) => id)));
export const particleEffects = new Set(["particles", "pixels", "dispersion"]);
export function defaultImageMotion() { return { effect: "fade-up", trigger: "scroll", duration: 800, stagger: 120, allowReducedMotion: false }; }
export function normalizeImageMotion(value = {}) {
  const defaults = defaultImageMotion();
  const number = (input, fallback, min, max) => Number.isFinite(Number(input)) ? Math.max(min, Math.min(max, Number(input))) : fallback;
  return {
    effect: effectIds.has(value.effect) ? value.effect : defaults.effect,
    trigger: imageTriggers.some(([id]) => id === value.trigger) ? value.trigger : defaults.trigger,
    duration: number(value.duration ?? defaults.duration, defaults.duration, 200, 3000),
    stagger: number(value.stagger ?? defaults.stagger, defaults.stagger, 0, 500),
    allowReducedMotion: value.allowReducedMotion === true,
  };
}
