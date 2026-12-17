# Royal Bird Studios — Design Direction: *Edition*

**Status:** Draft v1 — 15 December 2026
**Scope:** The public site (`src/app/(main)`). Admin pages are out of scope.
**Basis:** UI/UX review of 15 December 2026 (rendered at 390px and 1440px, light and dark, against the local dev server and API).

> Royal Bird is a small, deliberate press that publishes comics. The site should feel like one.

**How to read this document**
- §3–§6 are binding: principles, voice, editorial devices, visual system.
- §7–§8 specify components and pages. They are the target for the prototype.
- §9–§12 cover data, scaling, quality bars and the build plan.
- §13 lists decisions still open. Anything marked **TBD** waits on one of them.

## Contents

1. [The idea](#1-the-idea)
2. [Where we're starting from](#2-where-were-starting-from)
3. [Principles](#3-principles)
4. [Voice and copy](#4-voice-and-copy)
5. [Editorial devices](#5-editorial-devices)
6. [Visual system](#6-visual-system)
7. [Components](#7-components)
8. [Pages](#8-pages)
9. [Content model](#9-content-model)
10. [Scaling rules](#10-scaling-rules)
11. [Accessibility and performance](#11-accessibility-and-performance)
12. [Implementation plan](#12-implementation-plan)
13. [Open decisions](#13-open-decisions)
- [Appendix A — Asset inventory](#appendix-a--asset-inventory)
- [Appendix B — Glossary](#appendix-b--glossary)

---

## 1. The idea

Today the site is laid out like a large comic store: a slogan, card grids, filters, a carousel. With two series and three issues, those patterns expose empty shelves and repeat the same three covers.

*Edition* presents Royal Bird the way an independent press or a prestige label presents a short list: few things, each treated as an edition. Art leads. Type is calm and confident. Pages are paced like a magazine. Every issue carries a catalogue number and credits its makers.

**The signature layout is the spread:** a typographic left page (verso) facing an image right page (recto), like an open comic. It's used for the home page's studio hero, for each series and for each issue page.

**Touchstones** (for spirit, not imitation): the Criterion Collection's numbered spines and per-title treatment; the restraint of art-comics publishers such as Drawn & Quarterly and Fantagraphics; magazine feature openers; art books' numbered plates and captions.

**What success looks like**
- On a phone, a first-time visitor sees artwork on the first screen and can start reading in one tap.
- Every issue page says what it is (series, number, catalogue number, date, length) and who made it.
- No page shows an empty shelf, a zero count, a broken image or the same covers twice.
- The site feels finished with three issues and still works with fifty.

## 2. Where we're starting from

**Catalogue (December 2026)**

| Series | Issues | Pages | Notes |
|---|---|---|---|
| Breach | No. 01, No. 02 | 24 + 24 | Sci-fi/action. A futuristic Nigeria, the High Rise City in Abuja, the Regime |
| Swapped | No. 01 | 25 | Drama/comedy. A lawyer and a lobbyist swap bodies at a Lagos festival |

**Journal:** 7 posts. Four are stubs (60–200 characters, e.g. "This is the main content area for…") and are being unpublished (§13). Three have full text. The imagery includes stock photos and other publishers' characters (Spider-Man, Iron Man, Doctor Doom).
**Studio page:** generic copy and unverifiable stats.
**Assets:** the bird-mark logo (light and dark lockups), three covers, eight pieces of 16:9 key art and strong synopses. See Appendix A.

**Keep**
- Accessibility groundwork: skip link, visible focus, a focus-trapped modal, reduced-motion handling.
- The reader: responsive `srcset`, prefetching, a virtualised continuous mode, right-to-left support, double-page spreads, keyboard shortcuts and instant page turns.
- Newsreader as the text face; violet and crimson from the mark.

**Change** (from the review)
- One typeface (Anton, uppercase) at one volume for every heading, nav item and label. It competes with the series' own lettering.
- The same section pattern repeated: heading on the left, link on the right, grid below, 2px rule.
- Screen surfaces imitating print: a 6px dot grid, and 2px black rules and borders on everything.
- Art presented small, bordered, fanned or covered, with key art letterboxed in a carousel.
- Covers cropped by about 14%: covers are 0.646 (US trim), but every container is 3:4.
- Big-catalogue patterns (filters, a bento grid, a carousel) on a three-issue list.
- Generic, interchangeable copy.

**Technical baseline:** Next.js 15 App Router, `next/font` and `next/image`. About 4,100 lines of global CSS across `globals.css`, `lab.css`, `landing-v2.css` and `ink.css`, scoped under `.lab.lab-a.v2.ink-app`.

## 3. Principles

| Principle | This means | This doesn't mean |
|---|---|---|
| **1. The art is the headline** | Key art and covers at large sizes. Nothing laid over artwork. The site's type stays quiet so the series lettering can be loud | Timid typography. Display type is large and confident, just not shouting |
| **2. Every release is an edition** | Catalogue number, series, issue number, date, length and credits on every issue, in consistent formats | Clutter. Specs sit on one quiet line |
| **3. Pace like a magazine** | Three grounds (Paper, Night, Royal) used deliberately; each section has its own layout; generous space | Random variety. A small set of layouts, applied by rule |
| **4. Credit the makers** | Names and roles on issues, plates, articles and the Studio page | — |
| **5. One action per view** | One primary button per screen; everything else is a text link or an icon | Hiding actions. Save and share stay, quietly |
| **6. Design for the shelf you have** | Two series get lavish spreads, not a half-empty grid. Filters and grids arrive when the catalogue earns them (§10) | Pretending to be bigger than we are |

## 4. Voice and copy

**Positioning:** Royal Bird Studios is a comics and animation studio in Abuja. Describe the studio the same way everywhere: "a comics and animation studio", never "comic studio" on one page and "animation and comic studio" on another. The positioning sentence appears once on the site (the Studio page; metadata repeats it for search). Every other surface carries something the last one did not.

**Voice (confirmed by the owner):** editorial structure with a punchy, comics-native voice. The studio speaks in the first person when it talks about itself (we, our, us); the big identity statement on the hero and SEO metadata stay in the nameplate third person. The page is laid out like a magazine feature (display line, deck, columns, captions, rules, numbered passes) and the copy hits like a comic solicitation: short sentences, concrete nouns, active verbs, a wink where it earns one. Confident because it is specific, not because it is loud. The worlds and the characters are the selling point: Onari, the Regime, the High Rise City, a Lagos festival, the body swap.

**References the owner named (the feel):**
- **Giant Ant** (giantant.ca): the primary reference (owner: take a lot more inspiration from this). A blunt identity line in huge bold grotesk ("Giant Ant is a creative studio. Art, design, animation & ideas."), plain underlined links ("See the work."), vivid art given the stage, short funny human sentences and generous whitespace.
- **Aardman** (aardman.com): character first. Warmth, craft and a wink; "Full of character" is the promise and the characters carry it.
- **Cartoon Saloon** (cartoonsaloon.ie): pride of place and craft; the studio story — where it comes from and what it makes — told plainly and with care.
- **Studio Trigger** (st-trigger.co.jp): bold, unambiguous, works up front. No hedging, no filler.

What we take: state who the studio is and what it makes without flinching; put the characters and the work on stage; keep the craft and the city visible; let the design be a feature page. What we leave: outsider third person about the studio ("The studio draws…", "Its comics…"), generic brand promises, and every word on the banned list below.

| Write | Not |
|---|---|
| Onari and Yubanna plan a job against the Regime. A general is already on their trail. | A thief scarred by her past takes on the Regime. |
| A lawyer and a lobbyist swap bodies at a Lagos festival. To swap back, both have to agree. | A comedic quest for self-acceptance in the heart of Abuja. |
| Art, characters and hard-hitting stories. | Comics and animation from Abuja. |
| Script: the story breaks into pages, then into panels. Every beat has to earn its space. | Script: the story broken into pages and panels. |
| We draw on African storytelling: historical and contemporary African stories and characters, and the world around us here in Nigeria. Our comics are made to read fast and land hard. | The studio draws on African storytelling… Its comics are made to read fast and land hard. |
| One letter per release: new issues and notes from us. Nothing else. | Stay updated with new releases. No spam. |

**Rules**
1. **Name it.** Characters, places, people and tools by name whenever they are known. "A thief" is Onari; "the studio" is Royal Bird Studios.
2. **One new thing per surface.** No surface repeats the positioning line; the hero, catalogue, Studio, journal and footer each add something.
3. **First person, direct address (owner amendment).** The studio speaks as itself: "we", "our", "us" ("We started with comics", "Our comics are made to read fast and land hard", "write to us"). Never describe the studio from the outside as "it" or "the studio". The hero identity statement ("Royal Bird Studios is a comics and animation studio.") and SEO metadata stay in the nameplate third person. The reader is "you" when given something to do ("Start with Breach No. 01").
4. **Verbs over adjectives.** Ban the stock phrases the first pass leaned on: "scarred by a past", "takes on", "daring mission", "ruthless general", "quest for self-acceptance", "inspired by", "from across the continent", "worlds", and "stories" used as filler.
5. **Honest about scale.** Two series, three issues. Don't inflate; describe the work well.
6. **Rhythm.** Vary sentence length. A headline can be a full sentence or a tight run of fragments. One wink per surface, not three.
7. **Editorial furniture classifies.** Kickers and labels exist where they carry information (series, issue, status, section). No decorative kicker that repeats the heading below it.
8. **If a line could sit on any publisher's site, rewrite it or cut it.**

**Avoid:** legend(s), tapestry, magic, breathe life, ignite, soul, journey, adventure, epic, sanctuary, unleash, immersive, revolution, constellation, enthusiasts, and the first-pass filler above. No emoji. No exclamation marks. **No em dashes anywhere in the copy** (owner): use full stops, commas, colons, or a middle dot for separators. Issue titles read "Breach · No. 02".

**Copy patterns**

| Element | Pattern | Example | Limit |
|---|---|---|---|
| Label | Classification only: Series · No. NN · Status | BREACH · NO. 02 · NEW | 6 words |
| Headline | Identity or hook, present tense | Royal Bird Studios is a comics and animation studio. Art, characters and hard-hitting stories. | — |
| Logline | Named protagonist + want + obstacle | A lawyer and a lobbyist swap bodies at a Lagos festival, and both must agree to swap back. | 25 words |
| Synopsis | 2–4 sentences, names and places, no editorial adjectives | In a futuristic Nigeria, a young woman named Onari, scarred by a tragic past, teams up with a fellow thief, Yubanna, to challenge the oppressive Regime. | — |
| Deck | One or two sentences that open the page | Royal Bird Studios is a comics and animation studio in Abuja, Nigeria. | 30 words |
| Credits | Role by Name, in a fixed order (§5.3) | Written by Sandra Green · Art by Emmanuel Ochenjele | — |
| Plate caption | Plate NN — Series No. NN, p. NN. Art by Name. | Plate 04 — Breach No. 01, p. 14. Art by Name. | — |
| Button | Verb + object | Start with Breach No. 01 · Read No. 02 · Subscribe · Email the studio | 4 words |
| Status | Fixed vocabulary | New · Out now · Forthcoming · Spring 2027 · Series complete | — |
| Error | What happened + what to do | This issue isn't ready to read yet. Please check back soon. | — |

**Where the copy lives:** page copy is in the page and component files; series loglines and cover lines are the previous drafts in `src/content/catalogue.ts` (the owner reverted the comic blurb rewrite); issue synopses come from the CMS; Breach's crew credits are in `src/content/catalogue.ts` (`SERIES_CONTENT.breach.credits`) until the CMS holds them; Swapped's credits come from the CMS (kept: Written by Sandra Green, Art by Emmanuel Ochenjele); journal posts and legal text still come from the database / owner input. The audit and confirmed direction are in `docs/design/copy-review.md`.

**Still to do with the studio (needs facts):** journal posts and lede (owner: keep the current posts for now; new content and structure later), legal pages (plain-language pass against actual data practice), the three founders' names and portraits, animations when they exist, plate titles and credits, press and submissions specifics.

**Formats**
- **Issues:** "Breach · No. 02" as a title (middle dot, never an em dash); "No. 02" within a series. Always two digits. Never display the raw `title` field (e.g. "Breach #Issue 2").
- **Catalogue numbers:** "RB 001" (§5.1).
- **Dates:** "23 December 2025" in text; "Dec 2025" in compact meta. Never ISO in the UI.
- **Length:** "24 pages". Reading time: "About 5 minutes".
- **Contact:** phone "+234 703 821 3288"; email hello@royalbirdstudios.com, the only public address.
- **Spelling:** British English (colour, catalogue), consistent with Nigerian usage.
- **Names:** normalise casing in the data ("SANDRA GREEN" → "Sandra Green").
- **Whitespace:** collapse hard line breaks in synopses before display.

**Naming**
- **Navigation:** Comics · Journal · Studio. About becomes Studio; the URLs stay `/comics`, `/blog` and `/about`.
- **Newsletter:** *The Royal Bird Dispatch* (working name, §13).
- **Characters:** "The cast".

## 5. Editorial devices

### 5.1 Catalogue numbers
- Every issue gets one: `RB 001`, `RB 002`, and so on. Three digits, label style, tabular figures.
- Numbers are assigned in order of first publication across the whole imprint, when an issue is announced. They're never reused and never renumbered.
- Current assignment (confirm the dates): RB 001 Breach No. 01 · RB 002 Breach No. 02 · RB 003 Swapped No. 01.
- Shown in kickers, contents lists, the catalogue index and the issue page's running head.

### 5.2 Issue numbers
"No. 01". The series title and issue number come from `seriesTitle` and `issueNumber`, never from the free-text title.

### 5.3 Credits colophon
Order: Written by · Art by (or Pencils by / Inks by when split) · Colours by · Letters by · Cover by · Edited by. Omit roles that are missing. Write multiple names as "A, B and C".

### 5.4 Plates
Selected artwork is shown as numbered plates with captions (pattern in §4). Plates are numbered within the page where they appear.

### 5.5 Rules

| Rule | Spec | Use |
|---|---|---|
| Masthead rule | 1px ink, full width | Under the masthead |
| Oxford rule | 3px ink, 3px gap, 1px ink; grid width | Opens a major section on Paper |
| Hairline | 1px, 16% ink | List rows, form fields, meta separators |

No other rules. No borders on artwork.

### 5.6 Text devices
- **Kicker:** a label above a headline.
- **Deck:** an italic sentence under a headline.
- **Drop cap:** on the first paragraph of synopses and articles, three lines tall.
- **Pull quote:** one per article at most.
- **Running head:** a label line at the top of issue pages, e.g. ROYAL BIRD · BREACH · RB 001.

### 5.7 Status markers
Text labels, never outlined pills:
- **New** (crimson)
- **Out now** (muted)
- **Forthcoming · Season Year** (violet)
- **Series complete** (muted)

Age ratings ("All ages", "13+") and genres are plain meta text.

## 6. Visual system

All tokens are CSS custom properties prefixed `--rb-`, defined once in `src/styles/rb/tokens.css`.

### 6.1 Typography

**Families**

| Role | Family | Notes |
|---|---|---|
| Display and text | Newsreader (variable: opsz 6–72, wght 200–800, italic) | Optical sizing gives a finer, higher-contrast cut at display sizes |
| Interface | Public Sans (variable) | Buttons, navigation, labels, forms |
| Series titles | The series' own logo artwork | Transparent PNG or SVG, with Newsreader display as the fallback |
| Retired | Anton | Remove once pages are migrated |

Load Newsreader with its optical-size axis and real italics. Today it loads neither, so the italics on the site are synthesised by the browser.

```ts
// src/lib/fonts.ts
export const newsreader = Newsreader({
  subsets: ['latin'],
  axes: ['opsz'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
});
```

**Upgrade path:** if the prototype review wants more presence, license a high-contrast display serif for display sizes only. Newsreader stays the text face.

**Scale** (sizes in px at a 390px and a 1440px viewport)

| Token | Size | 390 → 1440 | Line height | Tracking | Weight | Use |
|---|---|---|---|---|---|---|
| `display-xl` | `clamp(3rem, 2rem + 4.5vw, 7rem)` | 50 → 97 | 0.98 | −0.025em | 400 | Cover lines, statement |
| `display-l` | `clamp(2.5rem, 1.75rem + 3.2vw, 5rem)` | 40 → 74 | 1.0 | −0.02em | 400 | Page titles, series titles (fallback) |
| `display-m` | `clamp(2rem, 1.5rem + 2vw, 3.5rem)` | 32 → 53 | 1.05 | −0.015em | 400 | Article headlines, section statements |
| `heading` | `clamp(1.5rem, 1.25rem + 1vw, 2.25rem)` | 24 → 34 | 1.1 | −0.01em | 500 | Section heads |
| `title` | `clamp(1.25rem, 1.15rem + 0.4vw, 1.5rem)` | 20 → 24 | 1.2 | 0 | 500 | Entry titles, issue numbers |
| `deck` | `clamp(1.25rem, 1.1rem + 0.6vw, 1.625rem)` | 20 → 26 | 1.35 | 0 | 400 italic | Decks, loglines |
| `body-l` | `clamp(1.0625rem, 1rem + 0.25vw, 1.25rem)` | 17 → 20 | 1.65 | 0 | 400 | Synopses, articles |
| `body` | `1.0625rem` | 17 | 1.6 | 0 | 400 | General text |
| `small` | `0.9375rem` | 15 | 1.5 | 0 | 400 | Captions, footer |
| `ui` | `0.9375rem` | 15 | 1.2 | 0.005em | 600 | Buttons, navigation (Public Sans) |
| `label` | `0.75rem` | 12 | 1.3 | 0.08em | 600, uppercase | Kickers, meta labels, catalogue numbers (Public Sans) |

**Rules**
- Sentence case for all display type. Use uppercase only for labels of four words or fewer.
- Minimum text size is 12px. Form inputs are 16px, which prevents iOS zoom.
- `text-wrap: balance` on display, heading and title; `text-wrap: pretty` on body.
- Measure: `max-width: 68ch` for running text.
- `font-variant-numeric: tabular-nums lining-nums` for catalogue numbers, issue numbers, dates in lists and page counters.
- Drop cap: `initial-letter: 3` where supported, with a float fallback. Newsreader display, in ink.
- Links in running text: ink, with a 1px underline at a 0.2em offset; crimson on hover.

### 6.2 Colour

All contrast ratios below were measured against WCAG 2.2.

**Paper** (the default ground)

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--rb-paper` | `#f3efe6` | Ground: warm uncoated stock | — |
| `--rb-paper-sunk` | `#e9e3d6` | Wells, placeholders, newsletter band | — |
| `--rb-ink` | `#15130f` | Text, rules | 16.2:1 on paper |
| `--rb-ink-muted` | `#57514a` | Secondary text, labels | 6.8:1 on paper; 6.1:1 on paper-sunk |
| `--rb-hairline` | `rgb(21 19 15 / 0.16)` | Hairlines | — |
| `--rb-crimson` | `#be123c` | Primary action, "New" | 5.5:1 on paper; white on it 6.3:1 |
| `--rb-crimson-press` | `#a30f33` | Primary hover and press | Paper on it 6.9:1 |
| `--rb-violet` | `#5d27a5` | Numerals, accents, forthcoming status | 8.0:1 on paper |

**Night** (art sections, the reader, the colophon)

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--rb-night` | `#141210` | Ground | — |
| `--rb-night-ink` | `#ede7da` | Text | 15.2:1 |
| `--rb-night-muted` | `#a8a295` | Secondary text | 7.4:1 |
| `--rb-night-hairline` | `rgb(237 231 218 / 0.16)` | Hairlines | — |
| `--rb-night-crimson` | `#f43f5e` | Accents on night | 5.1:1 |
| `--rb-night-violet` | `#a78bfa` | Numerals on night | 6.9:1 |
| `--rb-reader` | `#0c0b0a` | Reader canvas only | — |

**Royal** (one statement per page at most)

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--rb-royal` | `#3b1a6b` | Ground | — |
| `--rb-royal-ink` | `#f3efe6` | Text | 11.8:1 |
| `--rb-royal-muted` | `#c9b8e8` | Secondary text | 7.4:1 |
| `--rb-royal-hairline` | `rgb(243 239 230 / 0.2)` | Hairlines | — |

**Rules**
- Crimson means action: one primary button per view, plus "New". Never use it for statuses such as "Completed" or "All ages".
- Violet is structure: numerals, accents and the Royal ground. Don't use it for small link text.
- No gradients in the UI. The violet-to-crimson gradient stays in the logo.
- No pure white or pure black surfaces. The reader canvas is the one near-black exception.
- Dark mode turns Paper into Night on reading pages. Night and Royal sections look the same in both modes. Light stays the default (the current decision), and the toggle moves to the colophon and the mobile menu.

### 6.3 Grounds and pacing
- **Paper** is for reading and browsing.
- **Night** is for art: plates, the reader, the colophon.
- **Royal** is for one statement.
- Use at most one Royal section per page.
- Never put Night and Royal next to each other; separate them with a Paper section.
- Separate consecutive Paper sections with an Oxford rule or space, never with full-bleed heavy rules.

### 6.4 Layout and grid

| Token | Value |
|---|---|
| Canvas | Full layouts up to 1440px; content grid max 1320px |
| Columns | 12 at ≥ 900px · 6 at 560–899px · 4 below 560px |
| Gutter | `clamp(16px, 2vw, 32px)` |
| Page margin | `clamp(20px, 5vw, 72px)` |
| Breakpoints | `sm` 560 · `md` 900 · `lg` 1200 · `xl` 1440 |
| Spacing scale | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 · 160 (`--rb-space-1` to `--rb-space-11`) |
| Section padding | `clamp(64px, 9vw, 144px)` top and bottom |
| Section head to content | 48px at ≥ 900px, 32px below |

**The spread:** the verso (text) spans 5 columns. The recto (image) spans 7 and bleeds to the viewport edge on its outer side. Consecutive spreads alternate sides. Below 900px they stack, image first.

### 6.5 Lines and texture
- Rules follow §5.5.
- Controls: inputs have a 1px `ink-muted` border, 2px ink on focus. Secondary buttons have a 1px ink border.
- No dot grid. A paper grain (SVG noise at about 3% opacity, on Paper only) is an optional later addition; ship without it first.
- Corner radius is 0 everywhere.

### 6.6 Imagery
- **Covers:**
  - Use `aspect-ratio: 663 / 1025` (US trim, 6.625 × 10.25 in). Never crop a cover; use `object-fit: contain` for outliers.
  - No border.
  - Shadow on Paper: `0 1px 1px rgb(21 19 15 / .08), 0 12px 32px -12px rgb(21 19 15 / .35)`. On Night: `0 16px 40px -12px rgb(0 0 0 / .6)`.
- **Key art:** show it at its native 16:9. When a layout must crop, use a stored focal point (`object-position`). Never letterbox.
- **Plates:** native ratio, caption below, on Night.
- **No text over images.** Credits and captions go below.
- **Art direction by breakpoint:** the studio hero uses the ensemble poster at every width: on the recto at ≥ 900px, full width above the text below 900px.
- **Failures:** a missing image renders a block at the correct ratio with the title set in display type (Paper-sunk on Paper, a raised Night on Night). Never show a broken-image glyph.
- **Source rules for the team:**
  - Covers ≤ 1600px wide and ≤ 800 KB.
  - Key art ≤ 2560px wide and ≤ 900 KB.
  - JPEG or WebP, sRGB; record the width and height.
  - Never upload print-resolution PNGs. Several current files are 7–16 MB (Appendix A).
- **`next/image`:** give accurate `sizes` for each layout, and use `priority` only on the page's largest image.

### 6.7 Iconography
- Use lucide-react at a 1.5 stroke and 18–20px, only where an icon is faster than a word: close, share, save, reader controls.
- No decorative icons, no emoji.
- Social links are text. Text links use the → glyph.

### 6.8 Motion
Motion explains or confirms. Rare moments may be cinematic; frequent actions are instant.

| Token | Value |
|---|---|
| `--rb-ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` |
| `--rb-ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` |
| `--rb-ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` |
| `--rb-dur-press` / `-hover` / `-ui` / `-sheet` / `-reveal` | 120 / 160 / 220 / 360 / 900ms |

| Element | Motion | Timing | Why |
|---|---|---|---|
| Button press | `scale(0.97)` | 120ms ease-out | Confirms the tap |
| Text-link underline | `scaleX` 0 → 1 from the left | 220ms ease-out | Hover feedback (pointer devices) |
| Linked cover | `translateY(-4px)`, deeper shadow | 280ms ease-out | Like lifting a book off the shelf (pointer devices) |
| Studio hero, first view | Poster `clip-path: inset(0 0 100% 0)` → `inset(0)`; text rises 12px and fades in with a 60ms stagger | 900ms in-out; 500ms ease-out | A rare moment, once per session |
| Mobile menu | Sheet fades in from −8px; links stagger 40ms | 360ms drawer | Used occasionally |
| Plates row | Native scroll-snap; buttons scroll smoothly | Browser | User-driven |
| Reader chrome | Opacity | 200ms ease-out | Gets out of the way |
| Toasts | From −8px with opacity | 220ms ease-out | — |
| Reader page turns, theme switch, filters, masthead on scroll | **None** | — | Frequent; animation would slow them down |

**Rules**
- Animate only `transform`, `opacity` and, for the reveal, `clip-path`.
- Hover effects live inside `@media (hover: hover) and (pointer: fine)`.
- With `prefers-reduced-motion: reduce`: no movement, opacity fades of 150ms or less, reveal off.
- Never animate keyboard-initiated actions.

## 7. Components

New components live in `src/components/rb/`.

### 7.1 Masthead
- **Desktop (≥ 900px):** one 64px bar on Paper: sticky, solid background, with the masthead rule below. Two ends, not a left cluster:
  - Left end: the logo lockup (112–128px).
  - Right end: the navigation, Comics · Journal · Studio, in `ui` type and sentence case. The active item is underlined (1px, 6px offset).
  - Far right (≥ 1200px), after the navigation and a 1px hairline: a crimson text link to the current release, "Breach No. 02 →". It's hidden on the home page, whose hero is the studio's; the navigation then closes the bar alone.
  - The space between the logo and the navigation is the bar's breathing room. Nothing sits beside the navigation on the left or beyond it on the right.
- **Mobile (< 900px):** a 56px bar with the logo and a "Menu" text button (44 × 44 minimum). Nothing else.
- **Menu sheet:** full height, on Paper, beneath the bar.
  - Contents, in order: the links in `display-m`; a current-release card (cover thumbnail plus "Breach No. 02 — Read now"); The Dispatch and Contact; Appearance (Light / Dark); social text links.
  - Behaviour: Esc closes it, focus is trapped, page scroll locks, and focus returns to the button.
- **Articles only:** a 2px violet reading-progress rule along the bottom edge.

### 7.2 Buttons and links

| Variant | Spec |
|---|---|
| Primary | Crimson ground, white text, Public Sans 600 at 15px, padding 14px 22px, min-height 48px, radius 0. Hover uses `crimson-press`; press is `scale(.97)`. **One per view.** |
| Secondary | Transparent, 1px ink border, ink text; Paper-sunk on hover. On dark grounds: a 1px `night-ink` border at 40% and `night-ink` text |
| Text link | `ui` type, ink, with a trailing →. The underline draws on hover and the arrow moves 2px |
| Icon | 44 × 44, with an `aria-label`; `aria-pressed` for toggles |

- **Focus:** a 2px solid outline at a 3px offset, in ink on Paper and `night-ink` on Night and Royal.
- **Disabled:** 40% opacity.
- **Loading:** the label changes ("Subscribing…") and the width holds.

### 7.3 Label, kicker, status
- Label: Public Sans 600, 12px, uppercase, 0.08em tracking, `ink-muted`.
- Kickers join their parts with " · ".
- Status vocabulary is in §5.7.

### 7.4 Cover and `CoverImage`
- Props: `src`, `alt`, `title` (for the fallback), `sizes`, `priority`, and a size of `s`, `m` or `l`.
- Ratio 663/1025, with the shadow for its ground and a lift on hover when it's a link.
- On error, it renders the fallback block (§6.6).
- Alt text: "Cover of Breach No. 02". When the cover is a link, the link's accessible name is the issue name.

### 7.5 Studio hero (home hero)
Giant Ant is the primary reference here (owner: "take a lot more inspiration from this"): one huge, plain-spoken identity statement, then a feature row pairing short human copy and plain underlined links with the art given the stage. No kicker, no caption, no border, no blurb.

- **Statement (full width, bold grotesk):** Public Sans 700, clamp 2.25–5.25rem, line-height 1, letter-spacing −0.035em, across the wrap: "Royal Bird Studios is a comics and animation studio. Art, characters and hard-hitting stories." (The Giant Ant mirror: "Giant Ant is a creative studio. Art, design, animation & ideas." The hyphenated word "hard-hitting" is kept whole with `white-space: nowrap`.)
- **Feature row (12 columns, gap gutter, below the statement):**
  - **Left, columns 1–5:** the studio copy in the sans (17px, 1.6, 36ch), in the studio's own voice: "Based in Abuja, Nigeria. Launched in December 2025 by three creatives. We make comics from African stories past and present, and from the world around us in Nigeria. Animated work is planned." It never describes the series; the series are told below.
  - **Links:** plain text links, underlined at rest like Giant Ant's "See the work.": "Start with Breach No. 01 →" (`/comics/breach`) and "Meet the studio →" (`/about`). No filled button in the hero.
  - **Right, columns 7–12:** the ensemble poster (art-1) at 16:9, vivid and contained inside the content measure (no bleed). It carries the parallax exit lag (`--rb-parallax-y: 40px`) and the first-view clip-in.
- **Below 900px:** statement first, then the poster full width inside the margin, then the copy and the two underlined links stacked.
- **Why (owner decision):** the first section highlights the studio itself instead of the latest release. A release hero repeated the same release, series and artwork that Now publishing and Plates also carried; with the hero on the studio, every series appears once in Now publishing and every artwork appears once on the page.
- **Nothing repeats on the page:** the hero's poster is left out of Plates (the remaining plates are renumbered 01… within the page).
- **First view of the session:** the poster clips in and the text rises once (see §6.8); afterwards the hero is static.
- The poster is the page's LCP, so give it `priority` and accurate `sizes`.

### 7.6 Series spread
- **Text side:**
  - An Oxford rule, then the label row "SERIES · RB 001–002 · SCI-FI · ONGOING".
  - The series logo (max-height 120px), or a `display-l` title.
  - The logline as a deck, then the synopsis in `body-l` with a drop cap (3–5 lines).
  - Compact credits and the issue contents list.
  - Actions: primary "Read No. 01" (or "Continue No. 01 — p. 12" when there's saved progress), plus the text link "About the series →".
- **Image side:** the latest issue's cover at size `l` (420–480px wide on desktop).
- Alternate sides from one series to the next. Below 900px: the cover first (max 320px), then the text.

### 7.7 Issue contents list
- Row: catalogue number (label, tabular) · "No. 02" (`title`) · the issue title or a short logline · the date (compact) · status or progress · →.
- The whole row links to the issue page. Hairline separators; Paper-sunk on hover (pointer devices).
- The current issue reads "You're here". Forthcoming rows aren't links and show the violet status.

### 7.8 Credits
A `<dl>` with the role as a label (`dt`) and the names as body text (`dd`), in two columns from 560px. Order and omissions follow §5.3.

### 7.9 Plates
- **Ground:** Night.
- **Head:** the label "PLATES", the heading "From the drawing board", previous/next text buttons and a counter ("03 / 08").
- **Gallery:** one continuous horizontal scroll-snap row of every plate. The ensemble poster (art-1) is plate 01 and the first slide; there is no separate opener above the row (owner decision: the opener + row split read as two sections of images, and the counter started at 02 while plate 01 sat above it).
  - Plate height `clamp(240px, 42vw, 560px)`, width from the ratio; 24px gap; scroll-padding at the page margin.
  - A caption below each plate: the label "PLATE 04" plus small text. Numbering runs 01–08 across the whole row.
  - The plate nearest its snap line is at full strength; its neighbours rest dimmed (0.55, 0.97 scale) through the scroll-linked focus animation.
  - Nothing repeats on the page: the home hero's ensemble poster is left out of the home gallery (the remaining plates are renumbered 01… within the page).
- **Controls:** Previous / Next step one plate with a smooth scroll (instant under reduced motion); ArrowLeft / ArrowRight on the focused row do the same; the counter tracks the nearest plate (01 / 08 at rest).
- **Accessibility:** the row is a scroll region (`role="region"`, `aria-label="Plates"`), focusable, and arrow keys step it.
- No autoplay, no letterboxing, no overlays.

### 7.10 Statement
- Royal ground.
- One sentence in `display-l`, about 20 characters per line, e.g. "Myths, cities and futures from across the continent."
- An attribution label and the text link "About the studio →".
- One per page at most.

### 7.11 Journal lead and list
- **Lead (≥ 900px):** a 3:2 image across 7 columns, with text across 5: label (category · date), headline in `display-m`, deck, byline.
- **List rows:** date (label, tabular) · title (`title`) · deck (`small`) · category (label). An optional 120px thumbnail at ≥ 900px.
- Images are studio art only, and credited.

### 7.12 Article
- **Header, all on one left edge:** kicker (category · date), headline (`display-m` or `display-l`), deck, then a byline line such as "By Name · 23 December 2025 · 6 minute read".
- **Lead figure:** up to 10 columns, captioned.
- **Body:**
  - `body-l` at 68ch, with a drop cap. `h2` uses `heading`; `h3` uses `title`.
  - At most one pull quote (`display-m` italic, between hairlines).
  - Figures may break the measure out to 10 columns.
- **Contents:** only when there are three or more `h2`s. Sticky in the left margin at ≥ 1200px; a "Contents" disclosure under the byline otherwise. No floating button.
- **End matter:** tags as text links; like, save and share; an author note; one "Next in the journal" entry.

### 7.13 The Dispatch (newsletter)
- **Layout:** Paper-sunk, with an Oxford rule above.
  - Left: the name in `display-m`, and one line: "One letter per release: new issues and notes from us. Nothing else."
  - Right: a visible "Email address" label, a 16px input (52px tall), the primary button "Subscribe" and a privacy note.
- **States:**
  - Sending: the label reads "Subscribing…" and the button is disabled.
  - Success: the form is replaced by "Check your inbox to confirm your subscription."
  - Error: an inline message, announced with `aria-live`.
- Email only. No name field.

### 7.14 Colophon (footer)
- Night ground. The bird mark (dark lockup) with "Comics and animation from Abuja, Nigeria."
- Three columns:
  - **Read:** Comics, Journal, The Dispatch.
  - **Studio:** About, Contact, Press and licensing.
  - **Legal:** Privacy, Terms, Cookies.
- A row of social text links: Instagram · YouTube · TikTok · X · LinkedIn.
- Bottom line: "© 2026 Royal Bird Studios" · the contact email · Appearance: Light / Dark.

### 7.15 Share
- One "Share" button.
- Where supported, it calls `navigator.share({ title, text: logline, url })`.
- Otherwise it opens a small menu: Copy link (confirms with "Copied") · WhatsApp · X · Email.

### 7.16 Save and like
- Icon buttons with `aria-pressed`.
- Like counts appear from 10 likes.
- No public view counts.
- No star ratings until a rating feature exists with at least 10 ratings per issue.

### 7.17 Reader
- **Keep** the layout, controls, shortcuts and instant page turns. Restyle the chrome with Night tokens; the canvas uses `--rb-reader`.
- **Full-screen states, with no site chrome:**
  - Opening: "Opening Breach No. 01…".
  - Preparing: progress plus "Preparing pages · 12 of 24". Polling stops after about 30 seconds without progress.
  - Unavailable: "This issue isn't ready to read yet." with Try again and Back to the issue.
  - Error.
- **End of issue:**
  - The label "END OF BREACH NO. 01".
  - The next issue's cover with the primary "Continue to No. 02". If there's no next issue: "No. 03 is in the works", with The Dispatch signup.
  - Secondary: "Back to the series".
- **Continue reading:** with saved progress, the issue page's primary action becomes "Continue No. 01 — p. 12".

### 7.18 System pages
- 404 and error pages on Paper, rendered inside the site shell.
- A kicker ("ERROR 404"), a `display-l` headline ("Page not found" or "Something went wrong"), a one-sentence explanation, and a primary and a secondary action.

### 7.19 Forms
- Visible labels in label style above the fields.
- 16px inputs with a 1px `ink-muted` border and a 2px ink focus outline at a 2px offset.
- Errors in crimson below the field, linked with `aria-describedby`.

### 7.20 Toasts
- Night ground, `night-ink` text, 15px, radius 0.
- Top centre on mobile, top right on desktop.

## 8. Pages

### 8.1 Home `/`

| # | Section | Ground |
|---|---|---|
| 1 | Masthead | Paper |
| 2 | Studio hero (§7.5) | Paper |
| 3 | Now publishing: one series spread per series (§7.6); "No issues are published yet." if there are none | Paper |
| 4 | Plates (§7.9): every plate except the studio hero's poster, which is already on the page | Night |
| 5 | From the journal: a lead and 3 entries; hidden until there are three real posts | Paper |
| 6 | Statement (§7.10) | Royal |
| 7 | The Dispatch (§7.13) | Paper-sunk |
| 8 | Colophon (§7.14) | Night |

Without the journal, the order is: 1 → 2 → Statement → Now publishing → Plates → The Dispatch → Colophon. This keeps Night and Royal apart.

**Removed:** the slogan headline, the fanned cover stack, the numbered issue list, the "Latest issues" grid, the value props and the letterboxed slideshow.

```
DESKTOP, 1440

▲ ROYAL BIRD              Comics    Journal    Studio
────────────────────────────────────────────────────────────────────────────
Royal Bird Studios is a comics
and animation studio. Art,
characters and hard-hitting stories.

Based in Abuja, Nigeria.               ┌───────────────────────────────────┐
Launched in December 2025 by           │                                   │
three creatives. We make comics        │       ENSEMBLE POSTER · 16:9      │
from African stories past and          │       contained on the grid       │
present, and from the world            │                                   │
around us in Nigeria. Animated         └───────────────────────────────────┘
work is planned.

Start with Breach No. 01 →   Meet the studio →

════════════════════════════════════════════════════════════════════════════
────────────────────────────────────────────────────────────────────────────
NOW PUBLISHING

┌────────────┐   SERIES · RB 001–002 · SCI-FI · ONGOING
│            │   [ BREACH logo ]
│   COVER    │   A thief scarred by her past takes on the Regime.
│    (l)     │
│            │   RB 001   No. 01                         Dec 2025     →
│            │   RB 002   No. 02                         New          →
└────────────┘   [ Read No. 01 ]   About the series →
```

```
MOBILE, 390

▲ ROYAL BIRD          Menu
──────────────────────────
Royal Bird Studios
is a comics and
animation studio.
Comics, characters
and the occasional
body swap.
┌────────────────────────┐
│  ENSEMBLE POSTER 16:9  │
└────────────────────────┘
Based in Abuja, Nigeria.
Launched in December 2025
by three creatives. We make
comics from African stories
past and present, and from
the world around us in
Nigeria. Animated work is
planned.
Start with Breach No. 01 →
Meet the studio →

### 8.2 Comics `/comics` (the catalogue)
- **Header (Paper):** "Comics" in `display-l`, a short introduction naming the two series ("A science-fiction thriller from a future Nigeria. A body-swap comedy that starts at a Lagos festival. Two series, published from Abuja.") and a count line: "2 series · 3 issues · 73 pages". No kicker.
- **Series:** a full spread for each series, with every issue's cover (size `m`) in reading order beneath the text.
- **Forthcoming:** a band, once an issue is announced.
- **Index:** a compact table of every issue by catalogue number, e.g. RB 001 · Breach No. 01 · Dec 2025 · 24 pages.
- **Removed:** the duplicate "Featured titles", the genre chips, search and sort (until the §10 thresholds), the quick-look modal and the closing call-to-action band.

### 8.3 Issue page `/comics/[slug]`

```
ROYAL BIRD · BREACH · RB 001

┌──────────────┐   NO. 01 OF 02 · SCI-FI · ALL AGES
│              │   [ BREACH logo ]                          No. 01
│              │   A thief scarred by her past takes on the Regime.
│    COVER     │   In a futuristic Nigeria, a young woman named Onari …
│     (l)      │
│              │   WRITTEN BY  Name        ART BY  Name
│              │   24 pages · About 5 minutes · December 2025
└──────────────┘   [ Read No. 01 ]   Save   Share

════════════════════════════════════════════════════════════════════════════
────────────────────────────────────────────────────────────────────────────
FIRST PAGES    [ p1 ]  [ p2 ]  [ p3 ]  [ p4 ]

IN THIS SERIES
RB 001   No. 01                                   Dec 2025   You're here
RB 002   No. 02                                   New                  →

ALSO FROM ROYAL BIRD
[cover]  Swapped — A lawyer and a lobbyist swap bodies at a Lagos festival …
```

- **Top:** the running head, then the spread.
  - Cover across 5 columns.
  - Text across 6 columns, offset by 1: the kicker; the series logo or title with the issue numeral (`display-m`, violet); the deck; the synopsis with a drop cap; credits; the specs line; and the actions (primary Read or Continue, a save icon, Share).
- **First pages:** four page thumbnails from the reader manifest. Each opens the reader at that page.
- **Then:** In this series (the contents list), The cast (once the data exists) and Also from Royal Bird (other series, compact).
- **Mobile:** the cover first (72vw), then the text. A sticky bottom bar with the primary action appears once the inline button scrolls out of view.
- **Removed:** the stars, like and view counts, duplicate genre badges, crimson status badges and the four share buttons.

### 8.4 Reader `/comics/[slug]/read`
As specified in §7.17.

### 8.5 Journal `/blog`
- A header ("Journal" and one line), the lead entry, then the list (§7.11).
- "Older entries →" once there are more than 12 posts.
- A category filter only per §10.
- Hidden from the navigation and the home page while there are no real posts (**TBD**, §13).

### 8.6 Article `/blog/[slug]`
As specified in §7.12. The next entry replaces the "Enjoyed this story?" band.

### 8.7 Studio `/about`
1. **Opener (Night):** the ensemble poster, full-bleed, with a caption.
2. **"The studio" (Paper):** label "The studio" and a display line ("Comics and animation, built in Abuja."). Below it a feature grid: the deck opens the left column in the studio's own voice ("We're a comics and animation studio in Abuja, Nigeria. We launched in December 2025 as a team of three creatives. We publish two ongoing series, Breach and Swapped.") and the story runs down the right column in four short paragraphs: what Breach is; what Swapped is; the honest state of animation ("We started with comics; animated work is planned."); and what the studio draws on ("We draw on African storytelling: historical and contemporary African stories and characters, and the world around us here in Nigeria. Our comics are made to read fast and land hard."). Links: "Read Breach" and "Read Swapped". The three founders' names, roles and portraits still need owner facts.
   - **Confirmed studio facts (owner):** Sandra Green is a real writer; Royal Bird was launched in December 2025 by a team of three creatives; there is no animation work yet, only plans; "inspired by African storytelling" means historical and contemporary African stories and characters, drawn mostly from the environment around the studio in Nigeria. Never claim finished animated work until it exists.
   - **Breach crew (owner, names normalised to sentence case):** Story and script: Akano Charles Unr and Akano Victor C. · Art and colours: Emmanuel Ochenjele and Nebede Cartzbyneo · Concept art: Suleiman Bashir · Editor: Sandra Green · Created by Akano Charles. Shown on both Breach issues and the Breach spread via `SERIES_CONTENT.breach.credits`. Swapped credits stay as they are (Written by Sandra Green, Art by Emmanuel Ochenjele). Confirm the spellings of "Akano Victor C.", "Nebede Cartzbyneo" and "Akano Charles".
3. **"How a page is made":** heading, deck ("Six passes take a story from script to finished page.") and Script → Thumbnails → Pencils → Inks → Colours → Letters, each with one punchy line and a real work-in-progress image once supplied.
4. **"Animation" (Night):** selected animated work as 16:9 stills with title, year and a link to watch (YouTube), captioned like plates. Shown once there's at least one public piece.
5. **"People":** portraits (4:5), names and roles.
6. **Statement (Royal):** "A future Nigeria. A Lagos body swap. Comics that hit."
7. **"Work with us" (Paper):** ownership line ("Every comic, character and page of artwork on this site is ours."), invitation deck ("Licensing, press, a collaboration or a hello: write to us."), inbox note ("We take press kit requests and submissions in the same inbox.") and contact details (email, phone, address). Press kit download and submissions policy once supplied.

Animation (4, Night) and the Statement (6, Royal) must stay apart (§6.3). If either is missing, keep a Paper section between any remaining Night and Royal sections.

**Removed:** the stats strip, the emoji cards, the numbered creed, the "Let's create" copy and the non-working form.

### 8.8 Legal pages
A prose template: the kicker "LEGAL", a `display-m` title, "Last updated 8 December 2025", and a 68ch body with `h2` sections. No panels or grids.

### 8.9 404 and error
As specified in §7.18.

## 9. Content model

| Field | Entity | Used by | Today | Action |
|---|---|---|---|---|
| `catalogueNumber` | Issue | Kickers, lists, index | — | Derive it from publication order in the frontend now; store it later |
| `issueNumber` | Issue | Everywhere | Exists | Display it as "No. 02" |
| `seriesTitle`, series slug | Issue | Everywhere | Exists (titles API) | Use these instead of the free-text `title` |
| `logline` | Series, issue | Spreads, deck | — | Add it (≤ 25 words). Fallback: the first sentence of the synopsis |
| `coverLine` | Issue (optional) | — (was the cover story; studio hero does not use it) | — | Add it. Fallback: `logline` |
| `description` | Issue | Issue page | Exists | Fix casing and punctuation (Breach No. 02's synopsis has a sentence starting in lower case and no final full stop). Collapse line breaks (Swapped's) |
| Credits: `writer`, `artist`, `colourist`, `letterer`, `coverArtist`, `editor` | Issue | Credits | `writer` and `artist` exist | Add the rest. "John Doe" on Breach is a placeholder. Normalise casing |
| `cover` with width and height | Issue | Covers | URL only | Store the dimensions; enforce the §6.6 source rules |
| `keyArt` (url, width, height, focal point, credit) | Series | Data only (the loads key art; plates use their own list) | Hard-coded in `featured-art.ts` | A typed content file first, data later |
| `seriesLogo` | Series | Titles | Baked into the covers | Export a transparent PNG or SVG per series |
| `releaseStatus`, `releaseDate` | Issue | Status, forthcoming | `availability: "Completed"` | Add released or forthcoming, with a date or season |
| Preview pages | Issue | First pages | The reader manifest (once processed) | Use pages 1–4 |
| `ageRating`, `genres` | Issue | Specs line | Exist | Display genres in title case |
| Plates (image, size, number, series, issue, page, artist, caption) | Site | Plates | `featured-art.ts` (url and title) | Extend the content file |
| Post deck, byline, image caption and credit | Journal | Journal | Partly | Add caption and credit; consolidate the categories |
| Team (name, role, portrait, bio) | Studio | Studio page | — | A static content file |
| Animation projects (title, year, still, video URL, credits) | Studio | Studio page | — | A static content file |
| Contact details, socials, address | Site | Colophon, Studio | Duplicated across components | One `src/lib/site.ts` |

## 10. Scaling rules

| When | Then |
|---|---|
| ≤ 5 series | The home page shows every series as a full spread |
| ≥ 6 series | The home page shows the 3 latest series as spreads plus "All series →"; the catalogue becomes a cover grid grouped by series |
| ≤ 6 issues in a series | The contents list shows all of them |
| ≥ 7 issues in a series | The latest 5, plus "All issues" |
| ≥ 10 titles | The catalogue gets a genre filter and sorting |
| ≥ 25 titles | The catalogue gets search |
| < 3 real journal posts | No journal section on the home page |
| ≥ 12 posts, with ≥ 3 categories of ≥ 3 posts each | A category filter on the journal |
| < 4 plates | Plates shows the opener only |
| < 10 likes | The count is hidden |
| ≥ 3 public animation projects | Animation gets its own page and a navigation item (Comics · Animation · Journal · Studio) |

## 11. Accessibility and performance

**Accessibility (WCAG 2.2 AA)**
- Colour pairs as verified in §6.2.
- Minimum text 12px; inputs 16px; touch targets 44 × 44.
- Visible focus on every interactive element (§7.2). The landmarks and skip link stay.
- Alt text: covers read "Cover of Breach No. 02"; plates describe the scene; decorative images get `alt=""`.
- Reader: shortcuts listed in a help overlay; right-to-left support kept.
- Motion follows §6.8.

**Performance budgets**

| Metric | Budget |
|---|---|
| LCP (p75, mid-range Android on 4G) | ≤ 2.5s |
| CLS | ≤ 0.05; every image reserves its ratio |
| Hero image transfer | ≤ 250 KB (AVIF or WebP at 1600w) |
| Cover in a list | ≤ 120 KB at its rendered size |
| Fonts | 2 families, latin subset, `display: swap` |
| Client JavaScript on the home page | Server components by default; client islands only for the menu, plates controls, newsletter and share |
| CSS | One token file plus component styles; retire the 4,100 lines of legacy CSS |

## 12. Implementation plan

| Phase | Scope |
|---|---|
| 0 — Fix what's broken (in progress) | Mobile nav overflow; heavy images and graceful fallbacks; reader polling, full-screen states and contrast; reading progress for first-time readers; contact details; branded 404 and error pages; zero counts; iOS input zoom; empty contents |
| 1 — Foundations | `tokens.css`, fonts and base element styles; Button, Label, rules and `CoverImage`; utilities (`formatIssueTitle`, `catalogueNumber`, long and compact dates, the logline fallback); the Masthead with its menu sheet; the Colophon |
| 2 — Home | Studio hero, series spread, contents list, credits, plates, statement, The Dispatch |
| 3 — Comics | Catalogue page, issue page, reader states, end of issue, continue reading |
| 4 — Editorial | Journal, article, Studio, the legal template, the 404 and error restyle |
| 5 — Clean-up | Remove Anton, the legacy CSS (`lab.css`, `landing-v2.css`, `ink.css` and the public-site Tailwind overrides) and the 19 unused components |

**Prototype setup (proposed)**
- Build on a new branch in a separate worktree, served on port 3002 next to the current site on 3001, for side-by-side review. This needs the current uncommitted work committed first (§13).
- New code lives in `src/components/rb/`, `src/styles/rb/`, `src/lib/editorial.ts` and `src/content/`.
- Pages migrate one at a time; the old shell stays until phase 5.

**Each phase is done when:**
- There are screenshots at 390, 768 and 1440px, in light and dark.
- There's no horizontal overflow.
- Lighthouse accessibility scores 95 or higher.
- Typecheck and tests pass.
- There are no console errors.

## 13. Open decisions

**Decided (15 December 2026)**

| # | Decision | Outcome |
|---|---|---|
| 1 | Public contact email | **hello@royalbirdstudios.com** everywhere (`src/lib/site.ts`) |
| 2 | Positioning | **A comics and animation studio** (§4) |
| 3 | Placeholder journal posts | **Unpublish the 4 stubs.** Keep the 3 full posts, but replace their third-party character images |
| 4 | Swapping in the optimised images | **The agent uploads** the optimised files to UploadThing, updates `featured-art.ts` and points the two covers at the new files |

**Open**

| # | Decision | Options | Recommendation | Needed by |
|---|---|---|---|---|
| 5 | Newsletter name | The Royal Bird Dispatch / other | The Royal Bird Dispatch | Phase 2 |
| 6 | Catalogue number format | RB 001 / other | RB 001 | Phase 1 |
| 7 | Series key art | Chosen per series | Breach: art-5 (the sunset standoff); Swapped: art-8 | Phase 2 |
| 8 | Display face | Newsreader only / license a display serif | Start with Newsreader | After the prototype review |
| 9 | Series logo files | Export transparent logos | Yes | Phase 2 |
| 10 | Loglines, cover lines and full credits | The writers supply them | — | Phase 2 |
| 11 | Prototype setup | Commit the WIP; a worktree on :3002 | Yes | Before phase 1 |
| 12 | A higher-resolution Breach No. 01 cover | The current file is 540 × 835 | Supply one ≥ 1600px wide | Phase 2 |

## Appendix A — Asset inventory

Bold marks files outside the §6.6 source rules.

| ID | Content | Pixels | Ratio | File | Proposed role |
|---|---|---|---|---|---|
| `royal-bird` (art-1) | Ensemble lineup with logo | 6699 × 3731 | 16:9 | 2.0 MB JPEG | Plates opener; Studio opener |
| `breach-cover` (art-2) | The Breach crew on orange | 2560 × 1440 | 16:9 | 0.2 MB JPEG | Plate; alternative key art |
| `breach-1` (art-3) | The two leads in a green panel | 5342 × 3000 | 16:9 | **7.2 MB PNG** | Plate |
| `breach-art-a` (art-4) | A dive through an electric burst | 4800 × 2700 | 16:9 | **11.7 MB PNG** | Plate |
| `breach-art-b` (art-5) | Standoff at sunset | 4800 × 2700 | 16:9 | **15.6 MB PNG** | Series key art (Breach) |
| `breach-2` (art-6) | Action panel with speed lines | 5342 × 3000 | 16:9 | **10.7 MB PNG** | Plate |
| `breach-art-c` (art-7) | Close-up, red-lit panel | 4800 × 2700 | 16:9 | **12.4 MB PNG** | Plate |
| `swapped` (art-8) | The Swapped trio | 2560 × 1440 | 16:9 | 0.6 MB JPEG | Plate |
| Cover RB 001 | Breach No. 01 | **540 × 835** | 0.647 | 0.1 MB JPEG | Needs a high-resolution file |
| Cover RB 002 | Breach No. 02 | 2556 × 4047 | 0.632 | 2.3 MB JPEG | OK; optimise |
| Cover RB 003 | Swapped No. 01 | 2716 × 4202 | 0.646 | **12.2 MB PNG** | Optimise (it causes broken images today) |

## Appendix B — Glossary

- **Catalogue number:** the imprint-wide edition number (RB 001), like a spine number.
- **Colophon:** the block of credits and publishing details; here, also the footer.
- **Cover line:** the one-sentence hook for an issue (`coverLine` in the catalogue); no longer shown on the home page since the studio hero replaced the cover story.
- **Deck:** the italic sentence under a headline.
- **Ground:** a section's background: Paper, Night or Royal.
- **Kicker:** the short label above a headline.
- **Logline:** a one-sentence summary of a series or issue.
- **Oxford rule:** a thick rule above a thin one, used to open a section.
- **Plate:** a numbered, captioned piece of artwork.
- **Running head:** the label line at the top of an issue page.
- **Spread, verso, recto:** two facing pages. The left (verso) carries the type and the right (recto) the image.
