# Copy review and proposed direction

Review only — no site copy has been changed. This document records what the Edition prototype says today, why it reads bland and generic, and the direction proposed before any rewriting starts.

Surfaces reviewed: home (studio hero, Now publishing spreads, plates, journal teaser, statement, Dispatch), comics catalogue, the three issue pages, reader states and end-of-issue screen, journal index and all three published posts, Studio page, privacy and terms, masthead, menu sheet, colophon, 404 and error pages, and page metadata. Copy sources: strings in components and pages, `src/content/catalogue.ts` and `plates.ts`, and database-backed series and journal content.

## 0. Confirmed direction (owner, after review)

- **Voice:** an editorial structure with a punchier, comics-native voice — **third person, no first person**.
- **Hero:** approved — kicker removed, poster contained and captioned, copy leading with the studio and naming the actual work.
- **Journal:** keep the current posts for now; better content and structure come later.
- **References named by the owner (the feel):** Giant Ant (giantant.ca), Studio Trigger (st-trigger.co.jp), Aardman (aardman.com), Cartoon Saloon (cartoonsaloon.ie). What we take from them is written into `direction.md` §4: a blunt identity line, characters and work on stage, craft and city visible, a feature-page layout, a wink where it earns one.
- **Studio facts confirmed by the owner:** Sandra Green is real; Royal Bird was launched in December 2025 by a team of three creatives; there is no animation work yet, only future plans; "inspired by African storytelling" means historical and contemporary African stories and characters, drawn mostly from the environment around the studio in Nigeria; Swapped keeps its original synopsis (or parts of it). These are now in the hero and Studio copy.
- **Voice amendment (owner):** the studio speaks in the first person about itself (we / our / us), including "Our comics are made to read fast and land hard."; the hero identity statement and SEO metadata stay in the nameplate third person. Applied across the Studio page, hero lead, colophon, Dispatch line and Journal lede. A later copywriting-skill self-check pass tightened the hero lead, statement, Studio deck and story, catalogue lede and reader notice (AI-tell fixes: stacked fragments, colon reveal, passive openers, anaphora).
- **Status:** applied to the static site copy and the hero/Studio layouts, then adjusted by the owner: the comic blurbs were reverted to the previous copy; the hero caption was removed; the hero became a Giant Ant-style bold grotesk statement ("Art, characters and hard-hitting stories.") with a studio-only lead; em dashes were removed from all visible copy (titles now use a middle dot); Breach's crew credits were added from the owner's list, Swapped's kept. Still pending: the three founders' names/roles/portraits, journal content, legal copy, plate titles and credits, press and submissions specifics, confirmation of the normalised Breach crew spellings.

## 1. Verdict

The copy is thin for two reasons at once, and they reinforce each other:

1. **The site keeps repeating the same three facts.** Across every page the reader is told: comics and animation, Abuja, African storytelling — restated in the hero, the meta line, the Studio page, the metadata and the footer, plus a statement ("Myths, cities and futures from across the continent.") that sounds like a different institution altogether. Nothing on the next page is new information.
2. **There is almost no substance behind the words.** No people, no history, no reason for the studio's existence, no working process, no point of view, no real journal. Where specifics appear (Onari, Yubanna, High Rise City, a Lagos festival, bracelets) they are buried under stock phrasing ("scarred by her past", "takes on the Regime", "a comedic quest for self-acceptance"). The copy sounds written around the studio rather than by anyone who works there.

The few genuinely good lines on the site show what good looks like here: "Two thieves, one High Rise City, and a general already on their trail." and "One letter per release: new issues and notes from the studio. Nothing else." Concrete, plain, human. That is the register to build on.

## 2. What the site says today

| Surface | What it says | Note |
|---|---|---|
| Home hero | Kicker "THE STUDIO"; "Comics and animation from Abuja."; "Royal Bird Studios makes comics and animated films, inspired by African storytelling."; buttons "About the studio" / "Read our comics"; "Comics & animation studio · Abuja, Nigeria" | 28 words, three mentions of Abuja, two of "comics and animation", two of "studio". The kicker adds nothing. The poster bleeds off the right edge. |
| Now publishing / catalogue spreads | Label row, title, logline, synopsis, credits, contents, buttons | Loglines and synopses are drafts or database text full of stock phrases; Breach has no art credit (placeholder filtered out). |
| Plates | "From the drawing board", "PLATE 01 Breach", "PLATE 02 Breach — No. 01" … | Captions carry only the series name. No plate title, page, artist or description of what you are looking at. |
| Journal teaser / Journal | "Notes from the studio: process, craft and the stories behind Royal Bird." + three posts | The three posts are old placeholder articles: they call the company "Royalbird Studios", invent series ("Anansi's Web", "Ubuntu Lines"), use emoji headings and listicle formats, and contradict the actual catalogue. All dated the same day. |
| Statement (home + Studio) | "Myths, cities and futures from across the continent." | A slogan, and about neither of the two series (a science-fiction thriller and a Lagos body-swap comedy). |
| Studio page | "ABOUT / The studio / Royal Bird Studios is a comics and animation studio in Abuja, Nigeria, inspired by African storytelling. We make comics and animated films." | Two sentences, one of which repeats the positioning. Then "How a page is made": six dictionary definitions of Script, Thumbnails, Pencils, Inks, Colours, Letters that could describe any studio. Statement repeated. "Work with us": three lines of boilerplate. No people, no history, no animation, no work. |
| Dispatch | "The Royal Bird Dispatch / One letter per release: new issues and notes from the studio. Nothing else." | One of the strongest pieces of copy on the site: concrete, quiet, human. |
| Colophon | "Comics and animation from Abuja, Nigeria." | Repeats the hero. |
| Issue pages | Logline + synopsis from the database; credits; "Not available to read yet / Check again" | "Check again" is terse. Breach No. 02's synopsis ends "it is obvious something must be done to save the people." |
| Reader / end of issue | "This issue isn't ready to read yet. Its pages are still being prepared. Please check back soon." / "The next issue is in the works." | Serviceable, a little flat. Copyedit pass: "We're still preparing its pages. Check back soon." |
| Catalogue | "Original comics from Abuja, published one issue at a time." / "2 series · 3 issues · 73 pages" | "One issue at a time" is a claim nobody can check; the lede gives no orientation. |
| Metadata | "African-inspired comics, graphic novels and stories from Royal Bird Studios." | Drops animation; "graphic novels" appears nowhere else. |
| 404 / error | "The page you're looking for isn't in the catalogue." / "We couldn't load this page. Please try again." | Fine. |
| Legal | Privacy Policy, Terms of Service | Generic template text that describes things the site does not have (accounts, a Data Protection Officer, cookie categories, arbitration). |

## 3. Diagnosis

- **Repetition instead of progression.** The positioning sentence is the hero deck, the meta line, the Studio lede, the Studio metadata and the footer. The reader learns everything about Royal Bird in the first screen and nothing new after it.
- **Abstraction where the work should be.** The direction says "the worlds are the selling point", but the interface describes the work with unnamed "a lawyer", "a lobbyist", "a thief" and adjectives like "charismatic", "ruthless", "daring". Concrete nouns (Onari, Yubanna, the High Rise City, the Forsaken, a Lagos festival, the bracelets) exist in the data and barely make it onto the page. Swapped's synopsis is the only place with real texture, and it is buried in one long sentence ending in "a comedic quest for self-acceptance".
- **Nobody is in the copy.** Only two people are named on the whole site, and only in credit lines. There are no founders, no team, no opinions, no "we", no reason why this studio exists, no story about the name, no one explaining a drawing choice. The Studio page's "How a page is made" is a glossary, not an account of how Royal Bird works.
- **No value is offered.** Nothing tells the reader why these stories, why now, why from Abuja, what is coming, how often issues appear, or what the animation work is. The journal promises "process, craft and the stories behind Royal Bird" and delivers generic essays about sequential art.
- **Placeholder content is presented as real.** The three journal posts are the clearest example: wrong company name, invented series, emoji, hashtags, an "AI-Assisted Creation" section. They damage trust more than any headline can repair.
- **The house style over-corrected.** The direction's "Voice" section banned hype words (rightly) but kept "no slogans" and then used slogans ("Myths, cities and futures…", "Comics and animation from Abuja."). Short, safe, abstract sentences feel like placeholder copy because, in practice, they were: the loglines and cover lines were marked DRAFT and never replaced.
- **Labels decorate instead of inform.** "THE STUDIO", "THE CATALOGUE", "THE JOURNAL", "FROM THE DRAWING BOARD" restate the heading below them. The hero's "THE STUDIO" is the clearest to remove.
- **Hero composition.** The poster is pushed off the right edge, the text column is short and sits far from it, and there is no editorial structure (no scale contrast, no dateline, no caption, no rule) to hold the two sides together. It reads like two blocks in a flex row, not a front page.

## 4. Proposed direction

### 4.1 Voice: the working studio

**The editor's red pen, held by the people making the comics.** First person plural, plain words, concrete detail, an opinion kept on a short leash. Warm without gush. Confident because it is specific, not because it is loud. Think a good indie publisher's newsletter or a Criterion note — not a brand manifesto.

| Write | Not |
|---|---|
| Onari and Yubanna plan a robbery against the Regime. A general is already on their trail. | A thief scarred by her past takes on the Regime. |
| Two comics so far: a science-fiction thriller set in a future Nigeria, and a comedy about a lawyer and a lobbyist who swap bodies at a Lagos festival. | A comics and animation studio in Abuja, Nigeria, inspired by African storytelling. |
| In the studio: Sandra writes the script, breaks it into pages... | Script: the story broken into pages and panels. |
| One letter per release: new issues and notes from the studio. Nothing else. | Stay in the loop with exclusive updates! |
| We draw the Nigeria we live in, and a few we are worried about. | Myths, cities and futures from across the continent. |

**Rules.**

1. **Name it.** Characters, places, people and tools get their names whenever they are known. "A thief" becomes "Onari". "The studio" becomes "Sandra" or "we".
2. **One new thing per surface.** The sentence "a comics and animation studio in Abuja" appears once on the site (Studio page opening and metadata). Every other surface carries information you cannot get from the last one.
3. **First person, second person.** "We make…", "Start with…", "Write to us…". Contractions are allowed. Address the reader directly when giving them something to do.
4. **Verbs over adjectives.** Ban the stock phrases the current copy leans on: "scarred by a past", "takes on", "daring mission", "ruthless general", "quest for self-acceptance", "inspired by", "from across the continent", "worlds", "stories" used as filler. Keep the existing ban list (legend, tapestry, magic, journey, epic, etc.), no emoji, no exclamation marks.
5. **Honest about scale.** Two series, three issues. Don't inflate; a small catalogue is fine when the work is described well. Confidence comes from specifics, not volume.
6. **Rhythm.** Vary sentence length. No three punchy fragments in a row. A headline can be a full sentence; a paragraph can be one line.
7. **Editorial furniture classifies.** Kickers and labels exist only where they carry information a reader uses (series, issue number, status, section). Remove decorative kickers such as "THE STUDIO".
8. **Say something only Royal Bird would say.** If a line could sit on any publisher's website, rewrite it or cut it.

### 4.2 What each surface is responsible for

| Surface | Job | Shape |
|---|---|---|
| Home hero | Introduce the studio and its two comics in a human voice | No kicker. One display headline that is a real sentence with a point of view; a short lead that names the works and one concrete thing about each; one primary action ("Start with Breach No. 01") and one secondary ("The studio →"); no meta line restating the positioning. Image contained, not bled. |
| Now publishing / series spreads | Sell the work | Logline: named protagonist + want + obstacle (≤ 25 words). Synopsis: 2–4 sentences of plot with names and places, no editorial adjectives. Complete credits. |
| Plates | Tell the reader what they are looking at | "Plate NN — Title. Series No. NN, p. NN. Art by Name." once the studio supplies titles, pages and artists. |
| Journal | Show the studio thinking | Real notes from the people making the work — or none at all. Index lede describes what those notes actually are. |
| Statement | State a point of view | One sentence in the studio's own voice with a verb and a concrete noun; needs the founder's words, not ours. |
| Studio page | The whole story: who, why, what, how, who does it, how to work with us | See 4.4. |
| Catalogue lede | Orient the reader | What is here, which issue to read first and why. Nothing that cannot be checked. |
| Issue pages | Hook + facts | Logline and synopsis rewritten at source; credits complete; one consistent "not ready yet" phrasing. |
| Shell, Dispatch, 404, error | Quiet and functional, with one or two human touches | Colophon tagline should not repeat the hero. |
| Metadata | Accurate to the positioning | Mention comics and animation; one consistent wording. |
| Legal | Accurate, plain language | Reviewed against what the site actually stores and does. Separate job from voice. |

### 4.3 Hero: content and design

- **Remove** the "THE STUDIO" kicker.
- **Copy:** the headline should not restate the positioning or repeat "Abuja" more than once. Drafts (to be finalised with the studio, using known facts only):
  - A (recommended — working studio): headline **"We publish the comics we want to read."** Lead: "Royal Bird Studios is a small comics and animation studio in Abuja. Our first two series are Breach, a science-fiction thriller about a thief named Onari and a general already on her trail, and Swapped, a comedy that starts when two strangers trade bodies at a Lagos festival." Actions: **Start with Breach No. 01** / **The studio →**.
  - B (maker's note): headline **"Comics, drawn in Abuja."** Lead: "Royal Bird Studios makes comics and animated films in Abuja. Two series are out: Breach and Swapped. Here is where to start." Shorter, more typographic; relies on the spreads below for detail.
  - C (point of view): a first-person manifesto line from the founder(s) once they have given us their words.
- **Image:** stop the bleed. Sit the poster inside the content measure on the recto, treat it as a plate with a caption or credit line underneath ("The Royal Bird Studios cast" or similar), and let the page margins hold it. It stops the image looking pushed against the page edge and gives it the same editorial status as the Plates.
- **Design:** make the hero read like a front page, not two blocks in a row:
  - a larger optical-size serif headline with tighter leading as the anchor;
  - a clear hierarchy: headline, lead, actions, one small dateline only if it adds a fact (e.g. founded year once known);
  - visible editorial structure: a hairline or rule, a caption under the image, alignment on the 12-column grid (text cols 1–6, image cols 8–12 inset, no bleed);
  - fewer, stronger actions: one filled primary, one text link;
  - mobile keeps poster-first, full-width button, the same copy order.
  The exact treatment will be drafted and shown before the rest of the site is rewritten.

### 4.4 Studio page: from two sentences to a real page

Proposed outline (copy to be written after the intake; nothing invented):

1. **Opener** — the ensemble poster and caption (keep).
2. **The studio** — three or four short paragraphs: what Royal Bird is, where and when it started, why comics *and* animation, what the name means, what it is trying to add to Nigerian and African comics. This is the one place the positioning sentence lives.
3. **What we make** — comics (Breach, Swapped, one concrete line each, links) and animation (what actually exists or is in production; this section stays hidden until there is something real).
4. **How we work** — replace the dictionary of Script/Thumbnails/Pencils with the studio's real process: who does what, what tools, how long an issue takes, how a script becomes a page, what gets thrown away. One or two real work-in-progress images with captions once supplied.
5. **The people** — founders and team, names, roles, a line each. Portraits or illustrated avatars once supplied.
6. **Work with us** — separate, concrete paths: press and licensing (what to send, who replies), submissions (open or closed, what they want), general hello.
7. **Dispatch** — keep.

### 4.5 Journal

The three published posts should come down (or the Journal should be hidden) until real ones exist. They are the least credible copy on the site and cannot be fixed by editing lines: wrong company name, invented series, generic listicles, emoji. Replace with notes written by the people making the work — for example how a scene in Breach was drawn, why Swapped opens at a Lagos festival, what changed between script and final page. Even one or two real pieces are worth more than ten generic ones. The home page already hides the journal section under three posts.

### 4.6 Legal, metadata, shell

- Privacy Policy and Terms need a plain-language pass based on what the site actually does (newsletter email, appearance preference, reading progress, analytics) and a lawyer's eye. Remove references to accounts, a Data Protection Officer and cookie categories the site does not use.
- Metadata description: "Comics and animation from Royal Bird Studios, Abuja." — and matching descriptions for every template.
- Colophon: drop the tagline duplicate; keep the address line.
- "Check again" / "Not available to read yet" / "This issue isn't ready to read yet": settle on one phrasing.

## 5. What the studio needs to supply

Some of this cannot be invented; the intake is the real bottleneck for substance.

1. **People:** founders, everyone on the team, their roles (writer, artist, colourist, letterer, animator), and how each name should be credited.
2. **The studio:** year it started, what led to it, what the name means, what "inspired by African storytelling" means in practice (places, traditions, languages, works that matter to them).
3. **Animation:** what has been made or is in production, what can be shown or described.
4. **Series and issues:** confirmed loglines and synopses for Breach No. 01, Breach No. 02 and Swapped No. 01; the names of the lawyer and the lobbyist in Swapped and any other named characters; how many issues are planned and how often they appear; complete credits (art, colours, letters, cover, editor).
5. **Plates:** titles, page numbers and artists for each image, or approval to keep series-only captions.
6. **Journal:** whether the three existing posts are placeholders to remove; what real notes exist or who will write them.
7. **Contact and legal:** what press, licensing and submissions actually want (and response times); the legal entity details and what data the studio wants the policies to cover.
8. **Voice check:** a sentence or two from the founder(s) in their own words about why Royal Bird makes comics — the best brand lines will come from there.

## 6. How we would proceed once the direction is confirmed

1. **Agree direction** (this document) and rewrite §4 of `direction.md` as the standing voice guide.
2. **Collect the intake** (§5), either in writing or in a short interview.
3. **Draft the hero and Studio page first** and show them before touching anything else.
4. **Rewrite the rest of the static copy** in the frontend: catalogue lede, statement, labels, buttons, states, colophon, metadata, 404/error, Dispatch.
5. **Rewrite content-level copy:** loglines and cover lines in `src/content/catalogue.ts`; synopses and credits at source (database or editorial overlay — to be agreed); plate captions; journal posts.
6. **Legal pass** with the studio's facts.
7. **Final read-through** across every route for repetition, tone and factual accuracy.

Nothing in `src/` was changed for the review itself; the rewrite landed separately once the direction was confirmed (§0).
