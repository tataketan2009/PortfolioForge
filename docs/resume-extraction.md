# Résumé extraction

The local CLI reads text-based PDF and DOCX files. It does not upload files or call an AI service by default.

## Read a file locally

Run from the project folder after `npm install`.

```powershell
node scripts/extract-resume.mjs tests/fixtures/fictional-resume.pdf
node scripts/extract-resume.mjs tests/fixtures/fictional-resume.docx
```

The result contains the extracted text. Avoid saving or sharing it if it contains personal information.

The parser accepts files up to 5 MB, PDFs up to 30 pages, and up to 60,000 extracted characters. Scanned PDFs need OCR, which is outside this milestone.

## Optional AI extraction

Copy `.env.example` to `.env.local`. Set `OPENAI_API_KEY` and `OPENAI_MODEL` to your API key and a model that supports structured outputs. Keep this file private.

```powershell
node --env-file=.env.local scripts/extract-resume.mjs tests/fixtures/fictional-resume.pdf --ai
```

The `--ai` option sends the extracted text to OpenAI and may incur API charges. Only use it with permission to share that text. The request sets `store: false`; review the provider's data policies before sending real résumés.

The output contains validated data and review flags. A matching source quote does not guarantee the interpretation is correct. Students should review all facts before publication. The live API has not been tested with a real key.

## Tests

```powershell
npm test
```

Tests use fictional PDF/DOCX fixtures and a simulated AI provider. The fixture generator uses Python's standard library and is only needed to regenerate the included files.

## Implementation

- `lib/resume/parsers.mjs` reads files locally.
- `lib/resume/schema.mjs` validates the structured draft.
- `lib/resume/fact-check.mjs` flags missing source quotes and selected factual values.
- `lib/resume/openai-provider.mjs` is the optional server-side provider.
- `lib/resume/pipeline.mjs` connects parsing, the provider and validation.

The local studio now includes an upload and review flow. See [Portfolio Studio](portfolio-studio.md) for setup and public-deployment limitations.
