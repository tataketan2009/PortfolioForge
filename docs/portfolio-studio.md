# Portfolio Studio

## Try the flow

1. Run `npm install`, then `npm run dev` from the project folder.
2. Open http://127.0.0.1:3000 and sign in or create an account. After signing in, the editor opens at /studio. Sample templates are at /sample.
3. Choose **Try fictional example**, or upload a text-based PDF/DOCX up to 5 MB.
4. Select a résumé or portfolio website, then choose a visual template.
5. Edit the extracted fields while watching the live preview. Use the original-text panel to check the source. Choose whether to show email and profile links.
6. Confirm the details and open the final preview. Résumés can be printed or saved as PDF using the browser print dialog. Portfolio previews include navigation and project pages.

Without saving, the draft lives in the current tab and is lost on refresh. With Supabase configured, sign in through Account / drafts and select Save private draft in the editor. Open saved drafts from the account page. See [Supabase setup](supabase-setup.md). Files are processed in memory by the server and are not written to application storage. Local extraction uses common headings and patterns and can miss or misclassify information. Review all fields before use. Optional AI extraction can improve coverage.

## Publishing a live link

In the portfolio editor, the **Publish your portfolio** panel (below the live preview) turns the current portfolio into a public link at `/p/<slug>`:

- The custom link address defaults to your name and accepts 3–64 lowercase letters, numbers or hyphens. Publishing auto-saves the private draft first if needed.
- Links stay live for **6 months** from publishing. Republishing an already-live link keeps its existing expiry; publishing an expired or private link starts a fresh 6-month window.
- While a link is live you can **Copy link**, **Open ↗**, **Update public link** or **Unpublish** it. The **ATS & publish readiness** checklist inside the panel scores your draft (contact details, links, projects, experience, skills) and can match keywords from an optional pasted job description.
- Public rendering requires `SUPABASE_SERVICE_ROLE_KEY` (or `SUPABASE_SECRET_KEY`) on the server, plus the `public_portfolio_links`, public link views migrations applied in Supabase. Without them, `/p/<slug>` shows a setup/unavailable status card instead of crashing.
- Visitors to a live link see one of five states: the rendered portfolio (using the saved layout, theme, style, photos and motion), *Private*, *Expired*, *Not found* or a setup/unavailable card. Private and expired links do not render the portfolio.

**Menu → Live links** lists every link you have published (live, expired or private). Each card shows the `/p/<slug>` path, a `Live · Nd` / `Expired` / `Private` badge, its expiry date, and its **view count plus last-viewed date** (e.g. `3 views · Last viewed 24 Dec`). Buttons let you **Open ↗**, **Copy**, **Edit** (opens the linked draft in Studio) or **Delete** (removes the live link and its stats; the saved draft is kept).

The view counter is intentionally lightweight: each request to a live `/p/<slug>` page increments `view_count` and updates `last_viewed_at` through the service-role-only `increment_public_link_view` RPC (`supabase/migrations/20261224004000_public_link_views.sql`). It counts every visit (including refreshes and bots) and is not unique-visitor analytics; private/unpublished and expired links never increment it. If the view migration has not been applied, the page still renders and the Live links list falls back to the base columns without view counts.

## Optional AI extraction

Copy `.env.example` to `.env.local`. Set `OPENAI_API_KEY`, `OPENAI_MODEL` to a model supporting structured output, and `PORTFOLIOFORGE_ENABLE_AI=true`. Restart the development server.

The studio offers AI as an explicit opt-in. Sending the extracted text to OpenAI can incur charges. The student must consent before each upload. Review the provider's data policies before using real résumés. The API request sets `store: false`.

The live provider has not been tested with a real API key. Offline tests use a simulated provider.

## Checks

```powershell
npm test
npm run build
npm run check:studio
```

The last command starts a temporary local production server and checks fictional uploads and rejection paths. It requires a completed build.

## Deployment limits

This is a local prototype. Before exposing uploads publicly, add authentication, durable distributed rate and cost limits, isolated document parsing with resource limits, deployment-specific request limits and a privacy review. The current in-memory AI rate limit is per server process. DOCX files receive archive size checks, and the parser also limits file size, PDF pages and extracted text.

## Portraits and motion

For a portfolio website, choose a local JPG, PNG or WebP portrait up to 5 MB during editing. The photo stays in the current browser tab and can be removed or replaced. It is lost on refresh.

In the **Portfolio photo** panel, **Photo colour** switches the portrait between **Black & white** (template default) and **Full colour**. The choice updates the live preview, the animation preview and the final portfolio preview, and is kept when you save a private draft.

The dark EDITORIAL / 001 design includes an animated portrait and scroll reveals. Reduced-motion preferences disable the animations. The fictional example uses a [CC0 sample portrait](portrait-credits.md).

## Design styles

The template gallery offers Classic, Modern and Creative résumés, or eight portfolio colour themes: **Poster Acid** (default: near-black surface, off-white ink and acid-lime accent), Cobalt Studio, Editorial Paper, Red Signal, Aurora Grid, Mono Index, Sunset Studio and Gallery Frame. You can change templates without losing edits. Styles and photos remain in the current tab and reset on refresh.

The design uses original wave graphics, animated portrait reveals, project illustrations and scroll reveals. Motion is disabled when the visitor requests reduced motion.

## Design library and customization

The gallery includes résumé templates and eight portfolio colour themes. For portfolio websites, a structural layout library offers **12 layouts**: Poster Checkerboard (the default, with condensed poster type, a framed monochrome portrait and alternating checkerboard project rows), Editorial / 001, Split Sidebar, Bento Grid, Editorial Strip, Obsidian Monolith, Atelier Gallery, Kinetic Blueprint, Imperial Sovereign, Celestial Throne, Research Dossier (with Dossier Alabaster / Graphite / Parchment themes) and Carbon Index (with Carbon Signal / Ledger / Titanium themes). Layouts with their own colour themes also appear as theme cards in the gallery. If you do not change the layout or colour theme, the portfolio uses Poster Checkerboard with the Poster Acid palette (near-black, off-white and acid lime); any other colour theme or visual design style you choose overrides the palette. In the editor, Design controls let you choose an accent color, typeface and spacing, show or hide sections, and rename section headings. Résumé sections can be reordered. Portfolio layouts also offer centered and left-portrait hero arrangements. The `/sample` site keeps the original Cobalt Studio Editorial / 001 look.

Individual entries can be duplicated, reordered or removed. The live preview and final preview use the same design controls. Hidden sections remain editable in the draft. Changes reset on refresh.

## Visual design styles

After choosing a résumé or portfolio template, select one of 15 visual styles in the design library. The styles are Minimalism, Maximalism, Glassmorphism, Neumorphism, Claymorphism, Brutalism, Neo-Brutalism, Skeuomorphism, Flat Design, Material Design, Bento UI, Y2K Design, Retro Design, Cyberpunk and Editorial Design.

A style changes the palette, surfaces, borders, typography and depth of the selected template. Bento UI also arranges content into a grid. Switch styles under Design controls while editing. Template default restores the original appearance. The choice remains in the current tab and resets on refresh.

## Portfolio image animations

In the portfolio editor, open Image animations to choose from 31 effects, including directional fades, slides and bounces, zooms, masks, 3D movement, blur, glitch and particle effects. Choose On Load, Scroll Reveal, Parallax or Staggered Entrance, then adjust duration and stagger delay. Replay the sample to preview the selection.

The setting applies to the portrait and project images. A project can override the effect in its editor. Upload a JPG, PNG or WebP for a project to use an actual image. Particle assembly, pixel scatter and image dispersion use the uploaded image; illustrated artwork falls back to a fade.

Photos and settings reset on refresh unless you save a private draft. Reduced-motion preferences disable automatic motion.

When the device requests reduced motion, the final portfolio respects that preference by default. The editor's sample and live preview always play for testing. To allow image animations in the final portfolio on such devices, enable "Allow image motion when the device requests reduced motion" under Image animations.

## Click-to-play images

In the portfolio editor, open Image animations and press Click to play, or select On Click under Start animation. Each portrait and project image then has a Play animation button. Click it repeatedly to replay the selected effect. Project titles still open the project page.

Click-triggered motion plays on an explicit user action even when the device requests reduced motion. Automatic triggers continue to respect the existing reduced-motion setting.
