import { readFile, stat } from "node:fs/promises";
import { extractResumeText, MAX_FILE_BYTES } from "../lib/resume/parsers.mjs";
import { extractPortfolio } from "../lib/resume/pipeline.mjs";
import { createOpenAIProvider } from "../lib/resume/openai-provider.mjs";

const filename = process.argv.slice(2).find(arg => arg !== "--ai");
if (!filename) {
  console.error("Usage: node scripts/extract-resume.mjs <file.pdf|file.docx> [--ai]");
  process.exitCode = 1;
} else {
  try {
    if ((await stat(filename)).size > MAX_FILE_BYTES) throw Error("The file must be 5 MB or smaller.");
    const buffer = await readFile(filename);
    const result = process.argv.includes("--ai")
      ? await extractPortfolio(buffer, { filename, provider: createOpenAIProvider() })
      : await extractResumeText(buffer, { filename });
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(`${error.code || "ERROR"}: ${error.message}`);
    process.exitCode = 1;
  }
}
