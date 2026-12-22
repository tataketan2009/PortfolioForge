# Continuation prompt

Continue PortfolioForge. Read AGENTS.md, README.md and updates/PROGRESS.md first.

## Current state
- `/` is a direct login / sign-up page; signed-in visitors go to `/studio`, signing in opens the editor, signing out returns to `/`. The sample portfolio lives at `/sample` and stays on `editorial-001` (Cobalt Studio).
- Login / account panel (`components/StudioAccountPanel.js`): the **Sign in** and **Create account** buttons are rendered immediately in the server HTML, even before the account check resolves or if it fails ("Could not load your account. You can still sign in or create an account below."). Buttons stay disabled until React hydrates so a pre-hydration click can never fall back to a native GET submit. In the signed-in sidebar Account panel there are both **Create another account** (signs out and returns to `/` with the form) and **Sign out**.
- Out of the box (no layout, colour theme or visual style chosen) the portfolio renders **Poster Checkerboard** with the **Poster Acid** palette: near-black `#090a0a` background, off-white `#f2f2ec` ink, muted `#a3a59e`, acid-lime `#c8f53e` accent. `defaultPortfolioLayout` is `"poster-checkerboard"`; `templates.portfolio[0]` is `["poster", "Poster Acid", ...]` (`defaultPortfolioTheme`). The `[data-theme="poster"]` palette in `app/presentation.css` applies to all 5 layouts by default; any other colour theme (7 others incl. Cobalt Studio, Editorial Paper, Red Signal, Aurora Grid, Mono Index, Sunset Studio, Gallery Frame) or any of the 15 visual design styles overrides it. `/sample` keeps the original Cobalt Studio Editorial / 001 look via explicit props in `SamplePortfolio.js`.
- `poster-checkerboard` matches the user's GIF reference: near-black background, off-white condensed uppercase display type, off-white-framed monochrome portrait, round white `MENU` pill with full-screen overlay (Esc closes), acid-lime solid `GET IN TOUCH` pill + outlined `VIEW WORK` button, checkerboard project rows with a lime highlight strip behind the first word of each project title. Motion: horizontal scroll-scrub of the display lines, pixel/parallax portrait on load, rows sliding in from opposing outer edges (80ms delay), reduced-motion fallbacks.
- Files: `templates/{split-sidebar,bento-grid,poster-checkerboard,editorial-strip}/index.js`, `templates/shared.js` (client helpers incl. `useStickyFit`, `scrollToId`, `ProjectMedia`), `templates/index.js` (registry), `app/templates.css` (all layout CSS), `app/presentation.css` (portfolio palettes incl. `data-theme="poster"`), `components/{PortfolioPreview,LiveDraftPreview,PortfolioMotion,TemplateGallery,AppearanceControls,SamplePortfolio}.js`, `app/icon.svg`.

## Verified
- `npm test` 29/29; production build; `node scripts/check-template.cjs --http`; `node --env-file=.env.local scripts/check-studio.mjs`.
- Headless Chromium: default-look probe 14/14 (gallery preselects Poster Checkerboard + Poster Acid and no design style; live preview palette/CTA; all 5 layouts inherit the poster palette; Editorial Paper and Cyberpunk override it; Template default restores it; full preview 1440x900 + 390x844 without overflow; `/sample` stays cobalt `#91afff` + editorial-001). Layout geometry/overflow/persistence suite 32/32 and interaction suite 56/56 against the new defaults, no console errors.
- Login page headless probe 6/6: form visible before the account check and when it fails (aborted server actions), Create account submits sign-up intent and shows the server response, Sign in opens `/studio`, signed-in `/` redirects to `/studio`, no console errors; sidebar probe confirmed "Create another account" switches back to `/` with the login form.
- Test drafts created by checks were deleted. Credentials are in git-ignored `.env.local` (`PORTFOLIOFORGE_TEST_EMAIL` / `PORTFOLIOFORGE_TEST_PASSWORD`) - keep them private. Dev server: http://127.0.0.1:3000 (restart with `npm run dev -- -H 127.0.0.1 -p 3000`; stop it and delete `.next` before `npm run build`).

## Still unverified / next
- Every one of the 8 colour themes x 5 layouts x 15 visual design styles combination (spot checks: default poster palette on all 5 layouts, Cyberpunk on Bento and default, Editorial Paper on default), plus real phone-hardware review.
- Live AI extraction (needs a real OpenAI key) and print/PDF output.
- Next milestone: public publishing, or further studio polish from updates/PROGRESS.md.

## Working notes
- `page.evaluate` DOM `.click()` avoids the floating "Menu" pill and Next dev badge intercepting pointer clicks in headless checks.
- Playwright locators and `page.click` support `:has-text(...)`; `document.querySelector` inside `page.evaluate` does not, so evaluate-based helpers rewrite it to a text search.
