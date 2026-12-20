import { extractResumeText } from "./parsers.mjs";
import { validatePortfolio } from "./schema.mjs";
import { checkSourceEvidence } from "./fact-check.mjs";
import { ResumeError } from "./errors.mjs";

export async function structureResumeText(text, provider) {
  if (!provider?.extract) throw new ResumeError("AI_NOT_CONFIGURED", "An extraction provider is required.");
  const result = await provider.extract(text);
  let data;
  try { data = validatePortfolio(result); }
  catch { throw new ResumeError("AI_INVALID_SCHEMA", "The extracted data did not match the portfolio schema. Review or retry."); }
  return { data, flags: checkSourceEvidence(data, text) };
}

export async function extractPortfolio(buffer, { filename, provider }) {
  const document = await extractResumeText(buffer, { filename });
  return { ...await structureResumeText(document.text, provider), format: document.format };
}
