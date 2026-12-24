# Continuation prompt

Continue PortfolioForge. Read `AGENTS.md`, `README.md`, and `updates/PROGRESS.md` first.

## Current state (as of 2026-12-24)
- `/` is the direct login / sign-up page with the **Sign in** and **Create account** buttons always visible (SSR + even if the account check fails); signed-in visitors go to `/studio`, signing in opens the editor, signing out returns to `/`. `/sample` stays on `editorial-001` (Cobalt Studio).
- **12 structural portfolio layouts** in `templates/index.js` and `lib/presentation.mjs`: `poster-checkerboard` (default, theme `poster` = Poster Acid near-black/off-white/acid-lime), `editorial-001`, `split-sidebar`, `bento-grid`, `editorial-strip`, `obsidian-monolith`, `atelier-gallery`, `kinetic-blueprint`, `imperial-sovereign`, `celestial-throne`, `research-dossier` (Dossier Alabaster/Graphite/Parchment), `carbon-index` (Carbon Signal/Ledger/Titanium). 15 visual design styles layer on top of any layout.
- **Universal motion & polish**: top hairline scroll-progress bar, staggered reveals, accent click ripples, brand/route loader (`components/ForgeLoader.js`), reduced-motion respectful; Studio live preview is sticky with **Desktop / Tablet / Mobile** (`100%` / `768px` / `390px`) toggle; all 12 layouts have 390px mobile parity.
- **Direct one-click PDF export** for résumés (`lib/resume-pdf.mjs`, `ResumeResult.js`): zero-dependency vector PDF 1.4 for all 15 visual styles, clickable links, style-matched fonts.
- **Accounts & legal**: Supabase auth with sign-up consent checkbox, Terms of Service (`/terms`) and Privacy Policy (`/privacy`), "New draft" buttons, account page, sidebar Account panel with **Create another account** + **Sign out**.
- **Live publishing (`/p/[slug]`)**:
  - Studio **Publish your portfolio** panel (`components/PublishPortfolioPanel.js`): custom slug, auto-save-before-publish, 6-month expiry, update/unpublish, ATS & publish readiness checklist with optional job-description keyword match, custom domain validation (DNS not connected, "coming soon"), expiry renewal stub button.
  - Server route `app/p/[slug]/page.js` (`force-dynamic`): validates slug, requires `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY` for rendering, enforces live/private/expired states, loads the saved draft + signed images, renders `components/PublicPortfolioView.js` with the draft's layout/theme/style/motion.
  - **Menu → Live links** (`components/SiteSidebar.js` + `components/DeployedLinksPanel.js`): lists every owned link with Live · Nd / Expired / Private badge, expiry date, view count + last-viewed date, and Open ↗ / Copy / Edit / Delete buttons.
  - **Lightweight view counter** (`supabase/migrations/20261224004000_public_link_views.sql`): adds `view_count bigint default 0` + `last_viewed_at` to `public_portfolio_links`, service-role-only RPC `increment_public_link_view(uuid)` that increments only when `is_published = true`. Route calls the RPC for live links after loading the draft (expired/private never reach it, so they never increment). `lib/supabase/public-links-client.js` selects the new columns and falls back to base columns if the migration isn't applied yet.
  - Renewal API stub: `app/api/public-links/renew/route.js` returns `501` with `buildRenewalOrderStub` — Razorpay/UPI checkout + webhook not implemented.
- Local commits on `main` through `71f966c` ("Add lightweight view counter on /p/[slug] and Live links menu"). Only uncommitted item besides docs: `.env.example` modification and an untracked `Microsoft/` folder (PowerShell module cache junk; ignore/exclude from git).

## Verified
- `npm test` **40/40** passed (includes `ats-readiness.test.mjs`, `public-links.test.mjs`, `resume-pdf.test.mjs`, `supabase-drafts.test.mjs`, `presentation.test.mjs`, etc.).
- Headless Chromium end-to-end view-counter probe 8/8 (script `C:\Users\User\AppData\Local\Temp\opencode\pf-views-check.cjs`): publishing creates a live link with `view_count 0`; an anonymous visitor opening `/p/<slug>` renders the poster portfolio and increments to 1; 3 visits → `view_count 3` with `last_viewed_at` updated; Menu → Live links card shows `/p/<slug>  Live · 180d  3 views · Last viewed 24 Dec · Expires 22 Jun 2027`; unpublishing makes `/p/<slug>` show the Private status card and does not increment views. Test link + auto-saved draft were deleted afterwards. No console/page errors.
- Visually reviewed the Live links drawer screenshot (`pf-views-live-links.png`).
- Earlier verified suites: default poster look 14/14, layout geometry 32/32, interaction 56/56, login 6/6, production build + `check-template --http` + signed-in `check-studio` (before the latest docs/UI-only changes).
- Not yet run after the latest session: production `npm run build` (dev server was restarted on 127.0.0.1:3000; stop it and delete `.next` before building).

## Still unverified / next
- Razorpay / UPI checkout and webhook signature verification for renewals (replace the `501` stub in `app/api/public-links/renew/route.js` / `buildRenewalOrderStub`).
- Custom domains: validation exists, DNS verification/attachment not built.
- Bots/refresh views count as views (by design for "lightweight"); no unique-visitor analytics.
- Live AI extraction (needs real OpenAI key), print/PDF output fidelity on real devices, real phone-hardware review, all 8 × 12 × 15 theme/layout/style combos.
- Deployment: Supabase migrations must be applied (including `20261224004000_public_link_views.sql`); production env needs server-only Supabase service key.
- Suggested product next step: landing/marketing polish and onboarding, or the renewal/payments flow to make 6-month expiry self-serve.

## Working notes
- `page.evaluate` DOM `.click()` avoids the floating "Menu" pill and Next dev badge intercepting pointer clicks in headless checks; Playwright `page.click` supports `:has-text(...)` while `document.querySelector` inside `page.evaluate` does not.
- Wait for React hydration before typing/clicking login: the login form buttons are disabled until hydrated (`ready` state) to prevent a native GET submit leaking the password into the URL.
- Dev server: `npm run dev -- -H 127.0.0.1 -p 3000`; if HMR websocket errors and pages reload during headless checks, kill the `next dev` tree and restart.
- Credentials live in git-ignored `.env.local` (`PORTFOLIOFORGE_TEST_EMAIL`, `PORTFOLIOFORGE_TEST_PASSWORD`, `SUPABASE_SERVICE_ROLE_KEY`) — never echo or commit them. Test links/drafts created during checks must be deleted afterwards.
