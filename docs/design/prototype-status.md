# Edition prototype — status

Branch `design/edition` (worktree `royalbird-fe-edition`), served on port 3002. The current site stays on port 3001 from `royalbird-fe`. Both talk to the same API.

## What's built

Phases 1–4 of `direction.md` §12, as a first pass:

| Area | Routes | Notes |
|---|---|---|
| Foundation | all | Tokens, Newsreader (optical size and real italics) + Public Sans, grounds (Paper / Sunk / Night / Royal), editorial formatters, catalogue loader |
| Shell | all | Masthead and menu sheet, colophon, The Royal Bird Dispatch, branded 404 and error pages |
| Home | `/` | Studio hero (captioned poster, no kicker, once-per-session reveal), series spreads, plates, journal teaser (hidden under 3 posts), statement |
| Comics | `/comics`, `/comics/[slug]` | Catalogue of spreads and an issue index; issue page with credits, contents, "Also from" |
| Reading | `/comics/[slug]/read` | Restyled reader, full-screen states, end-of-issue, shortcuts help, `?page=N`, "Continue" label, sticky mobile read bar |
| Editorial | `/blog`, `/blog/[slug]`, `/about`, `/privacy`, `/terms` | Text-only journal, article template, Studio, legal template |

Not started: phase 5 (removing Anton, the legacy `lab.css` / `landing-v2.css` / `ink.css`, and 19 unused components). The legacy CSS is still loaded because the reader, `ContentActions` and a few admin pages depend on it.

## Deliberate departures from the spec

- **Studio hero:** the home page's first section highlights the studio itself instead of the latest release (owner decision): no kicker; display line "Comics, animation and the occasional body swap."; a lead naming Breach and Swapped; "Start with Breach No. 01" and "The studio →"; the ensemble poster contained on the grid columns 7–12 with a hairline caption ("The studio poster — The Royal Bird Studios cast."), no bleed. Its headline uses a dedicated clamp (2.25–4.25rem) in the display serif.
- **Copy voice:** editorial structure with a punchy, comics-native voice, third person, no first person (owner decision; references Giant Ant, Aardman, Cartoon Saloon, Studio Trigger). Rewritten: home hero, Now publishing loglines, Breach synopses (`src/content/catalogue.ts` overlay; Swapped keeps its CMS synopsis as approved by the owner), statement, catalogue lede, Studio page, Work with us, colophon tagline, 404/error, metadata. Confirmed studio facts are in the Studio copy: launched December 2025 by three creatives, Sandra Green is a real writer, comics first with animated work planned, and stories drawn from historical and contemporary African stories and characters and the Nigerian world around the studio. Journal posts and lede are kept for now (owner: new content and structure later); founders' names, legal copy, plate credits, press/submissions specifics still need owner facts.
- **Spread grid:** the shared helpers in `base.css` were off by one grid line and are corrected. Flipped spreads are pinned to row 1.
- **Plates is one gallery:** the ensemble poster is the first slide of the row (plate 01), not a separate opener above it. On the home page the studio hero already carries the poster, so Plates leaves it out: the gallery is 01–07 (six Breach plates, then the Swapped key art). Arrow keys on the focused row step one plate.
- **Home shows no content twice:** every series appears once in Now publishing (Swapped, then Breach), the studio hero's poster is left out of Plates, and the cover story is gone from the home page. The next release is carried by its spread and plates like the others.
- **Masthead is a two-end bar:** logo at the left, navigation anchored at the right; the release link follows the navigation behind a hairline (≥ 1200px, not on the home page).
- **Journal** is text-only (`SHOW_POST_IMAGES = false` in `src/content/flags.ts`).
- **Series logos** don't exist as files, so series titles are set in display type (`TODO(owner): series logo`).
- **Catalogue numbers** RB 001–003 are assigned in `src/content/catalogue.ts` from publication order. Confirm them.
- **No loading spinner on journal articles.** The legacy `blog/[slug]/loading.tsx` ("Loading Blog post") was removed for three reasons:
  - It isn't part of the Edition design.
  - Its Suspense boundary left each article's end matter static on a direct visit (see `plans/README.md` §5).
  - It made development return HTTP 200 for missing posts.

  Articles are ISR pages (`revalidate = 60`), so a click now waits for the cached page instead of flashing a spinner.

## Needs you

1. **Rebuild and restart the backend.** Two fixes are in source only: reading progress returns `null` instead of a 500 for first-time readers, and drafts are hidden from the public.
2. **Confirm or rewrite the draft copy** in `src/content/catalogue.ts`: loglines and cover lines are placeholders written from the synopses.
3. **Credits:** Breach shows only "Written by Sandra Green" because the CMS holds placeholders (John Doe, Jane Doe, Tim Buck) for artist, colourist and letterer. Enter real names in the admin.
4. **Replace the images on two journal posts** (Spider-Man, a superhero silhouette) and remove the Unsplash photo inside "Typography as Character".
5. **Journal posts contain emoji in their headings.** The Edition voice avoids them; edit the posts or strip them in the renderer.
6. **Studio page content** the site cannot invent: founders, year founded, team portraits, work-in-progress images, animation pieces (`TODO(owner)` in `about/page.tsx`).
7. **A high-resolution Breach No. 01 cover** (the file is 540px wide).
8. **Series logo files** as transparent PNG or SVG.
9. **Open decisions:** newsletter name, catalogue number format, display face (§13).

## Known limits

- Local issues have no processed pages, so the reader shows "This issue isn't ready to read yet." The reading states were checked with mocked manifests.
- `ReadGate` and the reader still use some legacy `ink-*` class names; they are restyled from `reader.css`.
- Draft and missing journal URLs return a true HTTP 404 in development and production, now that the article route no longer streams behind a `loading.tsx`.
