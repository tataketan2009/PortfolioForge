# Continuation prompt

Continue PortfolioForge. Read `AGENTS.md`, `README.md`, and `updates/PROGRESS.md` first.

## Current state (as of 2026-12-22)
- `/` is the direct login / sign-up page; signed-in visitors redirect to `/studio`, signing in opens the editor, signing out returns to `/`. `/sample` stays on `editorial-001` (Cobalt Studio).
- **12 structural portfolio layouts** registered in `templates/index.js` and `lib/presentation.mjs`:
  - `poster-checkerboard` (default, theme `poster`), `editorial-001`, `split-sidebar`, `bento-grid`, `editorial-strip`
  - `obsidian-monolith`, `atelier-gallery`, `kinetic-blueprint`, `imperial-sovereign`, `celestial-throne`
  - `research-dossier` (`dossier-alabaster`, `dossier-graphite`, `dossier-parchment`), `carbon-index` (`carbon-signal`, `carbon-ledger`, `carbon-titanium`)
- **Universal motion & polish**:
  - Top hairline scroll-progress bar, auto-discovered staggered scroll reveals, and accent-tinted click ripples across all 12 layouts (`components/PortfolioMotion.js`, `app/layout-animations.css`).
  - Global `PortfolioForge.` brand-click & route-transition loader (`components/ForgeLoader.js`, `app/forge-loader.css`, `app/loading.js`, `app/studio/loading.js`).
  - Respects `prefers-reduced-motion` for visitors while allowing Studio testing overrides (`data-force-motion="true"`).
- **Studio UX & responsive polish**:
  - Sticky, self-scrolling live preview (`app/studio/workflow.css`, `1380px` workspace width, `1fr : 1.05fr` split) with **Desktop / Tablet / Mobile** (`100%` / `768px` / `390px`) viewport toggle (`components/LiveDraftPreview.js`).
  - Full `390px` mobile parity across all 12 layouts inside both `@media (max-width: 640px)` and `.live-preview-canvas[data-device="mobile"]` (`app/layout-animations.css`).
  - Template gallery cards numbered `01`–`12` with frosted `N themes` pill badges on layouts with exclusive colour themes (`components/TemplateGallery.js`).
- **Direct one-click PDF export (`lib/resume-pdf.mjs`, `components/ResumeResult.js`)**:
  - Zero-dependency vector PDF 1.4 generator supporting **all 15 visual design styles** (including Glassmorphism backdrop orbs & translucent frosted cards via `ExtGState` alpha dictionaries `A16`–`A90`), clickable `/Subtype /Link` URI annotations (project GitHub/live URLs + header `mailto:`), style-matched Type1 fonts (`Times-Roman`/`Times-Bold` for `editorial`, `Courier-Bold` headings for `cyberpunk`), and bottom-rule-only dividers for `minimalism`.
- **Supabase & expiring links prep**:
  - Existing drafts/images schema: `supabase/migrations/20261220170152_portfolio_drafts.sql`.
  - Prepped expiring links schema: `supabase/migrations/20261222151500_public_portfolio_links.sql` (`public.public_portfolio_links` with `slug`, `is_published`, `plan_status`, 6-month `expires_at`, `renewal_provider`, `last_payment_ref`, owner CRUD + anon active-only column-scoped RLS).
  - Helper module & stub: `lib/public-links.mjs` (`normalizePortfolioSlug`, `isValidPortfolioSlug`, `computeExpiryIso`, `evaluateLinkStatus`, `publicPortfolioPath`, `buildRenewalOrderStub`).
- **`README.md`** updated for GitHub with all 12 layouts, 15 styles, PDF export, scripts, and roadmap.

## Verified
- `npm test` now includes `tests/resume-pdf.test.mjs` and `tests/public-links.test.mjs` — **36/36 passed**.
- Structurally spot-checked a Glassmorphism PDF from `data/demo-draft.json` (`8,727` bytes, `1` page, `4` ambient orbs, `5` translucent frosted cards, `5` borders, valid `%PDF-1.4` / `%%EOF`).
- Local commits on `main`: `ad07f37` → `d24d22e` → `c524380` → `d230559` → `8d3f686` → `7dfca23` → `2f1aeaa` → `3b1c621` → `5bc4235` (exclude `.env.example`, `.env.local`, and `Microsoft/` from staging).

## Next milestone (tomorrow)
1. Apply `supabase/migrations/20261222151500_public_portfolio_links.sql` to Supabase.
2. Build the live **`/p/[slug]`** public portfolio route with 6-month expiry enforcement and clean expired state UI.
3. Add a Publish / Copy Link panel in `/studio` wired to `public_portfolio_links`.
4. Wire up **Razorpay / UPI** checkout order creation and webhook signature verification to replace `buildRenewalOrderStub`.
5. Run `npm run build` and `git push origin main` locally (with `.env.local` loaded; sandbox blocks outbound git pushes and reading `.env*`).
