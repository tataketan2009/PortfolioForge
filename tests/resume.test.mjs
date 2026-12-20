import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { extractResumeText, MAX_FILE_BYTES } from "../lib/resume/parsers.mjs";
import { extractPortfolio } from "../lib/resume/pipeline.mjs";
import { validatePortfolio } from "../lib/resume/schema.mjs";
import { createOpenAIProvider } from "../lib/resume/openai-provider.mjs";

const fixture = name => readFile(new URL(`./fixtures/${name}`, import.meta.url));
const draft = () => ({
  basics: { full_name: "Mira Rao", headline: "", email: "mira@example.com", phone: "", location: "Hyderabad, India", linkedin: "", github: "", website: "", summary: "" },
  education: [{ institution: "Horizon Institute of Technology", degree: "B.Tech", field: "Computer Science", start_year: "2024", end_year: "2028", grade: "", source_quote: "Horizon Institute of Technology" }],
  skills: [{ category: "Development", items: ["React", "Python"] }],
  projects: [{ title: "Campus Pulse", description: "Built an attendance dashboard using React and Python.", tech_stack: ["React", "Python"], role: "", highlights: [], links: { github: "", live: "" }, source_quote: "Built an attendance dashboard using React and Python." }],
  experience: [], achievements: [], extraction_notes: [],
});

for (const extension of ["pdf", "docx"]) {
  test(`reads a text-based ${extension}`, async () => {
    const result = await extractResumeText(await fixture(`fictional-resume.${extension}`), { filename: `resume.${extension}` });
    assert.equal(result.format, extension);
    assert.match(result.text, /Mira Rao/);
    assert.match(result.text, /Campus Pulse/);
    if (extension === "pdf") assert.equal(result.pages, 1);
  });
}

test("rejects invalid, oversized and unreadable files", async () => {
  await assert.rejects(extractResumeText(Buffer.from("not a pdf"), { filename: "resume.pdf" }), { code: "INVALID_FILE" });
  await assert.rejects(extractResumeText(Buffer.alloc(MAX_FILE_BYTES + 1), { filename: "resume.pdf" }), { code: "FILE_TOO_LARGE" });
  await assert.rejects(extractResumeText(await fixture("blank.pdf"), { filename: "blank.pdf" }), { code: "NO_TEXT" });
  await assert.rejects(extractResumeText(Buffer.from("PKbroken"), { filename: "resume.docx" }), { code: "INVALID_ARCHIVE" });
});

test("validates a draft and flags unsupported facts", async () => {
  const buffer = await fixture("fictional-resume.pdf");
  const result = await extractPortfolio(buffer, { filename: "resume.pdf", provider: { extract: async () => draft() } });
  assert.deepEqual(result.flags, []);
  const invented = draft();
  invented.projects[0].tech_stack.push("InventedTool");
  invented.projects[0].source_quote = "This quote is absent";
  const flagged = await extractPortfolio(buffer, { filename: "resume.pdf", provider: { extract: async () => invented } });
  assert.deepEqual(flagged.flags.map(f => f.path), ["projects.0.source_quote", "projects.0.tech_stack.2"]);
});

test("rejects invalid structured output", async () => {
  assert.throws(() => validatePortfolio({ basics: {} }));
  await assert.rejects(extractPortfolio(await fixture("fictional-resume.docx"), {
    filename: "resume.docx", provider: { extract: async () => ({ basics: {} }) },
  }), { code: "AI_INVALID_SCHEMA" });
});

test("OpenAI adapter requires configuration and uses structured output", async () => {
  await assert.rejects(createOpenAIProvider({ apiKey: "", model: "" }).extract("test"), { code: "AI_NOT_CONFIGURED" });
  let request;
  const provider = createOpenAIProvider({
    apiKey: "test-key", model: "test-model",
    fetchImpl: async (url, options) => {
      request = { url, body: JSON.parse(options.body) };
      return { ok: true, json: async () => ({ status: "completed", output: [{ content: [{ type: "output_text", text: JSON.stringify(draft()) }] }] }) };
    },
  });
  assert.equal((await provider.extract("fictional text")).basics.full_name, "Mira Rao");
  assert.equal(request.url, "https://api.openai.com/v1/responses");
  assert.equal(request.body.text.format.strict, true);
  assert.equal(request.body.text.format.schema.type, "object");
  assert.equal(request.body.store, false);
});
