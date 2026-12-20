# PortfolioForge

An AI-assisted portfolio generator for students. Structured résumé data is rendered through reusable designs such as EDITORIAL / 001.

## Run locally

1. Install Node.js 20.9 or newer.
2. In this folder run `npm install`.
3. Run `npm run dev` and open http://127.0.0.1:3000.
4. Select **Open Portfolio Studio** or visit http://127.0.0.1:3000/studio.

Try the fictional example or upload a text-based résumé, choose a résumé or portfolio template, and edit the fields with a live preview. Common fields are extracted locally. AI extraction is optional and disabled by default. Résumés can be printed or saved as PDF.

## Checks and setup

- `npm test` runs offline parser and studio tests.
- `npm run build` creates a production build.
- `npm run check:studio` checks the local production upload endpoint after building.
- See [Portfolio Studio](docs/portfolio-studio.md) for AI setup and prototype limits.
- See [Résumé extraction](docs/resume-extraction.md) for the standalone CLI.

## Project structure

- `app/` — Next.js pages and API routes.
- `templates/` — reusable designs and template registry.
- `components/` — studio, editor and preview.
- `lib/resume/` — parsing, validation and optional AI provider.
- `data/` — fictional sample data.
- `docs/founders-playbook.md` — original roadmap.
- `updates/PROGRESS.md` — task history.
- `updates/NEXT-PROMPT.md` — copy into a new chat to continue.
- `AGENTS.md` — session instructions.

The studio keeps drafts in the current tab. Accounts, saved drafts and publishing are future milestones. Keep secrets in `.env.local` and never put real résumés in the progress log.

## Dark portfolio preview

The EDITORIAL / 001 homepage includes an animated portrait and scroll reveals. In Portfolio Studio, select a photo during review to personalize the preview. Photos stay in the browser tab and are lost on refresh. Reduced-motion settings are respected. See [portrait credits](docs/portrait-credits.md).
