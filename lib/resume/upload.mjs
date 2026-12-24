import { extractResumeText, MAX_FILE_BYTES } from "./parsers.mjs";
import { structureResumeText } from "./pipeline.mjs";
import { extractBasicDraft } from "./basic-extractor.mjs";
import { ResumeError } from "./errors.mjs";

const MAX_REQUEST_BYTES = MAX_FILE_BYTES + 65536;
const MIN_TEXT_CHARS = 20;
const MAX_TEXT_CHARS = 120000;
export async function readUpload(request) {
  const type = request.headers.get("content-type") || "";
  if (!type.toLowerCase().startsWith("multipart/form-data;")) throw new ResumeError("INVALID_REQUEST", "Choose a résumé file or paste your résumé text.");
  if (Number(request.headers.get("content-length")) > MAX_REQUEST_BYTES) throw new ResumeError("FILE_TOO_LARGE", "The file must be 5 MB or smaller.");
  if (!request.body) throw new ResumeError("INVALID_REQUEST", "The upload was empty.");
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_REQUEST_BYTES) {
        await reader.cancel();
        throw new ResumeError("FILE_TOO_LARGE", "The file must be 5 MB or smaller.");
      }
      chunks.push(Buffer.from(value));
    }
    const form = await new Response(Buffer.concat(chunks), { headers: { "content-type": type } }).formData();
    const rawText = form.get("rawText");
    if (typeof rawText === "string" && rawText.trim().length > 0) {
      const cleaned = rawText.trim();
      if (cleaned.length < MIN_TEXT_CHARS) throw new ResumeError("INVALID_REQUEST", "Paste at least 20 characters of your résumé text.");
      if (cleaned.length > MAX_TEXT_CHARS) throw new ResumeError("FILE_TOO_LARGE", "Pasted résumé text must be 120,000 characters or shorter.");
      return { file: null, rawText: cleaned, mode: form.get("mode") || "manual", consent: form.get("consent") };
    }
    const file = form.get("file");
    if (!file || typeof file === "string" || typeof file.arrayBuffer !== "function") throw new ResumeError("INVALID_REQUEST", "Choose a résumé file or paste your résumé text.");
    if (file.size > MAX_FILE_BYTES) throw new ResumeError("FILE_TOO_LARGE", "The file must be 5 MB or smaller.");
    return { file, rawText: null, mode: form.get("mode") || "manual", consent: form.get("consent") };
  } catch (error) {
    if (error instanceof ResumeError) throw error;
    throw new ResumeError("INVALID_REQUEST", "The upload could not be read.");
  } finally { reader.releaseLock(); }
}

export function aiConfigured(env = process.env) {
  return Boolean(env.OPENAI_API_KEY && env.OPENAI_MODEL && env.PORTFOLIOFORGE_ENABLE_AI === "true");
}

export function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).host === request.headers.get("host"); } catch { return false; }
}

// Per-process guard for local demos. Use authenticated, distributed limits before public deployment.
export function createRateLimit({ limit = 5, windowMs = 60000, now = Date.now } = {}) {
  let start = now(), count = 0;
  return () => {
    const time = now();
    if (time - start >= windowMs) { start = time; count = 0; }
    if (count >= limit) return false;
    count++;
    return true;
  };
}

export async function processUpload(request, { aiEnabled = false, provider, allowAI = () => false } = {}) {
  if (!sameOrigin(request)) throw new ResumeError("FORBIDDEN", "This upload must come from the studio.");
  const { file, rawText, mode, consent } = await readUpload(request);
  if (!["manual", "ai"].includes(mode)) throw new ResumeError("INVALID_REQUEST", "Invalid extraction mode.");
  if (mode === "ai") {
    if (!aiEnabled || !provider) throw new ResumeError("AI_NOT_CONFIGURED", "AI extraction is unavailable. Use manual review.");
    if (consent !== "yes") throw new ResumeError("CONSENT_REQUIRED", "Consent is required to send text to OpenAI.");
    if (!allowAI()) throw new ResumeError("RATE_LIMIT", "Too many AI requests. Try again in a minute.");
  }
  const document = rawText
    ? { text: rawText, format: "text" }
    : await extractResumeText(Buffer.from(await file.arrayBuffer()), { filename: file.name });
  const result = mode === "ai"
    ? await structureResumeText(document.text, provider)
    : { data: extractBasicDraft(document.text), flags: [] };
  return { ...result, text: document.text, format: document.format, mode };
}
