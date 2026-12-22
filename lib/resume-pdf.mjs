import { safeEmail, safeHttpUrl } from "./portfolio-draft.mjs";
import { presentDraft, sectionKeys, sectionLabels } from "./presentation.mjs";

const PAGE_W = 595.28; // A4 width (pt)
const PAGE_H = 841.89; // A4 height (pt)
const MARGIN_X = 40;
const MARGIN_TOP = 42;
const MARGIN_BOTTOM = 40;

const THEME_ACCENTS = {
  classic: "#111827",
  modern: "#2563eb",
  creative: "#7c3aed",
  executive: "#1f2937",
  compact: "#334155",
  atelier: "#9a3412",
  technical: "#0f766e",
};

const DESIGN_PDF_STYLES = {
  glassmorphism: {
    dark: true,
    bg: "#182456",
    orbs: [
      { cx: 110, cy: 760, r: 240, color: "#543679", alpha: "A65" },
      { cx: 510, cy: 140, r: 260, color: "#137b83", alpha: "A65" },
      { cx: 470, cy: 690, r: 190, color: "#3b5ba5", alpha: "A35" },
      { cx: 130, cy: 200, r: 170, color: "#6d3b9e", alpha: "A35" },
    ],
    cardFill: "#ffffff",
    cardAlpha: "A16",
    cardBorder: "#ffffff",
    cardBorderAlpha: "A42",
    cardBorderWidth: 0.9,
    cardShadow: "#0c1433",
    cardShadowAlpha: "A30",
    radius: 14,
    ink: "#ffffff",
    muted: "#e0dff3",
    accent: "#a9e8ff",
    rule: "#ffffff",
    ruleAlpha: "A28",
  },
  neumorphism: {
    bg: "#e1e7ef",
    cardFill: "#e8edf4",
    cardBorder: "#ffffff",
    cardBorderWidth: 1,
    cardShadow: "#b8c2d0",
    cardShadowAlpha: "A45",
    radius: 14,
    ink: "#263447",
    muted: "#4c5c70",
    accent: "#405f8d",
    rule: "#bec9d7",
  },
  claymorphism: {
    bg: "#e6d8ff",
    orbs: [{ cx: 500, cy: 140, r: 260, color: "#d0f1e9", alpha: "A65" }],
    cardFill: "#efe4ff",
    cardBorder: "#c8afea",
    cardBorderWidth: 1,
    cardShadow: "#7752a8",
    cardShadowAlpha: "A22",
    radius: 18,
    ink: "#392b56",
    muted: "#5f4c76",
    accent: "#6940a1",
    rule: "#bb9fe1",
  },
  brutalism: {
    bg: "#ffffff",
    cardFill: "#ffffff",
    cardBorder: "#101010",
    cardBorderWidth: 2,
    cardShadow: "#101010",
    cardShadowAlpha: "A90",
    shadowOffset: 4,
    radius: 0,
    ink: "#101010",
    muted: "#333333",
    accent: "#101010",
    rule: "#101010",
  },
  "neo-brutalism": {
    bg: "#fff6cc",
    cardFill: "#ffffff",
    cardBorder: "#111111",
    cardBorderWidth: 2,
    cardShadow: "#111111",
    cardShadowAlpha: "A90",
    shadowOffset: 4,
    radius: 6,
    ink: "#111111",
    muted: "#333333",
    accent: "#d946ef",
    rule: "#111111",
  },
  cyberpunk: {
    dark: true,
    bg: "#090a14",
    orbs: [
      { cx: 90, cy: 760, r: 220, color: "#3b0764", alpha: "A55" },
      { cx: 520, cy: 140, r: 220, color: "#0e7490", alpha: "A50" },
    ],
    cardFill: "#111428",
    cardAlpha: "A82",
    cardBorder: "#22d3ee",
    cardBorderAlpha: "A65",
    cardBorderWidth: 1,
    radius: 4,
    ink: "#f1f5f9",
    muted: "#94a3b8",
    accent: "#53f4e2",
    rule: "#22d3ee",
    ruleAlpha: "A45",
    headingFont: "F6",
  },
  minimalism: {
    bg: "#faf9f6",
    cardFill: "#faf9f6",
    bottomRuleOnly: true,
    radius: 0,
    ink: "#191919",
    muted: "#55534f",
    accent: "#55534f",
    rule: "#d4d1ca",
  },
  maximalism: {
    bg: "#f4a6d8",
    orbs: [
      { cx: 500, cy: 740, r: 240, color: "#ffd682", alpha: "A65" },
      { cx: 120, cy: 140, r: 250, color: "#b8a3ff", alpha: "A65" },
    ],
    cardFill: "#fff0cc",
    cardBorder: "#ad4279",
    cardBorderWidth: 1.8,
    cardShadow: "#e778a5",
    cardShadowAlpha: "A90",
    shadowOffset: 4,
    radius: 12,
    ink: "#382142",
    muted: "#633653",
    accent: "#a62068",
    rule: "#ad4279",
  },
  skeuomorphism: {
    bg: "#e9d3ae",
    orbs: [{ cx: 490, cy: 160, r: 280, color: "#c69b6d", alpha: "A55" }],
    cardFill: "#fff4dc",
    cardBorder: "#a47b51",
    cardBorderWidth: 1,
    cardShadow: "#72522b",
    cardShadowAlpha: "A35",
    shadowOffset: 3,
    radius: 7,
    ink: "#423020",
    muted: "#624b35",
    accent: "#86542d",
    rule: "#a47b51",
  },
  flat: {
    bg: "#e4f5f2",
    cardFill: "#ffffff",
    radius: 0,
    ink: "#123d3b",
    muted: "#345e5b",
    accent: "#087c73",
    rule: "#8bc8bf",
  },
  material: {
    bg: "#eef0fa",
    cardFill: "#ffffff",
    cardBorder: "#dce0ef",
    cardBorderWidth: 0.8,
    cardShadow: "#283565",
    cardShadowAlpha: "A16",
    shadowOffset: 2,
    radius: 10,
    ink: "#20233a",
    muted: "#50566f",
    accent: "#4655b5",
    rule: "#c3c9e4",
  },
  bento: {
    bg: "#e9ece7",
    cardFill: "#ffffff",
    cardBorder: "#d0d8ce",
    cardBorderWidth: 0.9,
    cardShadow: "#263c27",
    cardShadowAlpha: "A16",
    shadowOffset: 2,
    radius: 16,
    ink: "#252d27",
    muted: "#515c53",
    accent: "#397455",
    rule: "#d0d8ce",
  },
  y2k: {
    bg: "#c1e9f5",
    orbs: [
      { cx: 130, cy: 740, r: 230, color: "#f7c6ec", alpha: "A65" },
      { cx: 490, cy: 150, r: 240, color: "#cfccff", alpha: "A65" },
    ],
    cardFill: "#ffffff",
    cardAlpha: "A90",
    cardBorder: "#b29ee3",
    cardBorderWidth: 1.6,
    cardShadow: "#7358a8",
    cardShadowAlpha: "A28",
    shadowOffset: 3,
    radius: 20,
    ink: "#312452",
    muted: "#584775",
    accent: "#7040b8",
    rule: "#aa91d9",
  },
  retro: {
    bg: "#eddbb7",
    cardFill: "#fff0cf",
    cardBorder: "#ad7146",
    cardBorderWidth: 1.8,
    cardShadow: "#d58a4d",
    cardShadowAlpha: "A90",
    shadowOffset: 4,
    radius: 2,
    ink: "#412c21",
    muted: "#68472f",
    accent: "#a54328",
    rule: "#ad7146",
  },
  editorial: {
    bg: "#f3efe5",
    cardFill: "#f9f5ec",
    cardBorder: "#bfb6a6",
    cardBorderWidth: 0.9,
    radius: 0,
    ink: "#22201b",
    muted: "#575146",
    accent: "#943e2b",
    rule: "#bfb6a6",
    headingFont: "F4",
    bodyFont: "F3",
  },
};

function sanitizePdfText(raw = "") {
  return String(raw)
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, "-")
    .replace(/\u00B7/g, "|")
    .replace(/\u2192/g, "->")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapePdfString(text) {
  return sanitizePdfText(text)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function hexToRgb(hex) {
  const clean = /^#[0-9a-f]{6}$/i.test(hex || "") ? hex : "#111827";
  const r = parseInt(clean.slice(1, 3), 16) / 255;
  const g = parseInt(clean.slice(3, 5), 16) / 255;
  const b = parseInt(clean.slice(5, 7), 16) / 255;
  return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)}`;
}

function wrapText(text, maxChars) {
  const clean = sanitizePdfText(text);
  if (!clean) return [];
  const words = clean.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function roundedRectPath(x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  if (rad <= 0) return `${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re`;
  const k = rad * 0.5522847498;
  return [
    `${(x + rad).toFixed(2)} ${y.toFixed(2)} m`,
    `${(x + w - rad).toFixed(2)} ${y.toFixed(2)} l`,
    `${(x + w - rad + k).toFixed(2)} ${y.toFixed(2)} ${(x + w).toFixed(2)} ${(y + rad - k).toFixed(2)} ${(x + w).toFixed(2)} ${(y + rad).toFixed(2)} c`,
    `${(x + w).toFixed(2)} ${(y + h - rad).toFixed(2)} l`,
    `${(x + w).toFixed(2)} ${(y + h - rad + k).toFixed(2)} ${(x + w - rad + k).toFixed(2)} ${(y + h).toFixed(2)} ${(x + w - rad).toFixed(2)} ${(y + h).toFixed(2)} c`,
    `${(x + rad).toFixed(2)} ${(y + h).toFixed(2)} l`,
    `${(x + rad - k).toFixed(2)} ${(y + h).toFixed(2)} ${x.toFixed(2)} ${(y + h - rad + k).toFixed(2)} ${x.toFixed(2)} ${(y + h - rad).toFixed(2)} c`,
    `${x.toFixed(2)} ${(y + rad).toFixed(2)} l`,
    `${x.toFixed(2)} ${(y + rad - k).toFixed(2)} ${(x + rad - k).toFixed(2)} ${y.toFixed(2)} ${(x + rad).toFixed(2)} ${y.toFixed(2)} c`,
    "h",
  ].join(" ");
}

function circlePath(cx, cy, r) {
  const k = r * 0.5522847498;
  return [
    `${(cx + r).toFixed(2)} ${cy.toFixed(2)} m`,
    `${(cx + r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx + k).toFixed(2)} ${(cy + r).toFixed(2)} ${cx.toFixed(2)} ${(cy + r).toFixed(2)} c`,
    `${(cx - k).toFixed(2)} ${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx - r).toFixed(2)} ${cy.toFixed(2)} c`,
    `${(cx - r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx - k).toFixed(2)} ${(cy - r).toFixed(2)} ${cx.toFixed(2)} ${(cy - r).toFixed(2)} c`,
    `${(cx + k).toFixed(2)} ${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx + r).toFixed(2)} ${cy.toFixed(2)} c`,
    "h",
  ].join(" ");
}

/**
 * Generates an ATS-friendly vector PDF (A4, multi-page) from a PortfolioForge résumé draft.
 * Supports visual design styles including Glassmorphism (gradient orbs + translucent rounded frosted cards).
 */
export function buildResumePdfBytes(draft, { theme = "classic", presentation = {}, showEmail = true, showLinks = true } = {}) {
  const data = presentDraft(draft, presentation);
  const basics = data.basics || {};
  const styleKey = presentation.designStyle || "template";
  const ds = DESIGN_PDF_STYLES[styleKey] || null;
  const customAccent = /^#[0-9a-f]{6}$/i.test(presentation.accent || "") ? presentation.accent : "";

  const accentHex = customAccent || ds?.accent || THEME_ACCENTS[theme] || "#111827";
  const accentRgb = hexToRgb(accentHex);
  const inkRgb = hexToRgb(ds?.ink || "#111827");
  const mutedRgb = hexToRgb(ds?.muted || "#5a6069");
  const ruleRgb = hexToRgb(ds?.rule || "#d1d5db");

  const links = showLinks ? [basics.linkedin, basics.github, basics.website].map(safeHttpUrl).filter(Boolean) : [];
  const contacts = [basics.location, showEmail && safeEmail(basics.email), ...links].filter(Boolean);

  const cardPadX = ds ? 18 : 0;
  const cardPadY = ds ? 14 : 0;
  const cardGap = ds ? 12 : 8;
  const contentX = MARGIN_X + cardPadX;
  const contentRight = PAGE_W - MARGIN_X - cardPadX;

  function drawBackdrop() {
    if (!ds) return [];
    const bgOps = [];
    bgOps.push(`q ${hexToRgb(ds.bg)} rg 0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(2)} re f Q`);
    if (ds.orbs) {
      for (const orb of ds.orbs) {
        bgOps.push(`q /${orb.alpha} gs ${hexToRgb(orb.color)} rg ${circlePath(orb.cx, orb.cy, orb.r)} f Q`);
      }
    }
    return bgOps;
  }

  function buildCardOps(cardYBottom, cardHeight) {
    if (!ds) return [];
    const cardW = PAGE_W - MARGIN_X * 2;
    const ops = [];
    const shadowOff = ds.shadowOffset ?? 3;
    if (ds.cardShadow) {
      ops.push(
        `q /${ds.cardShadowAlpha || "A25"} gs ${hexToRgb(ds.cardShadow)} rg ` +
        `${roundedRectPath(MARGIN_X + shadowOff, cardYBottom - shadowOff, cardW, cardHeight, ds.radius)} f Q`
      );
    }
    const fillGs = ds.cardAlpha ? `/${ds.cardAlpha} gs ` : "";
    ops.push(
      `q ${fillGs}${hexToRgb(ds.cardFill)} rg ` +
      `${roundedRectPath(MARGIN_X, cardYBottom, cardW, cardHeight, ds.radius)} f Q`
    );
    if (ds.bottomRuleOnly) {
      ops.push(
        `q 0.9 w ${hexToRgb(ds.rule)} RG ${MARGIN_X.toFixed(2)} ${cardYBottom.toFixed(2)} m ` +
        `${(MARGIN_X + cardW).toFixed(2)} ${cardYBottom.toFixed(2)} l S Q`
      );
    } else if (ds.cardBorder) {
      const borderGs = ds.cardBorderAlpha ? `/${ds.cardBorderAlpha} gs ` : "";
      ops.push(
        `q ${borderGs}${ds.cardBorderWidth || 0.9} w ${hexToRgb(ds.cardBorder)} RG ` +
        `${roundedRectPath(MARGIN_X, cardYBottom, cardW, cardHeight, ds.radius)} S Q`
      );
    }
    return ops;
  }

  // Helper to measure & draw blocks inside a card.
  function measureLines(text, size, font = "F1", indent = 0) {
    const approxCharWidth = size * (font === "F2" ? 0.54 : 0.49);
    const maxChars = Math.max(22, Math.floor((contentRight - (contentX + indent)) / approxCharWidth));
    return wrapText(text, maxChars);
  }

  const cards = [];

  // Header card
  {
    const items = [];
    items.push({ text: basics.full_name || "Your Name", font: "F2", size: 22, color: inkRgb, lh: 26 });
    if (basics.headline) {
      for (const l of measureLines(basics.headline, 11.5, "F1")) {
        items.push({ text: l, font: "F1", size: 11.5, color: accentRgb, lh: 15 });
      }
    }
    if (contacts.length > 0) {
      for (const l of measureLines(contacts.join(" | "), 8.8, "F1")) {
        items.push({ text: l, font: "F1", size: 8.8, color: mutedRgb, lh: 12 });
      }
    }
    cards.push({ isHeader: true, items });
  }

  function addSectionCard(title, rows) {
    if (!rows.length) return;
    const items = [
      { text: sanitizePdfText(title).toUpperCase(), font: "F2", size: 9.2, color: accentRgb, lh: 13, ruleAfter: true },
      ...rows,
    ];
    cards.push({ items });
  }

  const builders = {
    profile() {
      if (!basics.summary?.trim()) return;
      const rows = measureLines(basics.summary, 9.7).map(l => ({ text: l, font: "F1", size: 9.7, color: inkRgb, lh: 13.8 }));
      addSectionCard(data.section_titles?.profile || sectionLabels.profile, rows);
    },
    education() {
      const list = (data.education || []).filter(item => item.institution?.trim());
      if (!list.length) return;
      const rows = [];
      list.forEach((item, idx) => {
        for (const l of measureLines(item.institution, 10.4, "F2")) rows.push({ text: l, font: "F2", size: 10.4, color: inkRgb, lh: 14 });
        const meta = [item.degree, item.field, item.grade].filter(Boolean).join(" | ");
        if (meta) for (const l of measureLines(meta, 9.4)) rows.push({ text: l, font: "F1", size: 9.4, color: inkRgb, lh: 13 });
        const dates = [item.start_year, item.end_year].filter(Boolean).join(" - ");
        if (dates) rows.push({ text: dates, font: "F1", size: 8.6, color: mutedRgb, lh: 12, gapAfter: idx < list.length - 1 ? 6 : 0 });
      });
      addSectionCard(data.section_titles?.education || sectionLabels.education, rows);
    },
    experience() {
      const list = (data.experience || []).filter(item => item.company?.trim() || item.role?.trim());
      if (!list.length) return;
      const rows = [];
      list.forEach((item, idx) => {
        const title = [item.role, item.company].filter(Boolean).join(" - ");
        for (const l of measureLines(title, 10.4, "F2")) rows.push({ text: l, font: "F2", size: 10.4, color: inkRgb, lh: 14 });
        const dates = [item.start_date, item.end_date].filter(Boolean).join(" - ");
        if (dates) rows.push({ text: dates, font: "F1", size: 8.6, color: mutedRgb, lh: 12 });
        for (const h of (item.highlights || []).filter(Boolean)) {
          for (const l of measureLines(`- ${h}`, 9.4, "F1", 8)) rows.push({ text: l, font: "F1", size: 9.4, color: inkRgb, lh: 13.2, indent: 8 });
        }
        if (idx < list.length - 1 && rows.length) rows[rows.length - 1].gapAfter = 6;
      });
      addSectionCard(data.section_titles?.experience || sectionLabels.experience, rows);
    },
    projects() {
      const list = (data.projects || []).filter(item => item.title?.trim());
      if (!list.length) return;
      const rows = [];
      list.forEach((item, idx) => {
        const head = [item.title, item.role].filter(Boolean).join(" | ");
        for (const l of measureLines(head, 10.4, "F2")) rows.push({ text: l, font: "F2", size: 10.4, color: inkRgb, lh: 14 });
        if (item.description) for (const l of measureLines(item.description, 9.4)) rows.push({ text: l, font: "F1", size: 9.4, color: inkRgb, lh: 13.2 });
        if (item.tech_stack?.some(Boolean)) {
          for (const l of measureLines(`Stack: ${item.tech_stack.filter(Boolean).join(", ")}`, 8.7)) {
            rows.push({ text: l, font: "F1", size: 8.7, color: mutedRgb, lh: 12 });
          }
        }
        for (const h of (item.highlights || []).filter(Boolean)) {
          for (const l of measureLines(`- ${h}`, 9.4, "F1", 8)) rows.push({ text: l, font: "F1", size: 9.4, color: inkRgb, lh: 13.2, indent: 8 });
        }
        for (const url of [item.links?.github, item.links?.live].map(safeHttpUrl).filter(Boolean)) {
          for (const l of measureLines(url, 8.4)) rows.push({ text: l, font: "F1", size: 8.4, color: accentRgb, lh: 11.5, url });
        }
        if (idx < list.length - 1 && rows.length) rows[rows.length - 1].gapAfter = 6;
      });
      addSectionCard(data.section_titles?.projects || sectionLabels.projects, rows);
    },
    skills() {
      const list = (data.skills || []).filter(item => item.category?.trim());
      if (!list.length) return;
      const rows = [];
      for (const item of list) {
        for (const l of measureLines(`${item.category}: ${(item.items || []).filter(Boolean).join(", ")}`, 9.4)) {
          rows.push({ text: l, font: "F1", size: 9.4, color: inkRgb, lh: 13.4 });
        }
      }
      addSectionCard(data.section_titles?.skills || sectionLabels.skills, rows);
    },
    achievements() {
      const list = (data.achievements || []).filter(item => item?.text?.trim());
      if (!list.length) return;
      const rows = [];
      for (const item of list) {
        for (const l of measureLines(`- ${item.text}`, 9.4, "F1", 8)) {
          rows.push({ text: l, font: "F1", size: 9.4, color: inkRgb, lh: 13.2, indent: 8 });
        }
      }
      addSectionCard(data.section_titles?.achievements || sectionLabels.achievements, rows);
    },
  };

  for (const key of (presentation.order || sectionKeys)) builders[key]?.();

  // Lay out cards across A4 pages with clickable link annotations.
  const pages = [];
  let pageOps = drawBackdrop();
  let pageAnnots = [];
  let y = PAGE_H - MARGIN_TOP;

  const headingFont = ds?.headingFont || "F2";
  const bodyFont = ds?.bodyFont || "F1";
  const mapFont = (f) => (f === "F2" ? headingFont : bodyFont);

  function flushPage() {
    pages.push({ content: pageOps.join("\n"), annots: pageAnnots });
    pageOps = drawBackdrop();
    pageAnnots = [];
    y = PAGE_H - MARGIN_TOP;
  }

  for (const card of cards) {
    const innerH = card.items.reduce((sum, it) => sum + it.lh + (it.ruleAfter ? 8 : 0) + (it.gapAfter || 0), 0);
    const cardH = innerH + cardPadY * 2;
    if (y - cardH < MARGIN_BOTTOM && pageOps.length > (ds ? 1 + (ds.orbs?.length || 0) : 0)) {
      flushPage();
    }
    const cardBottom = y - cardH;
    pageOps.push(...buildCardOps(cardBottom, cardH));

    let ty = y - cardPadY;
    for (const it of card.items) {
      ty -= it.lh;
      const tx = contentX + (it.indent || 0);
      const pdfFont = mapFont(it.font);
      pageOps.push(`BT /${pdfFont} ${it.size} Tf ${it.color} rg ${tx.toFixed(2)} ${ty.toFixed(2)} Td (${escapePdfString(it.text)}) Tj ET`);
      if (it.url) {
        const w = Math.min(contentRight - tx, Math.max(40, it.text.length * it.size * 0.52));
        pageAnnots.push({
          rect: [tx, ty - 2, tx + w, ty + it.size],
          url: it.url,
        });
      }
      if (it.ruleAfter) {
        const ry = ty - 4;
        const rGs = ds?.ruleAlpha ? `/${ds.ruleAlpha} gs ` : "";
        pageOps.push(`q ${rGs}0.8 w ${ruleRgb} RG ${contentX.toFixed(2)} ${ry.toFixed(2)} m ${contentRight.toFixed(2)} ${ry.toFixed(2)} l S Q`);
        ty -= 8;
      }
      if (it.gapAfter) ty -= it.gapAfter;
    }

    if (card.isHeader && showEmail && safeEmail(basics.email)) {
      pageAnnots.push({
        rect: [contentX, cardBottom + 4, contentRight, cardBottom + 20],
        url: `mailto:${safeEmail(basics.email)}`,
      });
    }

    y = cardBottom - cardGap;
  }

  flushPage();

  // Assemble PDF 1.4 binary with Type1 font families, ExtGState alpha dictionaries, and clickable Link annotations.
  const objects = [];
  const addObj = (body) => { objects.push(body); return objects.length; };

  const fontRegularId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const fontBoldId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  const fontSerifId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman >>");
  const fontSerifBoldId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold >>");
  const fontMonoId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>");
  const fontMonoBoldId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>");

  const gsEntries = [
    ["A16", 0.16],
    ["A22", 0.22],
    ["A25", 0.25],
    ["A28", 0.28],
    ["A30", 0.30],
    ["A35", 0.35],
    ["A42", 0.42],
    ["A45", 0.45],
    ["A50", 0.50],
    ["A55", 0.55],
    ["A65", 0.65],
    ["A82", 0.82],
    ["A90", 0.90],
  ];
  const gsRefs = gsEntries.map(([name, val]) => {
    const id = addObj(`<< /Type /ExtGState /ca ${val} /CA ${val} >>`);
    return `/${name} ${id} 0 R`;
  });

  const pagesId = addObj("");
  const pageIds = [];
  for (const page of pages) {
    const contentId = addObj(`<< /Length ${page.content.length} >>\nstream\n${page.content}\nendstream`);
    const annotIds = page.annots.map((a) => {
      const [x1, y1, x2, y2] = a.rect.map((n) => n.toFixed(2));
      const safeUri = a.url.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
      return addObj(
        `<< /Type /Annot /Subtype /Link /Rect [${x1} ${y1} ${x2} ${y2}] /Border [0 0 0] ` +
        `/A << /Type /Action /S /URI /URI (${safeUri}) >> >>`
      );
    });
    const annotsEntry = annotIds.length ? ` /Annots [${annotIds.map((id) => `${id} 0 R`).join(" ")}]` : "";
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(2)}] ` +
      `/Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R /F3 ${fontSerifId} 0 R /F4 ${fontSerifBoldId} 0 R /F5 ${fontMonoId} 0 R /F6 ${fontMonoBoldId} 0 R >> /ExtGState << ${gsRefs.join(" ")} >> >> ` +
      `/Contents ${contentId} 0 R${annotsEntry} >>`
    );
    pageIds.push(pageId);
  }

  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xff;
  return bytes;
}

export function resumePdfFilename(fullName = "") {
  const slug = sanitizePdfText(fullName).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${slug || "portfolioforge"}-resume.pdf`;
}

export function downloadResumePdf(draft, options = {}) {
  const bytes = buildResumePdfBytes(draft, options);
  const blob = new Blob([bytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = resumePdfFilename(draft?.basics?.full_name);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
