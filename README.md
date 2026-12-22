# PortfolioForge

An AI-assisted résumé-to-portfolio web app built with **Next.js 16**, **React 19**, **Tailwind CSS 4**, and **Supabase**. Upload a PDF or DOCX résumé, edit structured fields live, switch across **12 portfolio layouts** and **15 visual design styles**, preview across Desktop/Tablet/Mobile, and export a styled, selectable **PDF résumé** in one click.

## Highlights

- **12 structural portfolio layouts** with layout-exclusive colour palettes:
  - `poster-checkerboard` (default), `editorial-001`, `split-sidebar`, `bento-grid`, `editorial-strip`
  - `obsidian-monolith`, `atelier-gallery`, `kinetic-blueprint`, `imperial-sovereign`, `celestial-throne`
  - `research-dossier`, `carbon-index`
- **15 visual design styles** shared across the gallery, live preview, and exported PDF:
  - `minimalism`, `maximalism`, `glassmorphism`, `neumorphism`, `claymorphism`, `brutalism`, `neo-brutalism`, `skeuomorphism`, `flat`, `material`, `bento`, `y2k`, `retro`, `cyberpunk`, `editorial`
- **Direct one-click PDF export** (`lib/resume-pdf.mjs`) — zero-dependency vector PDF 1.4 generator supporting all 15 visual styles (including Glassmorphism backdrop orbs and translucent frosted cards via `ExtGState` alpha transparency) while keeping text 100% selectable and ATS-readable. Print → Save as PDF is also available for exact CSS `backdrop-filter: blur()` fidelity.
- **Universal motion & polish**:
  - Top hairline scroll-progress bar, staggered scroll reveals, and accent-tinted click ripples across all 12 layouts (`components/PortfolioMotion.js`, `app/layout-animations.css`).
  - Global brand-click and route-transition loader (`components/ForgeLoader.js`).
  - Respects `prefers-reduced-motion` for visitors while allowing motion testing overrides in Studio preview.
- **Studio live preview**:
  - **Desktop / Tablet / Mobile** (`100%`, `768px`, `390px`) viewport switcher (`components/LiveDraftPreview.js`).
  - Responsive polish pass across all 12 layouts for narrow/mobile screens.
- **Local-first parsing & optional AI**:
  - Reads text-based PDF (`unpdf`) and DOCX (`mammoth`) files locally with `zod` validation.
  - Optional AI extraction is disabled by default and requires explicit consent and configuration.
- **Supabase accounts & RLS**:
  - Private draft saving and image uploads backed by Row-Level Security (`supabase/migrations/20261220170152_portfolio_drafts.sql`).
  - Schema and helpers prepped for upcoming 6-month expiring public links (`/p/[slug]`) and Razorpay/UPI renewal (`supabase/migrations/20261222151500_public_portfolio_links.sql`, `lib/public-links.mjs`).

## Run locally

1. Install **Node.js 20.9+**.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure your local environment variables in `.env.local` (see [Supabase setup](docs/supabase-setup.md)). Keep secrets out of git.
4. Start the development server:
   ```bash
   npm run dev -- -H 127.0.0.1 -p 3000
   ```
5. Open:
   - `http://127.0.0.1:3000` — Sign in / create an account
   - `http://127.0.0.1:3000/studio` — Portfolio Studio
   - `http://127.0.0.1:3000/sample` — Fictional sample portfolio preview

## Scripts & testing

- `npm test` — runs the core offline test suite (`resume`, `studio`, `presentation`, `image-motion`, `supabase-drafts`).
- `node --test tests/resume-pdf.test.mjs tests/public-links.test.mjs` — tests the styled PDF exporter (all 15 visual styles) and public link expiry helpers.
- `npm run build` — creates a production Next.js build.
- `npm run check:studio` — verifies the local production upload endpoint after building.
- `npm run check:template` — checks template structure.

## Project structure

```text
app/            Next.js App Router pages, API routes, global & motion CSS
components/     Studio editor, LiveDraftPreview, PortfolioMotion, ForgeLoader, ResumeResult
templates/      12 structural portfolio layout templates and registry
lib/            PDF exporter (resume-pdf.mjs), presentation & theme tokens, public-links helpers
lib/resume/     PDF/DOCX parsing, validation, and optional AI provider
supabase/       SQL migrations with RLS policies (drafts + public expiring links schema)
tests/          Node test runner suites
data/           Fictional sample data (no real résumés)
docs/           Setup guides (Supabase, Portfolio Studio, résumé extraction, roadmap)
updates/        Ongoing progress log (PROGRESS.md)
```

## Roadmap

- [x] 12 portfolio layouts + layout-exclusive colour themes
- [x] 15 visual design styles across web preview and direct PDF export
- [x] Universal scroll-progress, staggered scroll reveals, and click ripples
- [x] Studio Desktop / Tablet / Mobile preview toggle + mobile polish
- [x] Direct one-click vector PDF résumé download
- [x] Supabase migration & helper stubs for expiring public links
- [ ] Live `/p/[slug]` public publishing route with 6-month expiry enforcement
- [ ] Razorpay / UPI checkout & webhook renewal flow

## Docs & notes

- [Portfolio Studio](docs/portfolio-studio.md)
- [Supabase setup](docs/supabase-setup.md)
- [Résumé extraction CLI](docs/resume-extraction.md)
- [Portrait credits](docs/portrait-credits.md)
- [Progress log](updates/PROGRESS.md)
