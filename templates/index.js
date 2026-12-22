import * as editorial001 from "./editorial-001";
import * as splitSidebar from "./split-sidebar";
import * as bentoGrid from "./bento-grid";
import * as posterCheckerboard from "./poster-checkerboard";
import * as editorialStrip from "./editorial-strip";
import * as obsidianMonolith from "./obsidian-monolith";
import * as atelierGallery from "./atelier-gallery";
import * as kineticBlueprint from "./kinetic-blueprint";
import * as imperialSovereign from "./imperial-sovereign";
import * as celestialThrone from "./celestial-throne";
import * as researchDossier from "./research-dossier";
import * as carbonIndex from "./carbon-index";

export const templates = {
  "editorial-001": editorial001,
  "split-sidebar": splitSidebar,
  "bento-grid": bentoGrid,
  "poster-checkerboard": posterCheckerboard,
  "editorial-strip": editorialStrip,
  "obsidian-monolith": obsidianMonolith,
  "atelier-gallery": atelierGallery,
  "kinetic-blueprint": kineticBlueprint,
  "imperial-sovereign": imperialSovereign,
  "celestial-throne": celestialThrone,
  "research-dossier": researchDossier,
  "carbon-index": carbonIndex,
};

export const getTemplate = (id = "poster-checkerboard") => templates[id] || templates["poster-checkerboard"];
