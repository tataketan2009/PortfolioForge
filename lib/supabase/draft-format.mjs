import { z } from "zod";
import { portfolioSchema } from "../resume/schema.mjs";
import { allPortfolioThemeIds, defaultPresentation, designStyleId, portfolioLayoutId, sectionKeys, templates } from "../presentation.mjs";
import { normalizeImageMotion } from "../image-motion.mjs";
import { SAMPLE_PORTRAIT } from "../portfolio-draft.mjs";

const projectSchema = portfolioSchema.shape.projects.element.extend({
  image: z.string().max(500).optional(),
  image_effect: z.string().max(40).optional(),
});
const draftSchema = portfolioSchema.extend({ projects: z.array(projectSchema).max(50) });
const payloadSchema = z.object({
  version: z.literal(1),
  draft: draftSchema,
  kind: z.enum(["resume", "portfolio"]),
  theme: z.string(),
  presentation: z.record(z.string(), z.unknown()),
  portrait: z.string().max(500),
  showEmail: z.boolean(),
  showLinks: z.boolean(),
});
export function ownedImagePath(path, userId) {
  return typeof path === "string" && typeof userId === "string" &&
    path.startsWith(userId + "/") && /^[a-zA-Z0-9/-]+\.(jpg|png|webp)$/.test(path) &&
    !path.includes("//") && path.split("/").length === 2;
}
export function parseSavedPayload(input, userId) {
  const value = payloadSchema.parse(input);
  const validImage = image => !image || image === SAMPLE_PORTRAIT || ownedImagePath(image, userId);
  if (!validImage(value.portrait) || value.draft.projects.some(p => !validImage(p.image))) {
    throw Error("This draft contains an invalid image reference.");
  }
  const validThemes = value.kind === "portfolio" ? allPortfolioThemeIds : templates[value.kind].map(([id]) => id);
  if (!validThemes.includes(value.theme)) throw Error("Unknown draft template.");
  const p = value.presentation;
  const defaults = defaultPresentation();
  const order = Array.isArray(p.order) ? [...new Set(p.order.filter(k => sectionKeys.includes(k)))] : [];
  const titles = Object.fromEntries(sectionKeys.map(k => [k, typeof p.titles?.[k] === "string" ? p.titles[k].slice(0, 60) : ""]).filter(([, v]) => v));
  return { ...value, presentation: {
    ...defaults,
    designStyle: designStyleId(p.designStyle),
    portfolioLayout: portfolioLayoutId(p.portfolioLayout),
    accent: typeof p.accent === "string" && /^#[0-9a-f]{6}$/i.test(p.accent) ? p.accent : "",
    font: ["default", "sans", "serif", "mono"].includes(p.font) ? p.font : "default",
    density: ["comfortable", "compact", "spacious"].includes(p.density) ? p.density : defaults.density,
    hero: ["default", "centered", "portrait-left"].includes(p.hero) ? p.hero : "default",
    order: [...order, ...sectionKeys.filter(k => !order.includes(k))],
    hidden: Array.isArray(p.hidden) ? p.hidden.filter(k => sectionKeys.includes(k)) : [],
    titles, imageMotion: normalizeImageMotion(p.imageMotion || {}),
    photoColor: ["bw", "color"].includes(p.photoColor) ? p.photoColor : defaults.photoColor,
  }};
}


