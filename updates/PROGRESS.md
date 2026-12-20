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
