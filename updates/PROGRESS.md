# Progress log

## 2026-12-19 — Project memory initialized

- Saved the founder's playbook, README, session instructions and continuation prompt.

## 2026-12-19 — Milestone 0: data-driven homepage

- Built the JavaScript Next.js app with Tailwind CSS and a responsive EDITORIAL / 001 homepage.
- Added fictional sample portfolio JSON.
- Production build and rendering checks passed. Mobile styles were added, but visual inspection was not completed.

## 2026-12-19 — Milestone 1: template pages

- Added reusable template components, a registry, About, Work, project detail and Contact routes.
- Added fictional project slugs and highlights, empty states and responsive styles.
- Production build and automated checks passed for seven pages, navigation, unique slugs, mobile CSS and HTTP responses including an unknown-project 404.
- The browser preview could not connect, so visual mobile inspection remains unverified.
- Temporary dependency-recovery files were moved to the workspace's `work/portfolioforge-build-cache` folder.

## 2026-12-19 — Milestone 2: standalone résumé extraction

- Added local PDF and DOCX parsing, file and text limits, structured portfolio validation and source-evidence flags.
- Added an optional server-side OpenAI adapter and a local CLI. AI calls require explicit `--ai` and configuration.
- Added fictional PDF/DOCX fixtures, a fixture generator and six automated tests.
- `npm test`, the production build, template HTTP checks and the local CLI check passed.
- The AI adapter was tested with a simulated response. No live API call was made because no key was provided.
- The pipeline is local only. A browser upload and review screen remain to be built.
- Next task: Milestone 3, a secure upload-to-preview flow using the existing template.

## 2026-12-20 — Milestone 3: Portfolio Studio

- Added a browser upload, editable review and private in-tab EDITORIAL / 001 preview.
- Added a fictional example, optional consent-based OpenAI extraction, and manual review without AI.
- Added upload size and format checks, DOCX archive checks, per-process AI rate limiting and safe preview links. Email and profile links are hidden by default.
- Production build passed. Twelve offline tests and production HTTP checks for PDF/DOCX uploads, cross-origin rejection and disabled AI passed.
- Live AI and visual browser inspection remain unverified. Drafts are lost on refresh and are not published.
- The prototype is intended for local use. Public deployment needs authentication, distributed limits and isolated parsing.
- Next task: Milestone 4, accounts and saved drafts with row-level security.
## 2026-12-20 — Local studio connection

- Started the development server on 127.0.0.1:3000 in an active session.
- Verified the Portfolio Studio page loaded in the in-app browser.
- Updated local setup links to use the IPv4 address. If the server stops, run `npm run dev -- -H 127.0.0.1 -p 3000` from the project folder.
## 2026-12-20 — Dark portfolio and motion

- Added a dark graphite and purple theme, animated portrait and scroll reveals to EDITORIAL / 001.
- Added a local portrait picker to the studio review flow. Photos stay in the browser tab and are lost on refresh.
- Added reduced-motion support and credited the CC0 sample portrait in docs/portrait-credits.md.
- Twelve offline tests passed. The desktop homepage was visually checked in the browser.
- Next task remains Milestone 4, accounts and saved drafts.
- Production build and studio HTTP checks also passed.

## 2026-12-20 — Graphic editorial portfolio styles

- Reviewed evamy.co.uk, wodniack.dev and stefanvitasovic.dev in the browser.
- Reworked the portfolio with oversized sans-serif typography, grid lines, animated wave graphics, a monochrome portrait and original project illustrations.
- Added Cobalt Studio, Editorial Paper and Red Signal choices to the studio review. The dark cobalt style is the default.
- Added homepage About and Contact sections and retained scroll reveals and reduced-motion support.
- The desktop default homepage was visually checked. Twelve offline tests, the production build, template HTTP checks and studio HTTP checks passed.
- The style picker and alternate styles have not been visually checked end to end. Choices and photos remain in the tab and reset on refresh.
- Next task remains Milestone 4, accounts and saved drafts.

## 2026-12-20 — Upload, template selection and live editing

- Added local extraction of common résumé fields and sections. It uses headings and patterns, so students should check the results.
- Added a visual gallery for Classic, Modern and Creative résumés and three existing portfolio styles.
- Added live previews while editing, template switching, and a résumé print/save-as-PDF view.
- Verified the fictional example through both résumé and portfolio paths in the browser, including a live name edit.
- Thirteen offline tests, the production build, studio HTTP checks and template HTTP checks passed.
- Drafts remain in the current tab and disappear on refresh. Scanned PDFs need OCR. Live AI and print output were not tested.
- Next task remains Milestone 4, accounts and saved drafts.

## 2026-12-20 — Expanded design library and editing

- Expanded the gallery to seven résumé designs and seven portfolio designs with visual thumbnails.
- Added Executive, Compact, Atelier and Technical résumés, plus Aurora Grid, Mono Index, Sunset Studio and Gallery Frame portfolios.
- Added accent colors, typefaces, spacing, section visibility and custom section titles. Résumé sections can be reordered. Portfolio hero layouts can be changed.
- Added duplicate and reorder actions for individual entries. Live and final previews share the customization settings.
- Browser-checked the expanded gallery and a customized portfolio preview. Seventeen offline tests, the production build and studio/template HTTP checks passed.
- The new designs were not all visually inspected individually. Drafts and design settings still reset on refresh.
- Next task remains Milestone 4, accounts and saved drafts.

## 2026-12-20 — Selectable visual styles

- Added all 15 requested visual styles to the design library, independently of the seven résumé and seven portfolio templates.
- Added style previews and an editor selector. Styles change colors, surfaces, borders, shadows, typography and selected layouts.
- Applied the same selection to live and final previews. Template default preserves the original design.
- Browser-checked Glassmorphism on a résumé and Cyberpunk on a portfolio. All 18 offline tests and the studio checks passed.
- The other styles have CSS definitions and gallery previews but were not individually browser-checked. Settings reset on refresh.
- Next task remains Milestone 4, accounts and saved drafts.

## 2026-12-20 — Selectable portfolio image animations

- Added 31 image effects and four triggers: On Load, Scroll Reveal, Parallax and Staggered Entrance.
- Added duration and stagger controls, a replayable preview, project image uploads and per-project effect overrides.
- Browser-checked particle assembly, stagger, parallax and an uploaded project image with an Iris override.
- All 21 offline tests, the production build, studio HTTP checks and template HTTP checks passed.
- Particle effects use actual images. Illustrated artwork falls back to a fade. Photos and settings reset on refresh. Every effect was not individually visually checked.
- Next task remains Milestone 4, accounts and saved drafts, including durable image storage.

## 2026-12-20 — Fix image animation preview

- Found that the browser's reduced-motion preference disabled the sample and editor animations.
- Enabled explicit playback in the testing previews and added an opt-in for image motion in the final portfolio.
- Verified Iris playback and the opt-in in the browser with reduced motion enabled.
- Final portfolios respect reduced motion by default. Settings still reset on refresh.
- Next task remains accounts and secure saved drafts.

## 2026-12-20 — Click-to-play images

- Added a Click to play editor button and On Click image trigger.
- Images can replay their selected effect on each click, with keyboard-accessible buttons. Project titles remain links.
- Verified portrait and project playback in the live editor and portrait playback in the portfolio preview.
- Manual playback works with reduced motion enabled. Drafts and settings still reset on refresh.
- Next task remains student accounts and secure saved drafts.
- All 23 offline tests and the production build passed.


## 2026-12-20 — Private accounts and drafts

- Added email/password account screens, confirmation callback and session refresh for Next.js.
- Added private draft save/load with template, design, motion and visibility settings. Uploaded portraits and project images use a private Supabase bucket and owner-scoped paths.
- Created a SQL migration with owner-based row and storage policies. Added setup instructions and offline draft validation tests.
- All 26 offline tests and the production build passed. Hosted signup, storage and two-user isolation remain unverified because the selected organization is not connected. No changes were made to the Kirana Keeper project.
- Next configure a separate Supabase project, apply the migration and verify two-account isolation before public publishing.

## 2026-12-20 — Hosted Supabase setup

- Connected the dedicated PortfolioForge project and configured its URL and publishable key in the ignored local environment file.
- Applied the portfolio_drafts migration. Aligned the local migration version with the hosted history.
- Verified RLS, the private image bucket and all owner policies. A rolled-back SQL test passed for owner updates and cross-user read, update and insert denial.
- Security advisors reported no findings. Performance reported the new, currently unused owner index as informational.
- All 26 offline tests, production build and studio HTTP checks passed.
- Real email signup, confirmation and image upload still need a browser test. Configure the Supabase Auth site URL and callback allowlist before testing.
- Next verify the account flow with two test accounts, then continue to public publishing.
## 2026-12-20 — Account loading fix

- Moved Supabase browser initialization into the client effect and used the local session for initial display.
- Added a six-second fallback to show the sign-in form if session restoration stalls.
- Account JSX parsed and all 26 offline tests passed. Browser verification was blocked by a tab connection timeout.
- Next refresh the account page and verify sign-in in the browser.

## 2026-12-20 — Account form recovery

- Replaced the client-dependent account form with server-rendered sign-in and signup forms and server actions.
- Confirmed Supabase Auth settings and health respond successfully, and email signup is enabled.
- Verified the local page returns both form fields, invalid signup redirects to validation, and a synthetic invalid login returns the expected credentials error.
- Real signup, email confirmation and a successful login still require testing with a user account.

## 2026-12-20 — Confirmation recovery

- Supabase reported one pending email confirmation. Added a resend form and clearer guidance.
- Added a token-hash confirmation route for cross-browser links and fixed callback redirects to use the configured site origin.
- Verified route parsing, the resend form response and fallback redirects. The hosted email template has not been changed; see the setup guide for optional configuration.

## 2026-12-21 — Account card alignment

- Moved Sign out and Open Studio to the right side of their respective cards. Narrow screens can wrap the action.
- JSX and CSS parsing passed.

## 2026-12-21 — Account inside Studio

- Added an inline account and saved-drafts panel to Studio. Sign in, sign out and open drafts without a new tab.
- Opening a saved draft prompts before replacing an active editor. Email confirmation returns to the Studio account panel.
- JSX and CSS parsed successfully and all 26 offline tests passed. Signed-in browser interaction remains to be verified.

## 2026-12-21 — Website sidebar and appearance

- Added a site-wide menu drawer with Account and Settings sections.
- Added dark/light appearance and four text sizes, stored in the current browser. Portfolio previews preserve their selected designs and print uses the default text scale.
- Moved Studio account actions into the drawer while retaining the active editor. Saved drafts open in the current tab.
- CSS and JSX checks, all 26 offline tests and the production build passed. Visual browser interaction remains to be verified.

## 2026-12-21 — Studio sign-in gate verified (signed out)

- Studio now requires a signed-in account server-side; signed-out visitors are redirected to `/?account=1&next=studio` with the account drawer open. `/account` redirects into the drawer, and `/api/resume` returns 401 when signed out.
- Restarted the dev server, which had been running since 20 Dec 22:40. The old process served pages without hydrating (HMR websocket handshake failed, 404 resource), so the Menu button did nothing. Fresh server started on `127.0.0.1:3000` with `npm run dev -- -H 127.0.0.1 -p 3000`.
- Headless Chromium (playwright-core) check passed 11/11: homepage dark/normal defaults, drawer opens on Settings, Light + Large apply (background and body font change), preferences persist across reload, Reset restores dark/normal, `/studio` gate opens the Account tab sign-in form, `/account` redirect, invalid login shows "Could not sign in. Check your email and password." and stays signed out, signed-out upload API returns 401.
- Signed-in flow (login, saved drafts list, opening a draft in place, replace-editor prompt, sign out) is still unverified. Supabase email confirmation is required (`mailer_autoconfirm` is false), so a confirmed test account is needed. Live AI, print output and every design/style still not individually inspected.
- Next task: verify the signed-in flow with a confirmed test account in the browser, then continue to public publishing. All 26 offline tests passed.

## 2026-12-21 — Studio entry link and sign-out drawer

- Fixed the "Open Portfolio Studio" link: it uses client-side navigation, so `SiteSidebar`'s mount-only URL check never ran. Added a Suspense-wrapped `useSearchParams` watcher (`SidebarRouteSync`) that opens the Account drawer whenever `?account=1` appears during navigation.
- Signing out now reopens the Account drawer (Sign in / Create account) instead of closing it, and lands on `/?account=1`.
- Headless Chromium checks passed 12/12, including a real click on "Open Portfolio Studio" from the homepage: lands on `/?account=1&next=studio`, drawer open on Account tab with both Sign in and Create account buttons.
- All 26 offline tests, the production build and `npm run check:studio` passed. Dev server restarted on `127.0.0.1:3000` after the build.
- Still unverified: signing out inside a real signed-in session (no test credentials in `.env.local` yet), signed-in drafts flow, live AI, print output.

## 2026-12-21 — Login-first entry, editor after sign-in

- `/` is now a direct login / sign-up page (`components/LoginLanding.js`, `app/login.css`) instead of the sample portfolio. It is dynamic: an already signed-in visitor is redirected to `/studio`; the account panel is visible directly, with no floating menu on `/`.
- Signing in from `/` opens `/studio` (the portfolio editor). Signing in from the drawer on any other page also goes to `/studio`. Signing out sends the user to `/` (the login page).
- `/studio` and `/account` signed-out redirects now go to `/`; confirmation failure goes to `/?confirmation=failed`; auth callback/confirm successes go to `/studio`.
- The sample template moved from `/` (and `/about`, `/projects`, `/projects/[slug]`, `/contact`) to `/sample`, `/sample/about`, `/sample/projects`, `/sample/projects/[slug]`, `/sample/contact`. `SamplePortfolio` now passes `basePath="/sample"` so sample navigation stays inside `/sample`. `scripts/check-template.cjs` checks the `/sample` routes; `scripts/check-studio.mjs` expects the `/` redirect.
- Headless Chromium login-first checks passed 14/14: login/signup form directly on `/`, no sample or menu trigger on `/`, `/account` and `/studio` signed-out redirects to `/`, confirmation-failed message, invalid login error, `/sample` routes and nav links, sample project detail and contact pages, drawer menu still available on sample pages.
- All 26 offline tests, the production build, `check-template --http` (7 pages + 404) and `check:studio` passed. Dev server restarted on `127.0.0.1:3000`.
- Still unverified: a real signed-in login redirecting to `/studio`, saved drafts flow, sign-out from a live session, live AI, print output.

## 2026-12-21 — Signed-in flow verified with real account

- User supplied a confirmed Supabase test account; `PORTFOLIOFORGE_TEST_EMAIL` and `PORTFOLIOFORGE_TEST_PASSWORD` were appended to `.env.local` (git-ignored via `.env*`). Values are not recorded in logs.
- Headless Chromium signed-in check passed 11/11: sign in on `/` opens `/studio`; signed-in `/` redirects to `/studio`; "Try fictional example" → "Edit information" → edit Full name → "Save private draft" reports "Draft saved to your account." with `?draft=<id>`; drawer "Account / drafts" shows the email and the draft; "Open draft" while editing shows the replace-editor warning; "Replace editor contents" loads the draft in place with the saved edit and `?draft=<id>` (no `account` param); re-save updates the single row instead of duplicating; "Sign out" returns to `/` with the login form and no menu button; the old `/studio?draft=<id>` link redirects to login after sign-out; the draft row returns 401 with only the public key.
- `node --env-file=.env.local scripts/check-studio.mjs` passed with credentials: Studio gate, PDF/DOCX uploads, cross-origin rejection and disabled AI. (`npm run check:studio` alone skips the signed-in part unless `PORTFOLIOFORGE_TEST_*` are in the process env, and it also needs `NEXT_PUBLIC_SUPABASE_*` in the process env — use `node --env-file=.env.local scripts/check-studio.mjs`.)
- Test draft was deleted from the account afterwards; no leftover data.
- Not yet verified: live AI mode (needs OpenAI key), print/PDF output, every template/design and image-animation option, browser-side visual polish of the login page on mobile widths beyond CSS review.
- Next task: public publishing, or continue polishing the studio workflow.

## 2026-12-21 — Preview résumé / portfolio blank-screen fix

- Reported: clicking "Preview résumé →" or "Preview portfolio →" appeared to do nothing. Root cause: the preview branch in `components/PortfolioStudio.js` wrapped the shared `accountHeader` in `<div className="studio">`, and `app/studio/studio.css` gives `.studio` `min-height: 100vh`. That pushed the actual preview one full screen below the fold, so the user only saw the top bar and a blank dark area.
- Fix: the preview stage now wraps the header in `<header className="studio-preview-header">` (no full-height class) and both previews' Back buttons use a shared `backToReview()` that clears errors, returns to the edit stage and scrolls to top. Added `.studio-preview-header { color: var(--ink); }` to `app/studio/studio.css`.
- Headless Chromium check passed 4/4 (no console/page errors): Preview résumé shows the white résumé sheet at the top of the viewport (docTop=165 at 1280×900), Back to editing returns to the editor; Preview portfolio shows the portfolio toolbar and hero at the top (barTop=76, heroTop=302), Back to review returns to the editor at the top.
- Re-ran 26 offline tests, production build, `node scripts/check-template.cjs --http` and `node --env-file=.env.local scripts/check-studio.mjs`: all passed. Dev server restarted on `127.0.0.1:3000`.

## 2026-12-21 — Photo colour option (black & white / full colour)

- Added a **Photo colour** control in the Studio **Portfolio photo** panel with two pressed-state buttons: **Black & white** (default, matches the template) and **Full colour**. The chosen colour treatment affects the portfolio portrait in the photo picker preview, the Image animations demo, the live preview and the final portfolio preview; the project images are unchanged.
- Data flow: `presentation.photoColor` (default `"bw"`) → `presentDraft` adds `photo_color` → `templates/editorial-001` `Home` renders `<div className="portrait-image" data-photo-color="…">` → `app/dark-portfolio.css` drops the grayscale filter when `data-photo-color="color"`. Saved-draft validation in `lib/supabase/draft-format.mjs` whitelists `photoColor` (`"bw"` / `"color"`, invalid values fall back to `"bw"`). Old saved drafts without the field default to black & white. The `/sample` portfolio keeps the default black & white portrait.
- Other files: `components/PortfolioStudio.js` (control + picker preview), `components/ImageAnimationControls.js` (demo preview + `photoColor` prop), `app/studio/workflow.css` (`.photo-color-control`), `docs/portfolio-studio.md` (Portraits and motion section).
- Verification: `npm test` 27/27 passed (new tests for the default/normalization and draft round-trip/bounds). Headless Chromium check passed 10/10 with no console/page errors: default B&W in live preview, picker preview and animation demo; switching to Full colour updates all three; Preview portfolio shows `filter: none` for colour; draft saved with colour reopens with Full colour selected and colour live preview; switching back to B&W updates live and final preview; `/sample` stays B&W. Test draft was deleted afterwards.
- Production build, `check-template --http` and signed-in `check-studio` passed. Dev server restarted on `127.0.0.1:3000`. Not verified: visual check on a real phone width, publishing flow (not built yet).

## 2026-12-21 - Structural layout templates (4 new layouts)

- Replaced the single-layout setup with real structural templates. The studio layout picker and `AppearanceControls` "Portfolio layout" select now switch the rendered layout component, not just colours. Layout ID lives in `presentation.portfolioLayout` (default `editorial-001`), validated by `portfolioLayoutId` in `lib/presentation.mjs`, whitelisted in `lib/supabase/draft-format.mjs`, and persisted with saved drafts.
- New templates under `templates/` (all `"use client"`, same exported API as `editorial-001`, bound only to the parsed portfolio schema with fallbacks):
  - `split-sidebar`: sticky 35% left sidebar (portrait, name, role, bio, numbered section nav with IntersectionObserver scroll-spy, bottom contact/social icons) + scrollable right pane (About, Experience, tech-filterable project cards, case-study view). Collapses below 900px to a top header with a sticky horizontal jump nav.
  - `bento-grid`: centred floating pill navbar (frosted backdrop after 40px scroll), modular rounded-card grid (headline + CTA, portrait, dark count-up metrics/skills card, asymmetric project row), diagonal wave reveal.
  - `poster-checkerboard`: minimal top bar with `MENU` pill opening a full-screen overlay (Esc closes), oversized condensed display hero that scrubs horizontally on scroll, framed monochrome portrait with pixel/parallax motion, alternating media/text checkerboard project rows.
  - `editorial-strip`: thin vertical left rail (hamburger + slide-out index drawer, rotated `INDEX 2026` label, bottom icons), asymmetric hero with line-by-line clip reveal and parallax photo, numbered horizontal scroll-snap project strip with arrows when there are more than 3 projects.
- Shared helpers in `templates/shared.js` (`scrollToId`, `contactActions`, `ProjectMedia`, `ProjectGlyph`, `Icon`, `useStickyFit` to keep sticky sidebars inside the viewport below the studio header). All motion respects `prefers-reduced-motion: reduce`.
- Gallery: `TemplateGallery` now shows a "Portfolio layouts" library (5 layout cards with CSS sketch thumbs) before the 7 colour themes and 15 visual design styles. Design styles remain pure visual presets and apply cleanly on any layout (verified with Cyberpunk on Bento).
- Styling lives in new `app/templates.css` (imported in `app/layout.js`), scoped under `.portfolio-theme[data-portfolio-layout="..."]`.
- Added `app/icon.svg` (Next app icon) which removes the favicon 404 console noise.
- Verification: `npm test` 28/28. Headless Chromium layout suite passed 31/31 (each layout has distinct desktop geometry, own DOM in live + full preview, no horizontal overflow at 1440x900 or 390x844, draft save/reopen restores layout, style on top of layout). Interaction suite passed all checks: scroll-spy, tech filter, case-study open/back, count-up, 84px anchored scroll offset, contact focus, display scrub, overlay/drawer open + Esc close, hero reveal, snap strip, mobile clipping detector, no console errors. Production build, `check-template --http` and signed-in `check-studio` passed. Dev server restarted on `127.0.0.1:3000`.
- Not verified: every one of the 15 design styles on each of the 4 new layouts, real phone hardware, live AI extraction, print/PDF.

## 2026-12-21 - Poster Checkerboard restyled to the supplied GIF reference

- The user supplied a GIF reference (`Gemini_Generated_Gif_...gif`, 640x360) and asked for the same animation and colour combo. It shows a near-black background, off-white condensed uppercase display type, a rectangular black-and-white portrait in a thin off-white frame, tiny mono labels, an acid-lime solid pill CTA plus a dark outlined CTA, a white round `MENU` pill, and checkerboard project rows with a lime highlight strip behind the first word of each project title.
- `poster-checkerboard` now matches that look: signature palette scoped to `[data-portfolio-layout="poster-checkerboard"][data-theme="cobalt"][data-design-style="template"]` (paper `#090a0a`, ink `#f2f2ec`, accent `#c8f53e`, subtle `#2a2d26` lines). Any other colour theme or visual design style still overrides it.
- Markup/CSS changes in `templates/poster-checkerboard/index.js` and `app/templates.css`: hero shows `PORTFOLIO` + full name as two condensed lines with the framed portrait card overlapping on the right, mono bio/skills under the portrait, lime `GET IN TOUCH` pill + outlined `VIEW WORK` button; overlay adds a Home link and hover accent is lime; project titles use the lime highlight on the first word; outlined lime row numbers.
- Kept the motion: horizontal scroll-scrub on the display lines, pixel/parallax portrait load, checkerboard rows sliding in from opposite sides with an 80ms media/text delay, overlay open/close with Esc, reduced-motion fallbacks.
- Checks: interaction suite passes including palette, display/portrait overlap, alternating rows + highlighted title, scrub, menu/Esc, CTAs, back/All work/Home, mobile overflow at 390x844.
## 2026-12-21 - Out-of-the-box portfolio now uses the reference look (Poster Acid default)

- Request: if the user does not select a template (layout) or colour theme, the default portfolio should have the same colour contrast as the supplied reference GIF.
- Added a new first colour theme **Poster Acid** (`poster`) to `templates.portfolio` in `lib/presentation.mjs`: near-black `#090a0a` background, off-white `#f2f2ec` ink, muted `#a3a59e`, `#2a2d26` lines and acid-lime `#c8f53e` accent. It is the default when no colour theme has been chosen; the other seven themes (Cobalt Studio, Editorial Paper, Red Signal, Aurora Grid, Mono Index, Sunset Studio, Gallery Frame) are unchanged and still override it.
- Default structural layout is now `poster-checkerboard` (`defaultPortfolioLayout`; `portfolioLayoutId` and `PortfolioMotion`/`TemplateGallery` fallbacks updated; layout list starts with Poster Checkerboard). `defaultPresentation().portfolioLayout` and saved drafts with an invalid/unknown layout fall back to it.
- The palette applies to every layout when no colour theme is picked: `app/presentation.css` has the `.portfolio-theme[data-theme="poster"]` palette plus overrides for Editorial / 001 hardcoded colours (brand mark, portrait frame, art blocks, wave field, project visuals, wordmark/status dots, eyebrows). The old Poster-only cobalt-scoped signature rule was removed from `app/templates.css`. Choosing another colour theme or any of the 15 visual design styles still overrides it (design-styles.css specificity).
- Other polish: gallery thumbnails for the new theme (`.template-poster` in `app/studio/workflow.css`), layout sketch for Poster Checkerboard recoloured to lime/off-white, Bento metrics "＋" accent switched from purple to lime, poster portrait fallback neutral dark.
- `/sample` deliberately stays on the original Cobalt Studio look: `SamplePortfolio` now passes `theme="cobalt"` and `presentation={{ portfolioLayout: "editorial-001" }}` explicitly (it previously relied on defaults).
- Docs: `docs/portfolio-studio.md` updated (8 colour themes, 5 layouts, default look, `/sample` note).
- Tests: `tests/presentation.test.mjs` (8 themes, default theme `poster`, default layout `poster-checkerboard`, fallback, poster CSS palette tokens) and `tests/supabase-drafts.test.mjs` (invalid layout falls back to poster-checkerboard, `poster` theme round-trips) updated. `npm test` 29/29.
- Headless Chromium: new mint check 14/14 — gallery preselects Poster Checkerboard + Poster Acid, 15 styles unselected; default live preview `data-theme="poster"`, `data-portfolio-layout="poster-checkerboard"`, `--accent: #c8f53e`, bg `rgb(9,10,10)`, ink `#f2f2ec`; lime solid CTA; all 5 layouts inherit the palette when no theme is picked; Editorial Paper overrides it (light bg, red accent); Cyberpunk style overrides it (`#53f4e2`); Template default restores it; full preview 1440x900 and 390x844 use the default look with no horizontal overflow; `/sample` keeps cobalt `#91afff` + editorial-001. Re-ran layout suite 32/32 and interaction suite 56/56 against the new defaults, no browser errors. Screenshots reviewed for gallery (layouts + themes) and all 5 layouts under the default palette.
- Production build, `check-template --http` and signed-in `check-studio` passed; dev server restarted on `127.0.0.1:3000`.
- Not verified: every one of the 8 themes x 5 layouts x 15 styles combination (spot checks only), real phone hardware, live AI, print/PDF.

## 2026-12-21 - Restored structural template modules and layout hook

- Recreated the four missing template modules (`templates/split-sidebar/index.js`, `templates/bento-grid/index.js`, `templates/poster-checkerboard/index.js`, `templates/editorial-strip/index.js`) matching the existing CSS classes and breakpoints in `app/templates.css`.
- Registered all five layouts (`editorial-001`, `split-sidebar`, `bento-grid`, `poster-checkerboard`, `editorial-strip`) in `templates/index.js` with `poster-checkerboard` as the default fallback.
- Added `data-portfolio-layout={portfolioLayoutId(presentation.portfolioLayout)}` to `components/PortfolioMotion.js` so layout-scoped CSS rules apply cleanly.
- Verification: `npm test` passed 29/29. `npm run build` could not complete inside the sandboxed runner (`EPERM` on `.env.local` and timeout), so a local `npm run build` / `npm run dev` visual check is still needed.

## 2026-12-21 - Flagship luxury layouts and layout-exclusive colour themes

- Added three flagship structural templates under `templates/` with distinct spatial systems and advanced motion (all respecting `prefers-reduced-motion: reduce`):
  - `obsidian-monolith`: floating glass topbar, split serif display scrubbing horizontally on scroll around a centered rim-lit glass portrait with coordinate badges, pause-on-hover infinite marquee ticker, and widescreen exhibition cards with frosted-glass caption overlays and glare sweep.
  - `atelier-gallery`: warm stone architectural canvas, animated vertical hairline column grid, italic serif clip-path reveal overlapping an offset portrait, dual-speed staggered museum exhibition grid with watermark index numbers and vertical margin captions, and floating dark bottom dock.
  - `kinetic-blueprint`: precision micro-grid, telemetry topbar, interactive `CMD+K` / `Ctrl+K` quick-jump command palette modal, corner-bracketed glass portrait frame with scanning highlight line, scroll-linked timeline progress rail, and 3D mouse-tracking perspective-tilt project slabs.
- Added 9 layout-exclusive colour themes (`layoutThemes` in `lib/presentation.mjs`, 3 per flagship layout with the first as each layout's default) and updated `TemplateGallery` to auto-select the layout's default theme and show an "Exclusive to {Layout}" swatch row.
- Updated `templates/index.js`, `app/flagship-layouts.css` (imported in `app/layout.js`), `lib/supabase/draft-format.mjs` (whitelisted exclusive themes via `allPortfolioThemeIds`), and `tests/presentation.test.mjs`.
- Added a behind-the-portrait headline reveal in `obsidian-monolith` (`om-emerge-wrap` / `om-from-behind-left` / `om-from-behind-right`) so both name lines slide outward from behind the centered portrait on load while keeping continuous scroll-scrub intact.

## 2026-12-21 - Royal god-mode layouts (Imperial Sovereign & Celestial Throne)

- Refined `obsidian-monolith` hero into a 3-column staggered lockup (first name raised left, last name lowered right, larger serif scale, half-letter overlap behind portrait edges, `8000ms` always-visible in-to-out reveal, `Replay reveal` button, `data-force-motion` override for Studio live preview).
- Added two maximum-animation royal templates with dedicated exclusive themes (`app/royal-layouts.css`, imported in `app/layout.js`):
  - `imperial-sovereign` (themes: `imperial-gold`, `imperial-crimson`, `imperial-emerald`): Palatino classical serif, golden scroll progress bar, floating embers, scroll-rotating royal seal & crest, breathing gold portrait arch aura, click-anywhere gold shockwave ripples, shimmering CTA buttons, 3D hover tilt/sheen cards, animated drawer, and `Replay Royal Entrance` button.
  - `celestial-throne` (themes: `celestial-astral`, `celestial-amethyst`, `celestial-solar`): Didot editorial serif, drifting aurora backdrop, twinkling starfield, counter-rotating scroll-linked orbital rings, spinning conic-gradient circular portrait halo, right-edge constellation progress rail, click-anywhere astral bursts, mouse-tracking 3D tilt/spotlight cards, and `Replay Ascent` button.

## 2026-12-21 - Executive high-IQ layouts (Research Dossier & Carbon Index)

- Kept all 10 existing layouts untouched (including `imperial-sovereign` and `celestial-throne`).
- Added two professional, intellectual flagship templates with dedicated exclusive themes (`app/executive-layouts.css`, imported in `app/layout.js`):
  - `research-dossier` (themes: `dossier-alabaster`, `dossier-graphite`, `dossier-parchment`): Swiss hairline editorial monograph grid, high-contrast serif display name, monochrome portrait with corner coordinate ticks, live right-edge vertical scroll progress rail, count-up profile metrics, expandable dossier rows with inline monograph preview, ink-invert sweep buttons, and `↻ REPLAY` button.
  - `carbon-index` (themes: `carbon-signal`, `carbon-ledger`, `carbon-titanium`): matte architectural bento with 1px translucent borders, tight-tracked Swiss sans hero, monochrome portrait, floating `CMD+K` / `Ctrl+K` quick-jump command palette (`Esc` closes), cursor-following radial border spotlight on every card, rectangular focus pulse on click, scroll-scrubbed index counter (`01`–`04`), slide-over specification drawer, and `↻` replay button.
- Updated `templates/index.js`, `lib/presentation.mjs`, `components/TemplateGallery.js` (thumbnail sketches), and `tests/presentation.test.mjs` (12 layouts).
- Verification: `npm test` passed 29/29. `npm run build` still needs to be run locally because `.env.local` is blocked in the sandbox runner.

## 2026-12-21 - Global PortfolioForge loading animation & unmount guards

- Added `components/ForgeLoader.js` and `app/forge-loader.css` (mounted in `app/layout.js`) so clicking the `PortfolioForge.` brand link or any internal route shows a matte blurred overlay, top lime/white sweep bar, pulsing wordmark dot, and smooth fade-out. Auto-dismisses on route change or after 950ms (so signed-in redirects back to `/studio` never hang) and includes `mountedRef`/`visibleRef` guards.
- Added `app/loading.js` and `app/studio/loading.js` using the same loader style for App Router transitions.
- Guarded async state updates on unmount in `components/StudioAccountPanel.js`, `templates/research-dossier/index.js` (`CountStat` RAF loop), `templates/imperial-sovereign/index.js`, and `templates/celestial-throne/index.js` (timer ref cleanup).
## 2026-12-22 - Login page: Create account button always visible

- Problem: `/` could show "Account unavailable. Retry" with no Sign in / Create account buttons whenever the account check had not resolved yet or failed (the pre-hydration HTML rendered the fallback instead of the form). The user could not find the Create account button.
- Fix in `components/StudioAccountPanel.js`: the auth form (Email, Password, **Sign in**, **Create account**) is now rendered immediately (SSR + before the account check finishes) and also when the account check fails ("Could not load your account. You can still sign in or create an account below."). Account check uses its own `checking` state so it no longer disables the form; failures/timeouts no longer hide it.
- Buttons stay disabled until React hydrates (`ready` state) so a click before hydration cannot trigger a native GET form submit that would put the password in the URL.
- Signed-in state in the site sidebar Account panel now shows both **Create another account** (signs out, closes the sidebar and returns to `/` with the form) and **Sign out**; `signOut(reason)` and `onSignedOut(reason)` support this. `.studio-account-actions` styles added in `app/studio/account-panel.css`.
- Verified with headless Chromium: login page probe 6/6 - form visible right away with both buttons enabled after hydration, form still visible when server actions are aborted with the error message, Create account submits sign-up intent and shows the response without any URL navigation, Sign in opens `/studio`, signed-in `/` redirects to `/studio`, zero console errors. Sidebar probe: signed-in Account panel lists "Create another account", "Sign out", "Open draft"; switching account lands on `/` with Sign in + Create account. Screenshots reviewed (normal + failed-check fallback).
- `npm test` 29/29, `check-template.cjs --http` passed, signed-in `check-studio.mjs` passed. Dev server still on http://127.0.0.1:3000 (production build not re-run for this client-only change).

## 2026-12-22 - Layout audit, universal default animations, Bento Grid upgrade & preview GIFs

- Audited all 12 portfolio templates: verified all 7 required exports on every layout (`projectSlug`, `PortfolioShell`, `Home`, `About`, `Projects`, `ProjectDetail`, `Contact`).
- Fixed `prefers-reduced-motion` suppressing scroll reveals in Studio live preview by forwarding `allowReducedMotion: true` from `components/LiveDraftPreview.js` to `components/PortfolioMotion.js` and emitting `data-force-motion="true"`.
- Added `app/layout-animations.css` (imported in `app/layout.js`) providing default hero/portrait entrances, unified `[data-reveal-state]` scroll reveals, hover lifts, and subtle press feedback across all 12 layouts while preserving signature motion and respecting reduced motion for normal visitors. Added `data-reveal=""` to `research-dossier` (`#rd-record`) and `carbon-index` (`#ci-stack`, `#ci-contact`).
- Upgraded `templates/bento-grid/index.js` + `app/layout-animations.css` to match the animated Bento Grid preview: diagonal wave stagger (`--bg-wave-delay`), floating frosted-glass pill navbar settling on load/scroll, `↻` replay pill button, ticking `CountUp` numbers with unmount/force-motion guards, and hover lift with diagonal sheen sweep.
- Generated the remaining 2 animated mockup preview GIFs (**Bento Grid** and **Editorial Strip**).
- Verification: `npm test` passed 29/29. `npm run build` still needs to be run locally because `.env.local` is blocked in the sandbox runner.

## 2026-12-22 - Editorial Strip upgrade & universal scroll + click animations (all 12 layouts)

- Upgraded `templates/editorial-strip/index.js` + `app/layout-animations.css`: line-by-line `clip-path` hero reveal (`esClipReveal`), scroll-linked portrait parallax (`--es-parallax`), hairline rule draw (`esLineDraw`), sideways strip glide (`esStripIn`), `↻` replay button, and `data-reveal=""` sections.
- Upgraded `components/PortfolioMotion.js` + `app/layout-animations.css` with unified motion across all 12 layouts:
  - Fixed top hairline scroll-progress bar (`.pm-scroll-progress`) driven by `requestAnimationFrame` (`--pm-scroll-progress` / `--pm-scroll-y`).
  - Auto-discovered staggered scroll reveals across cards, rows, slabs, dossiers, and sections (wave stagger `(index % 6) * 55ms`, hero content immediately visible, `data-force-motion="true"` support for Studio live preview).
  - Global accent-tinted tactile click ripple layer (`.pm-ripple-layer` / `.pm-click-ripple`) expanding from the exact pointer position on every click (slightly larger on interactive controls; skipped on `imperial-sovereign` and `celestial-throne` so they keep their own shockwaves/bursts). Cleaned up timers and DOM nodes on unmount.
  - Spring press feedback (`scale(0.975)`) and smooth transitions across all links and buttons.
- Verification: `npm test` passed 29/29.

## 2026-12-22 - Studio Device Preview toggle, mobile 390px polish & Next config fix

- Added **Desktop / Tablet / Mobile** segmented viewport toggle inside `components/LiveDraftPreview.js` + `app/studio/workflow.css` (smoothly frames preview to `100%`, `768px`, or `390px`).
- Added comprehensive responsive & mobile (`<= 640px` and `.live-preview-canvas[data-device="mobile"]`) polish rules in `app/layout-animations.css` covering all 12 layouts: single-column hero/grid stacking, overflow clipping, hidden cramped desktop navs/rails/constellation bars, clean `obsidian-monolith` mobile lockup, and comfortable padding.
- Silenced the `Next.js ignored package-lock.json` warning by setting `outputFileTracingRoot: process.cwd()` in `next.config.mjs`.
- Verification: `npm test` passed 29/29.

## 2026-12-22 - Direct one-click résumé PDF download

- Added zero-dependency ATS-friendly vector PDF generator in `lib/resume-pdf.mjs` (A4 multi-page, Helvetica/Helvetica-Bold, respects section order, hidden sections, custom titles, theme/custom accent colour, email/link visibility, and safe character sanitization).
- Added one-click **Download PDF ↓** button alongside **Print** in `components/ResumeResult.js`.
- Added `tests/resume-pdf.test.mjs` verifying PDF 1.4 header, EOF, xref table, candidate name, and safe filename generation.
- Verification: `tests/resume-pdf.test.mjs` 1/1 passed, `npm test` 29/29 passed.

## 2026-12-22 - Glassmorphism & visual-style support in direct PDF downloads

- Upgraded `lib/resume-pdf.mjs` from a plain-white ATS-only layout to a card-based PDF 1.4 renderer supporting `presentation.designStyle` (`glassmorphism`, `neumorphism`, `claymorphism`, `brutalism`, `neo-brutalism`, `cyberpunk`) via PDF `ExtGState` alpha transparency (`A16`–`A90`), rounded translucent frosted cards, ambient glow orbs, and multi-page backdrop redraws while keeping all text selectable and ATS-readable.
- Added a dedicated Glassmorphism test in `tests/resume-pdf.test.mjs` verifying `/ExtGState`, alpha operators (`/A16 gs`, `/A65 gs`), and selectable candidate text.
- Verification: `tests/resume-pdf.test.mjs` 2/2 passed, `npm test` 29/29 passed.

## 2026-12-22 - All 15 visual styles supported in direct PDF downloads

- Added the remaining 9 visual styles to `DESIGN_PDF_STYLES` in `lib/resume-pdf.mjs` matching `app/design-styles.css` tokens (`minimalism`, `maximalism`, `skeuomorphism`, `flat`, `material`, `bento`, `y2k`, `retro`, `editorial`), including gradient orbs for `maximalism`, `skeuomorphism`, and `y2k`.
- Added a test in `tests/resume-pdf.test.mjs` verifying all 15 visual design styles emit valid PDF 1.4 documents with full-page backdrops and selectable text.
- Verification: `tests/resume-pdf.test.mjs` 3/3 passed, `npm test` 29/29 passed.

## 2026-12-22 - Supabase schema & helper prep for expiring public links (/p/[slug])

- Added `supabase/migrations/20261222151500_public_portfolio_links.sql` following existing RLS conventions: owner CRUD policies, anon column-scoped read policy for published non-expired links only, `plan_status` (`trial`, `active`, `expired`, `cancelled`), default 15-day `expires_at`, and `renewal_provider` (`razorpay` / `upi`) + `last_payment_ref` fields.
- Added `lib/public-links.mjs` with slug normalization/validation, 15-day expiry calculation, live/expired/unpublished status evaluator, `/p/[slug]` path helper, and Razorpay/UPI renewal order stub (`buildRenewalOrderStub`).
- Added `tests/public-links.test.mjs` covering slug validation, expiry checks, and renewal stub bounds.
- Verification: `tests/public-links.test.mjs` + `tests/resume-pdf.test.mjs` 6/6 passed, `npm test` 29/29 passed.

## 2026-12-22 - Unified npm test suite & Glassmorphism PDF spot-check

- Added `tests/resume-pdf.test.mjs` and `tests/public-links.test.mjs` into the `npm test` script in `package.json`.
- Generated and structurally verified a Glassmorphism PDF from `data/demo-draft.json` (`8,727` bytes, `1` page, `4` ambient orbs, `5` translucent frosted cards, `5` borders, valid `%PDF-1.4` header and `%%EOF`).
- Verification: `npm test` passed **35/35**.

## 2026-12-22 - PDF layout fidelity upgrade (clickable links, Type1 fonts, minimalism dividers)

- Upgraded `lib/resume-pdf.mjs` with clickable PDF `/Subtype /Link` URI annotations (project GitHub/live URLs + header `mailto:`), style-matched Type1 fonts (`Times-Roman`/`Times-Bold` for `editorial`, `Courier-Bold` headings for `cyberpunk`), and bottom-rule-only dividers for `minimalism`.
- Added test coverage in `tests/resume-pdf.test.mjs` verifying link annotations, serif fonts on `editorial`, and mono headings on `cyberpunk`.
- Verification: `npm test` passed **36/36**.

## 2026-12-22 - Mobile 390px polish sweep across all 12 layouts

- Brought `.live-preview-canvas[data-device="mobile"]` into full parity with `@media (max-width: 640px)` in `app/layout-animations.css` across all 12 layouts: stacked `es-hero`, `pc-row`, `ss-shell`, `rd-ledger-row`; hid cramped `es-rail`, `bg-talk`, `cel-constellation`, `rd-status`, and `rd-row-meta`; reset `rd-col` borders and stacked `rd-footer`; fixed `ci-drawer` width, `ag-dock` horizontal scroll, and `bg-nav-links` gap.
- Replaced `vw`-scaled headline sizes inside Studio's `390px` Mobile frame with fixed safe sizes and added `overflow-wrap: anywhere` on long display headings in both modes to prevent horizontal overflow.
- Verification: `npm test` passed **36/36**.

## 2026-12-22 - Studio live-preview ergonomics

- Tuned `app/studio/workflow.css` so `.studio-wrap:has(.editor-workspace)` widens to `1380px` (`1fr : 1.05fr` split) giving Tablet/Desktop live previews more breathing room.
- Made `.live-draft-preview` a sticky flex column (`top: 16px`, `max-height: calc(100vh - 32px)`) with a pinned translucent toolbar, hairline divider, subtle elevation, `overscroll-behavior: contain`, thin scrollbar styling, and crisp `:focus-visible` outlines on the device toggle.
- Raised narrow-screen preview height slightly (`min-height: 220px`, `max-height: 38vh`) for easier mobile/tablet editing.
- Verification: `npm test` passed **36/36**.

## 2026-12-22 - Template gallery card polish

- Added `01`–`12` index numbers and frosted `N themes` pill badges on layout cards that include exclusive colour themes in `components/TemplateGallery.js`.
- Polished `.template-card` and `.layout-card` in `app/studio/workflow.css` with consistent card heights, smooth hover lift (`translateY(-4px)` + shadow), and crisp `:focus-visible` keyboard outlines.
- Verification: `npm test` passed **36/36**.

## 2026-12-22 - Default public link expiry changed from 15 days to 6 months

- Updated `supabase/migrations/20261222151500_public_portfolio_links.sql` default `expires_at` from `interval '15 days'` to `interval '6 months'`.
- Updated `DEFAULT_TRIAL_DAYS` in `lib/public-links.mjs` from `15` to `180` (~6 months) and adjusted `tests/public-links.test.mjs`, `README.md`, and `updates/NEXT-PROMPT.md` to match.
- Verification: `npm test` passed **36/36**.

## 2026-12-23 - Live 6-month expiring public portfolio link (/p/[slug]) & Studio Publish panel

- Added `lib/supabase/public-links-client.js` (browser CRUD: `getPublicLinkForDraft`, `publishDraftLink` preserving active expiry or starting a fresh 6-month window, `unpublishDraftLink`, duplicate-slug handling).
- Added `components/PublicPortfolioView.js` and server route `app/p/[slug]/page.js` (`force-dynamic`) enforcing 6-month expiry with clean status cards for missing, private/unpublished, expired, and live portfolios. Falls back gracefully if `SUPABASE_SERVICE_ROLE_KEY` is not configured yet.
- Added `components/PublishPortfolioPanel.js` + `.publish-*` styles in `app/studio/workflow.css`, wired into `components/PortfolioStudio.js` (`saveCurrentDraft` now returns the saved draft ID so publishing auto-saves first when needed).
- Added `app/api/public-links/renew/route.js` returning `buildRenewalOrderStub` (`501`) ready for live Razorpay/UPI checkout & webhook verification.
- Verification: `npm test` passed **36/36**.

## 2026-12-23 - Menu "Live links" tab for deployed portfolios

- Added `listMyPublicLinks()` in `lib/supabase/public-links-client.js` to fetch all published/expired/private portfolio links owned by the signed-in user.
- Added `components/DeployedLinksPanel.js` + `.deployed-*` styles in `app/studio/account-panel.css`, listing every deployed `/p/[slug]` link with status badge (`Live · Xd` / `Expired` / `Private`), expiry date, and **Open ↗**, **Copy**, and **Edit** buttons.
- Wired the new **Live links** tab directly into the Menu drawer in `components/SiteSidebar.js`.
- Verification: `npm test` passed **36/36**.

## 2026-12-23 - Live link Delete button, SUPABASE_SECRET_KEY fallback, & Carbon Index Ctrl/Cmd+K

- Added `deletePublicLink(linkId)` in `lib/supabase/public-links-client.js`, a red **Delete** button (with `window.confirm` guard so saved Studio drafts stay safe) in `components/DeployedLinksPanel.js`, and danger styling in `app/studio/account-panel.css`.
- Updated `app/p/[slug]/page.js` to accept both `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_SECRET_KEY` (and `SUPABASE_URL`), and to display real Supabase query errors separately from 404s.
- Updated the Carbon Index command pill label in `templates/carbon-index/index.js` from `CMD+K` to `Ctrl / Cmd + K` (listener already handled both `metaKey` and `ctrlKey`).
- Verification: `npm test` passed **36/36**.
## 2026-12-24 - Verified view counter on /p/[slug] + Live links (commit 71f966c) and docs sync

- Confirmed the user's last commit `71f966c` is in place and the `20261224004000_public_link_views.sql` migration has been applied to Supabase (`public_portfolio_links.view_count` / `last_viewed_at` queryable; 0 existing rows before the check).
- End-to-end headless Chromium verification 8/8 (`pf-views-check.cjs`): Studio Publish panel creates `/p/qa-views-...` with `view_count 0` and `Live · 180d left`; anonymous visitor opening `/p/<slug>` renders the Poster Checkerboard portfolio and increments `view_count` to 1 with `last_viewed_at`; two more visits → 3; Menu → Live links card shows `Live · 180d`, `3 views · Last viewed 24 Dec · Expires 22 Jun 2027`, with Open / Copy / Edit / Delete; after **Unpublish**, `/p/<slug>` shows the Private status card and the count stays at 3 (private/expired pages never call the increment RPC). No visitor or studio console errors. Test link and auto-saved draft deleted; screenshots reviewed (`pf-views-live-links.png`, `pf-views-public.png`, `pf-views-published.png`).
- `npm test` 40/40 passed.
- Dev server HMR websocket was failing (pages reloaded mid-check); killed the old `next dev` tree and restarted `npm run dev -- -H 127.0.0.1 -p 3000` (now healthy).
- Docs synced with reality: `README.md` (live links + view counter highlight, Supabase bullet, roadmap checkboxes, ATS/legal items), `docs/portfolio-studio.md` (new "Publishing a live link" section covering expiry, status cards, service key requirement, Menu → Live links, view counter semantics; layout list updated from 5 to 12), `updates/NEXT-PROMPT.md` rewritten for the 2026-12-24 state.
- Known untracked junk: `Microsoft/` (PowerShell ModuleAnalysisCache) in the repo root; do not commit. `.env.example` still modified/uncommitted.

## 2026-12-24 - Editorial landing page, scroll choreography, Artfolio-inspired upgrades & clean build

- **Editorial landing page (`9e458d8`, `6321b3a`)**: Built `app/landing.css`, updated `components/LoginLanding.js` and `app/page.js` with an above-the-fold split hero containing the real Sign in / Create account card (`#get-started`) and required consent checkbox, 4-item spec strip (`12`, `15`, `6 mo`, `Vector`), 3-step workflow (`01`–`03`), 2-column capabilities, ownership callout, and footer with `tataketan2009@gmail.com`. Scaled hero headline down to `clamp(2rem, 3.4vw, 3rem)` so the CTA sits comfortably above the fold. Signed-in `/` still redirects to `/studio`.
- **6-layout visual design preview gallery (`e6790fd`)**: Added miniature HTML/CSS previews on `/` using real layout names, descriptions, typography, and exact hex palettes from `lib/presentation.mjs` (Poster Checkerboard, Obsidian Monolith, Atelier Gallery, Kinetic Blueprint, Research Dossier, Carbon Index) with color swatches and responsive 3 → 2 → 1 grid.
- **Scroll choreography & 3D tilt cards (`97562e7`, `cdfc105`)**: Added `components/LandingMotion.js` (`ScrollProgressBar`, `ScrollRevealObserver`, `TiltPreviewCard`) with top scroll progress bar, hero parallax drift, animated count-up spec counters, staggered 3D card cascade with live pointer-tracked magnetic tilt and glare, scroll-drawn workflow timeline bar, opposing capability column reveals, and curtain-wipe callout. Removed the OS `prefers-reduced-motion` kill switch and added a capture-phase scroll listener + viewport safety sweep so animations fire reliably even when Windows Animation Effects are off.
- **Plain-text résumé paste tab (`238b3e3`)**: Added an **Upload PDF / DOCX** | **Paste résumé text** tab switcher in `components/PortfolioStudio.js` and `rawText` support (20–120,000 chars) in `lib/resume/upload.mjs`, reusing the same local and optional OpenAI extraction pipeline. Added unit test in `tests/studio.test.mjs`.
- **Interactive ATS before/after preview & studio fix hints (`f0766fe`)**: Added `LandingAtsDemo` on `/` with **Before (45) / After (100)** presets, live animated meter, and toggleable real-rubric fix checkboxes. Added a color-coded meter, prioritized **Top fixes to reach 100/100** box, and per-check point ratios in `components/PublishPortfolioPanel.js` + `app/studio/workflow.css`.
- **Plain PDF vs. PortfolioForge comparison block (`338c060`)**: Added a compact side-by-side comparison section on `/` highlighting that PortfolioForge gives users **both** a live `/p/your-name` link and a clickable, style-matched vector PDF from one draft.
- **Verification**: `npm test` passed **41/41** across 8 test files. `npm run build` exited cleanly with **code 0** (compiled in 16.2s, 16/16 static pages generated; only expected sandbox `EPERM` skipping `.env.local` read).
- **Next steps**: Push local `main` commits to GitHub (`git push origin main`), deploy to Vercel with env vars + Supabase Auth Redirect URLs (`/auth/callback`, `/auth/confirm`), and wire live Razorpay/UPI checkout in `app/api/public-links/renew/route.js`.

## 2026-12-24 - Motion polish, launch SEO/404 files & light-mode contrast fixes

- **Scroll-lit quote, strike-and-replace heading & auth error shake (`e7b366e`)**: Added `ScrollLitQuote` in `components/LandingMotion.js` (word-by-word scroll illumination on the ownership quote), animated strike-and-replace comparison heading (`Plain PDF → Live link + Vector PDF.`) in `components/LoginLanding.js` + `app/landing.css`, and a snappy `340ms` horizontal error shake (`@keyframes pf-error-shake`) on invalid auth/resend/draft-open actions in `components/StudioAccountPanel.js` + `app/studio/account-panel.css`. `npm test` passed **41/41**.
- **Production launch files (`79abdd2`)**: Added custom branded `app/not-found.js` (404 page), `app/robots.js` (`/robots.txt`), `app/sitemap.js` (`/sitemap.xml`), `app/opengraph-image.js` (`1200×630` social share card), and `metadataBase` in `app/layout.js` using `NEXT_PUBLIC_SITE_URL` with safe fallback. `npm run build` exited cleanly with **code 0** (`19/19` static pages generated).
- **Light-mode contrast fixes (`cf9f200`)**: Added `[data-site-theme="light"]` overrides in `app/studio/workflow.css` and `app/studio/account-panel.css` fixing dark backgrounds on `.style-card`, `.publish-slug-input`, and `.ats-jd-field textarea`, faint tracks/fills on `.ats-readiness`, `.ats-meter`, and `.deployed-link-card`, and low-contrast pastel badges/errors (switched to `#047857`, `#b45309`, `#be123c`).
- **Status**: Code-complete for initial launch. Push `main` to GitHub, deploy on Vercel with `.env.local` values + `NEXT_PUBLIC_SITE_URL`, and add live `/auth/callback` & `/auth/confirm` redirect URLs in Supabase.

## 2026-12-25 - Render deployment notes, pitch deck & comparative research paper

- **Live deployment & hosting review**: Confirmed PortfolioForge is live on Render (`https://portfolioforge-b1qz.onrender.com`) and documented Free (`$0/mo`, ₹0/mo, sleeps after idle) vs. Starter (`$7/mo`, ~₹650/mo, always on) compute plans in INR.
- **Pitch deck (`portfolioforge-pitch-deck.pptx`)**: Added the 13-slide keynote-style project pitch deck (`4,854,551` bytes) covering highlighted features, Artfolio comparison, tech stack, Render roadmap, and references.
- **Research paper (`Portfolioforge Research Paper.pdf`)**: Added the 6-page comparative research paper (`165,314` bytes) surveying 7 2024–2026 AI résumé/ATS papers alongside PortfolioForge v1 architecture, security/fairness considerations, and v1.1 evaluation roadmap.
- **Repo hygiene**: Excluded untracked `Microsoft/` (`PowerShell/ModuleAnalysisCache`) and modified `.env.example` from the commit.