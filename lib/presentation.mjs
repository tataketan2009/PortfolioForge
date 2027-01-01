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
    ["poster", "Poster Acid", "Near-black, off-white and acid-lime poster contrast"],
    ["cobalt", "Cobalt Studio", "Dark graphic design with blue waves"],
    ["paper", "Editorial Paper", "Light editorial design with warm accents"],
    ["signal", "Red Signal", "Dark typography with vivid red graphics"],
    ["aurora", "Aurora Grid", "Emerald light and a fine graphic grid"],
    ["mono", "Mono Index", "Minimal monochrome with oversized type"],
    ["sunset", "Sunset Studio", "Warm gradients and a rounded portrait"],
    ["gallery", "Gallery Frame", "Framed artwork and a spacious layout"],
  ],
};

// Out of the box (nothing chosen by the user) the portfolio uses the Poster Checkerboard
// layout with the black / off-white / acid-lime contrast from the reference design.
export const defaultPortfolioLayout = "poster-checkerboard";
export const defaultPortfolioTheme = templates.portfolio[0][0];

export const portfolioLayouts = [
  ["poster-checkerboard", "Swiss Brutal Poster", "Archival paper, Swiss red, hard offset shadows & kinetic Bauhaus grid"],
  ["editorial-001", "Editorial / 001", "Oversized type, framed portrait and a two-column project grid"],
  ["split-sidebar", "Split Sidebar", "Sticky profile rail beside a scrollable work feed"],
  ["bento-grid", "Bento OS", "Spatial command center with 3D node globe, live CLI & activity heatmap"],
  ["editorial-strip", "Editorial Minimalist", "High-contrast off-white, cobalt accent, pixel-swarm canvas & stacked rows"],
  ["obsidian-monolith", "Obsidian Monolith", "Luxury dark serif monolith with marquee & frosted cards"],
  ["atelier-gallery", "Atelier Gallery", "Swiss architectural stone canvas with hairline grid & dock"],
  ["kinetic-blueprint", "Kinetic Blueprint", "Precision micro-grid, CMD+K palette & 3D tilt slabs"],
  ["imperial-sovereign", "Imperial Sovereign", "Royal velvet & 24K gold with embers, seal & click shockwaves"],
  ["celestial-throne", "Celestial Throne", "Cosmic sapphire orbits, aurora, bursts & 3D spotlight cards"],
  ["research-dossier", "Research Dossier", "Swiss hairline monograph, count-up metrics & expandable dossier"],
  ["carbon-index", "Carbon Index", "Matte carbon bento, CMD+K palette & spotlight borders"],
];

// Layout-exclusive colour themes (first entry is each layout's default theme).
export const layoutThemes = {
  "obsidian-monolith": [
    ["monolith-gold", "Obsidian Gold", "Matte obsidian, titanium & champagne gold", "#070709", "#d4af37"],
    ["monolith-platinum", "Smoked Platinum", "Carbon charcoal & brushed silver", "#0b0c10", "#b8c0cc"],
    ["monolith-bronze", "Noir Bronze", "Dark umber, ivory & burnished bronze", "#090706", "#c98a5b"],
  ],
  "atelier-gallery": [
    ["atelier-stone", "Alabaster Stone", "Warm stone, espresso ink & travertine", "#f3f1ec", "#8b6f4e"],
    ["atelier-sage", "Limestone Sage", "Cool limestone, charcoal & muted sage", "#f1f3ee", "#5e7360"],
    ["atelier-ivory", "Ivory Ink", "Gallery white, carbon ink & oxblood", "#faf9f6", "#8f3b2e"],
  ],
  "kinetic-blueprint": [
    ["blueprint-sapphire", "Carbon Sapphire", "Deep navy micro-grid & electric sapphire", "#060a12", "#3b82f6"],
    ["blueprint-emerald", "Radar Emerald", "Dark slate & signal emerald", "#040b09", "#10b981"],
    ["blueprint-amber", "Avionics Amber", "Cockpit dark & phosphor amber", "#0a0806", "#f59e0b"],
  ],
  "imperial-sovereign": [
    ["imperial-gold", "Imperial Gold", "Royal velvet obsidian, pearl & 24K gold", "#0a070b", "#e0b84c"],
    ["imperial-crimson", "Crimson Crown", "Midnight burgundy, ivory & rose gold", "#110508", "#e6b37e"],
    ["imperial-emerald", "Emerald Dynasty", "Forest noir, parchment & imperial gold", "#040d09", "#d4af37"],
  ],
  "celestial-throne": [
    ["celestial-astral", "Astral Sapphire", "Midnight cosmos, starlight & violet-gold", "#040614", "#818cf8"],
    ["celestial-amethyst", "Amethyst Eclipse", "Royal plum, frost lavender & radiant gold", "#0b0416", "#c084fc"],
    ["celestial-solar", "Solar Sovereign", "Abyssal indigo, alabaster & molten gold", "#06060f", "#f59e0b"],
  ],
  "research-dossier": [
    ["dossier-alabaster", "Alabaster Ink", "Warm alabaster paper & charcoal hairline grid", "#f6f5f2", "#111318"],
    ["dossier-graphite", "Archive Graphite", "Matte graphite slate & bone monochrome", "#121417", "#e7e5e4"],
    ["dossier-parchment", "Parchment Vermilion", "Archival parchment & signal vermilion", "#f4f1ea", "#b93822"],
  ],
  "carbon-index": [
    ["carbon-signal", "Carbon Signal", "Matte carbon-black & electric cobalt", "#09090b", "#3b82f6"],
    ["carbon-ledger", "Midnight Ledger", "Deep navy slate & crisp platinum", "#070b14", "#cbd5e1"],
    ["carbon-titanium", "Titanium Paper", "Clean titanium white, jet & emerald", "#f4f4f5", "#059669"],
  ],
};

export const allPortfolioThemeIds = [
  ...templates.portfolio.map(([id]) => id),
  ...Object.values(layoutThemes).flat().map(([id]) => id),
];

export function themesForLayout(layoutId) {
  return layoutThemes[layoutId] || [];
}

export function defaultThemeForLayout(layoutId) {
  return layoutThemes[layoutId]?.[0]?.[0] || defaultPortfolioTheme;
}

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
export function portfolioLayoutId(value) {
  return portfolioLayouts.some(([id]) => id === value) ? value : defaultPortfolioLayout;
}
export function defaultPresentation() {
  return { designStyle: "template", accent: "", font: "default", density: "comfortable", hero: "default", portfolioLayout: defaultPortfolioLayout, order: [...sectionKeys], hidden: [], titles: {}, imageMotion: defaultImageMotion(), photoColor: "bw" };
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
    photo_color: presentation.photoColor === "color" ? "color" : "bw",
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
