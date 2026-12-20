import { ResumeError } from "./errors.mjs";

const MAX_ENTRIES = 512;
const MAX_EXPANDED = 20 * 1024 * 1024;
const MAX_ENTRY = 10 * 1024 * 1024;
function invalid() { throw new ResumeError("INVALID_ARCHIVE", "The DOCX archive is invalid or exceeds safe limits."); }

// Check the ZIP directory before handing the document to the parser.
// Public uploads also need isolated parsing and resource limits.
export function checkDocxArchive(bytes) {
  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (bytes.readUInt32LE(i) === 0x06054b50 && i + 22 + bytes.readUInt16LE(i + 20) === bytes.length) { end = i; break; }
  }
  if (end < 0 || bytes.readUInt16LE(end + 4) || bytes.readUInt16LE(end + 6)) invalid();
  const count = bytes.readUInt16LE(end + 10);
  const size = bytes.readUInt32LE(end + 12);
  let offset = bytes.readUInt32LE(end + 16);
  if (!count || count > MAX_ENTRIES || offset + size > end || bytes.readUInt16LE(end + 8) !== count) invalid();
  const directoryEnd = offset + size;
  let expanded = 0, hasDocument = false;
  for (let i = 0; i < count; i++) {
    if (offset + 46 > directoryEnd || bytes.readUInt32LE(offset) !== 0x02014b50) invalid();
    const flags = bytes.readUInt16LE(offset + 8);
    const method = bytes.readUInt16LE(offset + 10);
    const compressed = bytes.readUInt32LE(offset + 20);
    const uncompressed = bytes.readUInt32LE(offset + 24);
    const nameLength = bytes.readUInt16LE(offset + 28);
    const extraLength = bytes.readUInt16LE(offset + 30);
    const commentLength = bytes.readUInt16LE(offset + 32);
    if ((flags & 1) || ![0, 8].includes(method) || compressed > bytes.length || uncompressed > MAX_ENTRY) invalid();
    expanded += uncompressed;
    const next = offset + 46 + nameLength + extraLength + commentLength;
    if (expanded > MAX_EXPANDED || next > directoryEnd) invalid();
    const name = bytes.toString("utf8", offset + 46, offset + 46 + nameLength);
    if (name === "word/document.xml") hasDocument = true;
    offset = next;
  }
  if (offset !== directoryEnd || !hasDocument) invalid();
}
