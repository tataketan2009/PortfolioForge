import { defaultImageMotion, normalizeImageMotion } from "./image-motion.mjs";

export const templates = {
  resume: [
    ["classic", "Classic", "Simple, single-column layout"],
    ["modern", "Modern", "Clean blue accents and crisp rules"],
    ["creative", "Creative", "Violet border and bold headings"],
    ["executive", "Executive", "Elegant serif type and centered header"],
    ["compact", "Compact", "Space-saving layout with compact sections"],
    ["atelier", "Atelier", "Warm color blocks and expressive type"],
    ["technical", "Technical", "Monospaced headings and precise lines"],
  ],
  portfolio: [
    ["cobalt", "Cobalt Studio", "Dark graphic design with blue waves"],
    ["paper", "Editorial Paper", "Light editorial design with warm accents"],
    ["signal", "Red Signal", "Dark typography with vivid red graphics"],
    ["aurora", "Aurora Grid", "Emerald light and a fine graphic grid"],
    ["mono", "Mono Index", "Minimal monochrome with oversized type"],
    ["sunset", "Sunset Studio", "Warm gradients and a rounded portrait"],
    ["gallery", "Gallery Frame", "Framed artwork and a spacious layout"],
  ],
};

export const sectionLabels = {
  profile: "Profile", education: "Education", experience: "Experience",
  projects: "Projects", skills: "Skills", achievements: "Achievements",
};
export const sectionKeys = Object.keys(sectionLabels);
export const designStyles = [
  ["minimalism", "Minimalism", "Quiet typography and generous space"],
  ["maximalism", "Maximalism", "Layered color and expressive type"],
  ["glassmorphism", "Glassmorphism", "Translucent panels and soft light"],
  ["neumorphism", "Neumorphism", "Soft, raised monochrome surfaces"],
  ["claymorphism", "Claymorphism", "Rounded pastel forms and soft depth"],
  ["brutalism", "Brutalism", "Strong rules and raw contrast"],
  ["neo-brutalism", "Neo-Brutalism", "Bright blocks and hard shadows"],
  ["skeuomorphism", "Skeuomorphism", "Warm textured surfaces and inset edges"],
  ["flat", "Flat Design", "Solid color and simple shapes"],
  ["material", "Material Design", "Layered surfaces and clear elevation"],
  ["bento", "Bento UI", "A grid of rounded content panels"],
  ["y2k", "Y2K Design", "Iridescent gradients and glossy edges"],
  ["retro", "Retro Design", "Vintage colors and geometric details"],
  ["cyberpunk", "Cyberpunk", "Neon accents and angular panels"],
  ["editorial", "Editorial Design", "Serif headlines and fine rules"],
];
export function designStyleId(value) {
  return designStyles.some(([id]) => id === value) ? value : "template";
}
export function defaultPresentation() {
  return { designStyle: "template", accent: "", font: "default", density: "comfortable", hero: "default", order: [...sectionKeys], hidden: [], titles: {}, imageMotion: defaultImageMotion() };
}

export function presentationStyle(presentation = {}) {
  return /^#[0-9a-f]{6}$/i.test(presentation.accent || "") ? { "--custom-accent": presentation.accent } : {};
}

// Presentation choices affect previews only. The editable draft remains intact.
export function presentDraft(draft, presentation = {}) {
  const hidden = new Set(presentation.hidden || []);
  return {
    ...draft,
    image_motion: normalizeImageMotion(presentation.imageMotion),
    basics: { ...draft.basics, summary: hidden.has("profile") ? "" : draft.basics.summary },
    section_titles: Object.fromEntries(sectionKeys.map(key => [key, String(presentation.titles?.[key] || "").trim().slice(0, 60)]).filter(([, title]) => title)),
    ...Object.fromEntries(sectionKeys.filter(key => key !== "profile" && hidden.has(key)).map(key => [key, []])),
  };
}

export function moveSection(order, index, direction) {
  const next = [...order];
  const target = index + direction;
  if (target < 0 || target >= next.length || index < 0 || index >= next.length) return next;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}
