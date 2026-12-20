# Portfolio Studio

## Try the flow

1. Run `npm install`, then `npm run dev` from the project folder.
2. Open http://127.0.0.1:3000/studio or select **Open Portfolio Studio** on the sample homepage.
3. Choose **Try fictional example**, or upload a text-based PDF/DOCX up to 5 MB.
4. Select a résumé or portfolio website, then choose a visual template.
5. Edit the extracted fields while watching the live preview. Use the original-text panel to check the source. Choose whether to show email and profile links.
6. Confirm the details and open the final preview. Résumés can be printed or saved as PDF using the browser print dialog. Portfolio previews include navigation and project pages.

The draft lives in the current tab. Refreshing or leaving the page loses it. The studio does not publish or save drafts yet. Files are processed in memory by the server and are not written to application storage. Local extraction uses common headings and patterns and can miss or misclassify information. Review all fields before use. Optional AI extraction can improve coverage.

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

The dark EDITORIAL / 001 design includes an animated portrait and scroll reveals. Reduced-motion preferences disable the animations. The fictional example uses a [CC0 sample portrait](portrait-credits.md).

## Design styles

The template gallery offers Classic, Modern and Creative résumés, or Cobalt Studio, Editorial Paper and Red Signal portfolio websites. You can change templates without losing edits. Styles and photos remain in the current tab and reset on refresh.

The design uses original wave graphics, animated portrait reveals, project illustrations and scroll reveals. Motion is disabled when the visitor requests reduced motion.

## Design library and customization

The gallery includes seven résumé designs and seven portfolio website designs. In the editor, Design controls let you choose an accent color, typeface and spacing, show or hide sections, and rename section headings. Résumé sections can be reordered. Portfolio layouts also offer centered and left-portrait hero arrangements.

Individual entries can be duplicated, reordered or removed. The live preview and final preview use the same design controls. Hidden sections remain editable in the draft. Changes reset on refresh.

## Visual design styles

After choosing a résumé or portfolio template, select one of 15 visual styles in the design library. The styles are Minimalism, Maximalism, Glassmorphism, Neumorphism, Claymorphism, Brutalism, Neo-Brutalism, Skeuomorphism, Flat Design, Material Design, Bento UI, Y2K Design, Retro Design, Cyberpunk and Editorial Design.

A style changes the palette, surfaces, borders, typography and depth of the selected template. Bento UI also arranges content into a grid. Switch styles under Design controls while editing. Template default restores the original appearance. The choice remains in the current tab and resets on refresh.

## Portfolio image animations

In the portfolio editor, open Image animations to choose from 31 effects, including directional fades, slides and bounces, zooms, masks, 3D movement, blur, glitch and particle effects. Choose On Load, Scroll Reveal, Parallax or Staggered Entrance, then adjust duration and stagger delay. Replay the sample to preview the selection.

The setting applies to the portrait and project images. A project can override the effect in its editor. Upload a JPG, PNG or WebP for a project to use an actual image. Particle assembly, pixel scatter and image dispersion use the uploaded image; illustrated artwork falls back to a fade.

Photos and settings remain in the current tab and reset on refresh. Reduced-motion preferences disable motion.
