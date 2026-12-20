# PortfolioForge: Founder's Playbook

You're building a data-to-template pipeline with AI at one specific step, not "AI that writes websites." That choice keeps the product cheap, safe, and shippable.

## Assumptions I'm making

- You can spend 2-3 focused hours a day, so the roadmap is about 30 days.
- Plain JavaScript (not TypeScript) to keep your learning load low, with validation libraries to catch mistakes.
- The AI provider is swappable. I'll use "the LLM API" generically; Claude, Gemini, or OpenAI all support structured output.
- The MVP serves English résumés in text-based PDF/DOCX. Scanned PDFs and other languages come later.
- The MVP publishes at `portfolioforge.app/p/aarav-sharma`. Custom subdomains come later.
- Pricing and free-tier limits change often, so verify them before committing.

---

## 1. Product architecture

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js (App Router) + React + Tailwind | Pages, routing, and API in one project |
| Backend | Next.js Route Handlers (`app/api/...`) | No separate server to learn |
| Database | Supabase (Postgres) | Free tier, SQL, and auth/storage included |
| Auth | Supabase Auth (Google + email) | Don't build login yourself. Indian students almost all have Google accounts. |
| File storage | Supabase Storage (private bucket) | Résumés are sensitive, so keep them private |
| AI | LLM API with structured output | Used only for extraction and polish |
| Parsing | `unpdf` (PDF), `mammoth` (DOCX) | Free, run inside your server |
| Validation | `zod` | Rejects malformed AI output |
| Hosting | Vercel | Free tier, deploys from GitHub |

```
 STUDENT BROWSER
 ┌─────────────────────────────────────────────┐
 │ Landing → Sign up → Upload → Review/Edit →  │
 │ Pick template → Preview → Customize → Publish│
 └───────────────┬─────────────────────────────┘
                 │ HTTPS
 ┌───────────────▼─────────────────────────────┐
 │         NEXT.JS APP (on Vercel)             │
 │  Pages (UI)        API routes               │
 │  /dashboard        /api/upload              │
 │  /editor           /api/extract  ──────┐    │
 │  /p/[slug] ◄─ renders template         │    │
 └───┬──────────────┬─────────────────────┼────┘
     │              │                     │
 ┌───▼────┐   ┌─────▼──────┐        ┌─────▼─────┐
 │Supabase│   │ Supabase   │        │  LLM API  │
 │  Auth  │   │ Postgres + │        │ (extract, │
 │        │   │ Storage    │        │  polish)  │
 └────────┘   └────────────┘        └───────────┘
```

**The key idea:** a portfolio is just a JSON document plus a template choice plus theme settings. A template is a React component that takes that JSON and draws a website. The AI never writes website code, so every portfolio is consistent, fast, and safe.

```
 portfolio JSON  +  template ("editorial-001")  +  theme {colors, fonts}
                         ↓
                 React template component
                         ↓
                  finished website
```

---

## 2. AI automation workflow

```
Upload → Extract text → LLM structured extraction → Validate (Zod + fact checks)
  → Save as DRAFT → Student reviews/edits → (Optional) AI polish w/ diff view
  → Student approves → Choose template → Render → Publish
```

**Step by step:**

1. **Upload.** The file goes to private storage. Check type (PDF/DOCX), size (under 5 MB), and page count.
2. **Text extraction.** `unpdf` for PDFs, `mammoth` for DOCX. If the extracted text is under about 200 characters, it's probably a scanned image. Show "We couldn't read this file. Try a different export or paste your text." (OCR comes later.)
3. **Structured extraction.** Send the raw text to the LLM with a strict JSON schema (below). Use temperature 0, and tell it to leave fields empty rather than guess.
4. **Validation.** Parse the response with Zod. If it fails, retry once with the error message included. If it fails again, show the manual form.
5. **Fact checks in your own code**, which is where the real hallucination defense lives (see below).
6. **Save as draft.** The student sees everything in an editable form.
7. **Polish (separate AI call).** Rewrites project descriptions and the bio from the extracted facts. The student sees original vs. suggested and accepts per field.
8. **Approval.** Nothing is published until the student clicks approve.
9. **Render.** `/p/[slug]` loads the JSON and renders the chosen template component.

### The JSON schema (the heart of your product)

```json
{
  "basics": {
    "full_name": "", "headline": "", "email": "", "phone": "",
    "location": "", "linkedin": "", "github": "", "website": "",
    "summary": ""
  },
  "education": [
    { "institution": "", "degree": "", "field": "", "start_year": "",
      "end_year": "", "grade": "", "source_quote": "" }
  ],
  "skills": [ { "category": "", "items": [""] } ],
  "projects": [
    { "title": "", "description": "", "tech_stack": [""], "role": "",
      "highlights": [""], "links": { "github": "", "live": "" },
      "source_quote": "" }
  ],
  "experience": [
    { "company": "", "role": "", "start_date": "", "end_date": "",
      "highlights": [""], "source_quote": "" }
  ],
  "achievements": [ { "text": "", "source_quote": "" } ],
  "extraction_notes": []
}
```

Use `""` or `[]` for anything missing, never invented values.

### Hallucination prevention (layered)

1. **Extraction is separate from writing.** The extraction call copies facts and never embellishes.
2. **`source_quote` fields.** The model must give the exact résumé text each item came from. Your code checks that the quote actually exists in the extracted text. If not, flag the item.
3. **Number and name check.** After polishing, scan the output for numbers, percentages, and tech names. Any that don't appear in the original text get flagged in red (e.g. the AI added "improved performance by 40%").
4. **Closed-world rules in the prompt:** "Use only the provided text. Never add metrics, tools, companies, or dates."
5. **Human approval.** The diff view and the "I confirm this is accurate" checkbox are your final guardrail.
6. **Show the source.** Next to each polished sentence, let the student see the original.

### Error handling (decide these now)

| Failure | Response |
|---|---|
| Unreadable/scanned file | Offer paste-text fallback |
| LLM timeout or rate limit | Retry with backoff, then "Try again" button; keep the upload |
| Invalid JSON | Retry once, then manual form |
| Missing sections | Hide empty sections in the template, don't show blank headings |
| Very long résumé | Truncate to a safe limit and warn |

---

## 3. MVP scope

**Must-have (the demo):**
- Google sign-in
- Upload a PDF/DOCX
- AI extraction into the JSON schema
- Review/edit form (basic fields, projects, skills)
- One template: Editorial / 001, with Home, About, Projects, Project detail, and Contact
- Responsive layout, with a desktop/mobile preview toggle
- A theme choice of 3 accent colors and 2 font pairings
- Publish to `/p/[slug]` with a copy-link button

**Should-have if time allows:** AI polish with diff view, section show/hide toggles.

**Future (don't build now):** more templates, custom domains/subdomains, OCR, analytics, PDF export, drag-and-drop section ordering, image uploads, multiple languages, payments, a template marketplace, an AI chat editor.

**Your demo script:** upload résumé, review extracted data, click publish, and open the link on your phone. That's the whole product.

---

## 4. Database design

```
users (managed by Supabase Auth)
  │ 1
  ├──< resumes          (uploaded files)
  │      id, user_id, file_path, file_type, raw_text,
  │      status [uploaded|extracted|failed], created_at
  │
  └──< portfolios       (one per student for MVP)
         id, user_id, resume_id, slug (unique), 
         data (JSONB: the schema above),
         template_id, theme (JSONB: colors, fonts, hidden sections),
         status [draft|published], published_at, created_at, updated_at

templates
  id ("editorial-001"), name, description, is_active
```

**Optional but useful:** `ai_runs` (id, portfolio_id, type [extract|polish], model, tokens_used, status, error, created_at). It helps with debugging and cost tracking.

**Why store everything in a JSONB column?** Your schema will change often while you learn. One flexible column means you won't migrate tables every time you add a field. Zod keeps it honest.

**Security rule:** turn on Supabase Row Level Security (RLS). Users can only read and write their own rows, and anyone can read portfolios where `status = 'published'`.

---

## 5. UI/UX workflow (what to design in Figma)

Design in this order. Don't design everything first, and start with the public template.

| # | Screen | Purpose | Key interactions |
|---|---|---|---|
| 1 | **Landing** | Explain and convert | Hero, example portfolio, "Upload résumé" CTA |
| 2 | **Sign in** | Frictionless entry | "Continue with Google" |
| 3 | **Upload** | Get the résumé | Drag/drop, file validation, progress |
| 4 | **Processing** | Reduce anxiety | Steps: Reading → Understanding → Structuring |
| 5 | **Review & edit** | The trust screen | Section cards; edit inline; flags on uncertain items |
| 6 | **Polish compare** | Approve AI writing | Original vs. suggested per field, Accept/Reject |
| 7 | **Template picker** | Choose a style | Cards with live thumbnails (only one for now) |
| 8 | **Preview/customize** | Fine-tune | Desktop/mobile toggle, color and font pickers, section toggles |
| 9 | **Publish** | The payoff | Slug picker, availability check, copy link, share buttons |
| 10 | **Dashboard** | Return visits | Status, edit, unpublish |

**Design the template pages first (Editorial / 001):** Home, About, Projects grid, Project detail, Contact, each at desktop (1440) and mobile (390). Define a small design system before drawing screens: 2 fonts (a serif like Playfair Display or Fraunces for headings, a clean sans like Inter for body), a color palette (off-white `#FAF7F2`, near-black, a gray scale, one accent), and an 8px spacing scale.

For the app screens (3-10), rough wireframes are enough. The product wins on the template quality, so spend your Figma time there.

---

## 6. Development roadmap (about 30 days)

Strategy: **prove the riskiest parts first.** That's the template quality and AI extraction accuracy, not login screens.

### Milestone 0: The template renders from data (Days 1-4)
- **Build:** Next.js project, Tailwind, and a hardcoded `sample-portfolio.json`. Build Editorial / 001 Home page reading from it.
- **Learn:** Next.js App Router basics, props, `.map()` rendering, Tailwind responsive classes.
- **Verify:** change a name in the JSON and the site updates. It looks good at 390px and 1440px.

### Milestone 1: Full template (Days 5-9)
- **Build:** About, Projects grid, dynamic route `/projects/[slug]`, Contact, shared nav and footer, subtle fade-in animations (CSS or `framer-motion`).
- **Learn:** dynamic routes, layouts, component design, empty-state handling.
- **Verify:** delete all projects from the JSON and nothing breaks. Run Lighthouse and aim for 90+.

### Milestone 2: AI extraction in isolation (Days 10-14)
- **Build:** A Node script: PDF/DOCX in, text out, then LLM call, then Zod validation, then JSON printed. Then add `source_quote` checks.
- **Learn:** environment variables and API keys, async/await, structured output, Zod.
- **Verify:** test on 10 different résumés (your friends' and your own). Score each for missing and wrong fields in a spreadsheet. Target 90%+ field accuracy and zero invented facts.

### Milestone 3: First end-to-end slice, no login (Days 15-18)
- **Build:** `/upload` page, `/api/extract` route, and a preview page showing the extracted JSON rendered through the template. Store in a temporary DB row.
- **Learn:** file uploads in Next.js, API routes, loading and error states.
- **Verify:** upload a résumé in the browser and see your template filled with the student's data within about 30 seconds. **This is your first demo-able version.**

### Milestone 4: Accounts, database, editing (Days 19-24)
- **Build:** Supabase project, Google auth, tables with RLS, review/edit form, save drafts, template picker, theme settings.
- **Learn:** SQL basics, auth sessions, forms, JSONB, RLS policies.
- **Verify:** two test accounts cannot see each other's data. Refresh keeps edits.

### Milestone 5: Polish + publish (Days 25-28)
- **Build:** AI polish with diff view and number checks, slug selection, publish/unpublish, `/p/[slug]` public page, mobile/desktop preview toggle, Open Graph tags (nice link previews on WhatsApp and LinkedIn).
- **Learn:** SEO/metadata, unique constraints, ISR/caching basics.
- **Verify:** publish from a laptop, open the link on a phone, and paste it into WhatsApp to see a preview card.

### Milestone 6: Harden + beta (Days 29-30+)
- **Build:** rate limiting (e.g. 5 extractions/day/user), file size limits, privacy page, delete-my-data button, Vercel deployment.
- **Verify:** give it to 10 real students and watch them use it without helping. Note where they get stuck, because that's your next roadmap.

---

## 7. AI prompts

### Extraction prompt (system)

```
You are a résumé data extraction engine. Convert the résumé text into JSON
that matches the provided schema exactly.

STRICT RULES:
1. Use ONLY information present in the résumé text. Never infer, guess, or add.
2. If a field is not present, use "" (string) or [] (array). Never write
   "N/A" or placeholders.
3. Never invent metrics, dates, company names, technologies, or links.
4. Copy names, numbers, dates, grades, and URLs exactly as written.
5. For every education, project, experience, and achievement item, include
   "source_quote": the exact text snippet (max 200 chars) from the résumé
   it came from.
6. Split bullet points into "highlights"; do not merge or summarize them.
7. Put "tech_stack" items only if the résumé names them for that project.
8. If something is ambiguous (e.g. unclear dates), keep the original text
   and add a note to "extraction_notes".
9. Output valid JSON only. No commentary, no markdown fences.
```

The user message is simply: `RÉSUMÉ TEXT:\n"""\n{{resume_text}}\n"""`

### Polish prompt (system)

```
You improve the writing of portfolio content for a student. You are given
verified facts as JSON. Rewrite for clarity, active voice, and concision.

STRICT RULES:
1. Do not add any fact, number, percentage, technology, tool, employer,
   award, or outcome that is not in the input.
2. Do not exaggerate. "Built" must not become "architected" unless the input
   says so. Keep claims at the same strength.
3. If the input is too thin to write a good description, return it nearly
   unchanged and set "needs_more_detail": true with a short question for the
   student (e.g. "What problem did this project solve?").
4. Keep it in first person for the "about" bio, and in neutral
   past tense for project descriptions.
5. Project description: 2-3 sentences. Bio: max 80 words. Headline: max 10 words.
6. Return JSON: for each field, {"original": "...", "suggested": "...",
   "needs_more_detail": false}.
7. Output valid JSON only.
```

The "ask the student for more detail" behavior is a major trust feature. It's much better than the AI filling gaps with fiction.

---

## 8. Folder structure

```
portfolioforge/
├── app/
│   ├── page.js                    # landing
│   ├── (auth)/login/page.js
│   ├── dashboard/page.js
│   ├── upload/page.js
│   ├── editor/[id]/page.js        # review, polish, customize
│   ├── p/[slug]/
│   │   ├── page.js                # public portfolio home
│   │   ├── about/page.js
│   │   ├── projects/page.js
│   │   ├── projects/[projectSlug]/page.js
│   │   └── contact/page.js
│   └── api/
│       ├── upload/route.js
│       ├── extract/route.js
│       ├── polish/route.js
│       └── publish/route.js
├── templates/
│   ├── index.js                   # registry: { "editorial-001": ... }
│   └── editorial-001/
│       ├── Layout.js
│       ├── Home.js
│       ├── About.js
│       ├── Projects.js
│       ├── ProjectDetail.js
│       └── Contact.js
├── components/                    # shared UI (Button, Input, Toast...)
├── lib/
│   ├── supabase/ (client.js, server.js)
│   ├── parsers/ (pdf.js, docx.js)
│   ├── ai/ (extract.js, polish.js, prompts.js)
│   ├── schemas/portfolio.js       # Zod schema
│   ├── validators/factCheck.js    # quote + number checks
│   └── slug.js
├── data/sample-portfolio.json
├── scripts/test-extract.js        # Milestone 2 CLI
├── .env.local                     # NEVER commit
└── tailwind.config.js
```

A new template later means adding a folder under `templates/` and one line in the registry. Everything else stays untouched.

---

## 9. Costs and deployment

**Starting at about ₹0/month:**

| Need | Service | Free-tier caveat (verify current limits) |
|---|---|---|
| Hosting | Vercel Hobby | Non-commercial use terms. Move to a paid plan when you charge money. |
| DB/Auth/Storage | Supabase free | Projects pause after inactivity, and storage/bandwidth are limited |
| AI | Pay-per-use API, or a provider with a free tier | An extraction is typically a few cents or less. Free tiers have tight rate limits and may use your data differently. |
| Domain | ~₹800-1,000/year | Optional until beta |
| Code | GitHub free | None |

**Cost control:** use a smaller, cheaper model for extraction, cache results (never re-extract the same file), cap per-user daily usage, and log tokens in `ai_runs`.

**Privacy (take this seriously, because résumés contain phone numbers, emails, and addresses):**
- Keep résumé files in a **private** bucket and never make them public links.
- Publish only what the student approves. Let them hide phone and email, and default to hiding the phone number.
- Check your AI provider's data policy, and use an API tier that doesn't train on your inputs.
- Offer "Delete my account and data."
- Write a plain-language privacy page. India's DPDP Act applies to personal data processing, so get proper legal advice before you launch publicly.
- Consider deleting the raw résumé file after extraction (keep only the approved JSON).
- Add `noindex` on draft pages, and let students choose whether search engines can index their portfolio.

---

## 10. Your first task tonight

**Goal:** see a beautiful page render from a JSON file. This is the first brick of the whole product, and it takes 2-3 hours.

**Step 1: Create the project.**
```bash
npx create-next-app@latest portfolioforge
```
Choose JavaScript, Tailwind CSS, App Router, and no `src/` directory. Then run `cd portfolioforge && npm run dev` and open `localhost:3000`.

**Step 2: Create `data/sample-portfolio.json`** with fake student data following the schema in section 2. Include 3 projects, 2 skill categories, 1 education entry, and basics. Make the data realistic, because a template tested with placeholder junk will fool you.

**Step 3: Add fonts and colors.** Use `next/font/google` to load a serif (try Fraunces or Playfair Display) and Inter. Set the page background to `#FAF7F2` and the text to near-black.

**Step 4: Build the Home section only** in `app/page.js`:
- Import the JSON.
- Render a large serif name, a one-line headline, a short intro, and a small "Selected Work" list of project titles.
- Use generous spacing (`py-24`, `max-w-3xl`, `mx-auto`).

**Step 5: Prove it's data-driven.** Change the name and the project titles in the JSON, save, and confirm the page updates. Then delete the `projects` array and make sure the page doesn't crash. You can fix that with `data.projects?.length > 0 && ...`.

**Step 6: Check mobile.** Open DevTools, toggle the device toolbar, and test at 390px width.

**Done when:** you can say "this page is a function of a JSON file." That sentence is the core of PortfolioForge.

When you've finished (or got stuck), come back and tell me what you built and where things broke. I'll then walk you through Milestone 0's next steps: structuring the template components and designing the Editorial / 001 type scale. If you'd like, I can also help you sketch the Figma design system first.