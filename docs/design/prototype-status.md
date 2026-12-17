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

- **Studio hero (Giant Ant-inspired, owner: "take a lot more inspiration from this"):** no kicker, no caption, no border. A huge Public Sans 700 identity statement across the page ("Royal Bird Studios is a comics and animation studio. Art, characters and hard-hitting stories."; "hard-hitting" kept whole on its line), then a feature row: short studio-only copy on the left ("We're based in Abuja, Nigeria, and launched in December 2025 as a team of three creatives. Our comics draw on African stories past and present, and on the world around us here in Nigeria. Animated work is planned.") with plain underlined links ("Start with Breach No. 01 →", "Meet the studio →"), and the vivid ensemble poster contained on columns 7–12 on the right. On phones: statement, poster, copy, links.
- **Copy voice:** editorial structure with a punchy, comics-native voice; the studio speaks in the first person about itself (owner amendment: "Our comics are made to read fast and land hard."). The hero identity statement ("Royal Bird Studios is a comics and animation studio. Art, characters and hard-hitting stories.") and SEO metadata stay in the nameplate third person. Primary reference Giant Ant, also Aardman, Cartoon Saloon, Studio Trigger. First-person pass applied to: Studio page (deck, story, Work with us, opener caption "Our cast."), hero lead, colophon tagline ("We make comics and animation in Gwarinpa, Abuja."), Dispatch line ("notes from us"), Journal lede ("Our notes on process…"). Copywriting-skill self-check pass (AI-tell fixes): removed stacked fragments in the statement ("We publish two series: a future Nigeria, and a Lagos body swap.") and catalogue lede ("We publish two series from Abuja: a science-fiction thriller set in a future Nigeria, and a body-swap comedy that starts at a Lagos festival."), passive openers in the hero lead, the three-"We" anaphora in the Studio deck, the colon reveal and repetition in the Studio story; reader notice now "We're still preparing its pages. Check back soon." No em dashes in any visible copy; issue titles use a middle dot ("Breach · No. 01"). Rewritten: hero, statement, catalogue lede, Studio page, Work with us, colophon tagline, 404/error, metadata. **Comic blurbs reverted** at the owner's request: loglines and cover lines are the previous drafts, synopses come from the CMS. **Breach crew credits added** from the owner's list (Story and script: Akano Charles Unr and Akano Victor C.; Art and colours: Emmanuel Ochenjele and Nebede Cartzbyneo; Concept art: Suleiman Bashir; Editor: Sandra Green; Created by Akano Charles; names normalised to sentence case, spellings to confirm); Swapped credits kept (Written by Sandra Green, Art by Emmanuel Ochenjele). Confirmed studio facts in the Studio copy: launched December 2025 by three creatives, Sandra Green is a real writer, comics first with animated work planned, African stories past and present and the world around it in Nigeria. Journal posts and lede are kept for now (owner: new content and structure later); legal copy, founders' names, plate credits, press/submissions specifics still need owner facts.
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
