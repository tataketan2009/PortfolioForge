import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { processUpload, createRateLimit, aiConfigured, readUpload } from "../lib/resume/upload.mjs";
import { checkDocxArchive } from "../lib/resume/docx-guard.mjs";
import { preparePreview, safeEmail, safeHttpUrl } from "../lib/portfolio-draft.mjs";
import { extractBasicDraft } from "../lib/resume/basic-extractor.mjs";
const demo = JSON.parse(await readFile(new URL("../data/demo-draft.json", import.meta.url), "utf8"));
import { validatePortfolio } from "../lib/resume/schema.mjs";

const pdf = await readFile(new URL("./fixtures/fictional-resume.pdf", import.meta.url));
const docx = await readFile(new URL("./fixtures/fictional-resume.docx", import.meta.url));
function request({ mode = "manual", consent, origin = "http://localhost:3000", bytes = pdf, name = "resume.pdf" } = {}) {
  const form = new FormData();
  form.set("file", new Blob([bytes]), name);
  form.set("mode", mode);
  if (consent) form.set("consent", consent);
  return new Request("http://localhost:3000/api/resume", { method: "POST", body: form, headers: { origin, host: "localhost:3000" } });
}
test("local upload fills common fields without calling AI", async () => {
  const result = await processUpload(request(), { aiEnabled: true, provider: { extract: () => { throw Error("Unexpected AI call"); } } });
  assert.match(result.text, /Mira Rao/);
  assert.equal(result.data.basics.full_name, "Mira Rao");
  assert.equal(result.data.basics.email, "mira@example.com");
  validatePortfolio(result.data);
  assert.equal(result.mode, "manual");
});

test("local extraction groups common sections and preserves source text", () => {
  const result = extractBasicDraft("Mira Rao\nmira@example.com\nSummary: Student developer\nEducation\nB.Tech in Computer Science\nHorizon Institute of Technology\n2024 – 2028\nSkills: React, Python\nProjects\nCampus Pulse\n• Built a dashboard.\nExperience\nAcme | Intern\n• Built reports.\nAchievements\nHackathon finalist");
  validatePortfolio(result);
  assert.equal(result.basics.summary, "Student developer");
  assert.equal(result.education[0].institution, "Horizon Institute of Technology");
  assert.equal(result.education[0].field, "Computer Science");
  assert.deepEqual(result.skills[0].items, ["React", "Python"]);
  assert.equal(result.projects[0].description, "Built a dashboard.");
  assert.deepEqual(result.experience[0].highlights, ["Built reports."]);
  assert.equal(result.achievements[0].text, "Hackathon finalist");
});
test("AI requires configuration, consent and a rate-limit permit", async () => {
  const provider = { extract: async () => demo.draft };
  await assert.rejects(processUpload(request({ mode: "ai" })), { code: "AI_NOT_CONFIGURED" });
  await assert.rejects(processUpload(request({ mode: "ai" }), { aiEnabled: true, provider, allowAI: () => true }), { code: "CONSENT_REQUIRED" });
  await assert.rejects(processUpload(request({ mode: "ai", consent: "yes" }), { aiEnabled: true, provider }), { code: "RATE_LIMIT" });
  const result = await processUpload(request({ mode: "ai", consent: "yes" }), { aiEnabled: true, provider, allowAI: () => true });
  assert.equal(result.data.basics.full_name, "Mira Rao");
  assert.equal(result.mode, "ai");
});
test("rejects cross-origin and invalid files", async () => {
  await assert.rejects(processUpload(request({ origin: "https://other.example" })), { code: "FORBIDDEN" });
  await assert.rejects(processUpload(request({ name: "resume.exe" })), { code: "UNSUPPORTED_FILE" });
  await assert.rejects(readUpload(new Request("http://localhost:3000", { method: "POST", body: "bad" })), { code: "INVALID_REQUEST" });
});
test("checks DOCX archive limits before parsing", () => {
  checkDocxArchive(docx);
  const oversized = Buffer.from(docx);
  const entry = oversized.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]));
  oversized.writeUInt32LE(50 * 1024 * 1024, entry + 24);
  assert.throws(() => checkDocxArchive(oversized), { code: "INVALID_ARCHIVE" });
});
test("preview hides private details and rejects unsafe links", () => {
  const draft = structuredClone(demo.draft);
  draft.basics.phone = "123456789";
  draft.basics.github = "javascript:alert(1)";
  draft.projects[0].links.live = "javascript:alert(1)";
  const preview = preparePreview(draft, false, true);
  assert.equal(preview.basics.email, "");
  assert.equal(preview.basics.phone, "");
  assert.equal(preview.basics.github, "");
  assert.equal(preview.projects[0].links.live, "");
  assert.equal(preparePreview(draft, true).basics.email, draft.basics.email);
  assert.equal(safeEmail("a@example.com?subject=x"), "");
  assert.equal(safeHttpUrl("https://user:pass@example.com"), "");
});
test("local AI configuration and rate window", () => {
  assert.equal(aiConfigured({ OPENAI_API_KEY: "x", OPENAI_MODEL: "x" }), false);
  assert.equal(aiConfigured({ OPENAI_API_KEY: "x", OPENAI_MODEL: "x", PORTFOLIOFORGE_ENABLE_AI: "true" }), true);
  let time = 0;
  const limit = createRateLimit({ limit: 1, windowMs: 100, now: () => time });
  assert.equal(limit(), true); assert.equal(limit(), false);
  time = 100; assert.equal(limit(), true);
});
test("plain-text paste uploads extract locally and reject short input", async () => {
  const makeTextReq = (text) => {
    const form = new FormData();
    form.set("rawText", text);
    form.set("mode", "manual");
    return new Request("http://localhost/api/resume", {
      method: "POST",
      headers: { origin: "http://localhost", host: "localhost" },
      body: form,
    });
  };
  await assert.rejects(() => processUpload(makeTextReq("too short")), /20 characters/);
  const result = await processUpload(makeTextReq("Aarav Mehta\nFrontend Developer\naarav@example.com\n\nSkills\nReact, Next.js, TypeScript"));
  assert.equal(result.format, "text");
  assert.equal(result.mode, "manual");
  assert.equal(result.data.basics.full_name, "Aarav Mehta");
  assert.equal(result.data.basics.email, "aarav@example.com");
});
