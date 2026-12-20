import path from "node:path";
import { extractText, getDocumentProxy } from "unpdf";
import mammoth from "mammoth";
import { ResumeError } from "./errors.mjs";
import { checkDocxArchive } from "./docx-guard.mjs";

export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_TEXT_CHARS = 60000;
export const MAX_PDF_PAGES = 30;

export async function extractResumeText(buffer, { filename }) {
  if (!Buffer.isBuffer(buffer) || !buffer.length) throw new ResumeError("EMPTY_FILE", "The file is empty.");
  if (buffer.length > MAX_FILE_BYTES) throw new ResumeError("FILE_TOO_LARGE", "The file must be 5 MB or smaller.");
  const ext = path.extname(filename || "").toLowerCase();
  if (![".pdf", ".docx"].includes(ext)) throw new ResumeError("UNSUPPORTED_FILE", "Choose a PDF or DOCX file.");
  const isPdf = buffer.subarray(0, 5).toString() === "%PDF-";
  const isZip = buffer[0] === 0x50 && buffer[1] === 0x4b;
  if ((ext === ".pdf" && !isPdf) || (ext === ".docx" && !isZip)) {
    throw new ResumeError("INVALID_FILE", "The file contents do not match its extension.");
  }

  let text;
  let pages;
  try {
    if (ext === ".pdf") {
      const document = await getDocumentProxy(new Uint8Array(buffer));
      try {
        pages = document.numPages;
        if (pages > MAX_PDF_PAGES) throw new ResumeError("TOO_MANY_PAGES", "The PDF exceeds 30 pages.");
        const result = await extractText(document, { mergePages: true });
        text = result.text;
      } finally {
        await document.destroy?.();
      }
    } else {
      checkDocxArchive(buffer);
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    }
  } catch (error) {
    if (error instanceof ResumeError) throw error;
    throw new ResumeError("PARSE_FAILED", "We could not read this file. Try another export or paste the text.");
  }

  text = String(text || "").replace(/\r\n?/g, "\n").trim();
  if (text.length < 20) throw new ResumeError("NO_TEXT", "No readable text found. Scanned files need OCR; try a text-based file.");
  if (text.length > MAX_TEXT_CHARS) throw new ResumeError("TEXT_TOO_LONG", "The extracted text exceeds the 60,000 character limit.");
  return { text, format: ext.slice(1), ...(pages ? { pages } : {}) };
}
