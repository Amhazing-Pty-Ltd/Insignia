# Plan: rank data for every military

Status: **proposed** (20261206). Harry's ask: "collect ideas on how to obtain
the data for ALL militaries as part of the full app", and put whatever turns
up for each nation into that nation's module. This sits beside
`docs/plan-nations-engine.md`, which covers the engine, URLs and the UK and
Canada. This file covers where the data comes from and how a nation gets from
nothing to a playable deck.

## What a playable nation needs

Australia's module (`modules/au/`) is the bar. Each item is listed here
because sourcing it is a different problem:

1. **Every rank**: name, service, and a code that says which ranks are
   equivalent.
2. **Official abbreviations**, as the service writes them.
3. **An insignia spec** for each rank, drawn by our own renderer. No copied
   artwork.
4. **Deck rows**: one rank per service per row, with the same code meaning
   equivalent. This is a design decision, not a fact.
5. **A research file** with dated sources and every ruling.
6. **A review** by Harry (or, later, a trusted contributor from that
   country).

Items 1 and 5 can be largely automated. Items 2 and 3 can be drafted by agents
and checked. Items 4 and 6 stay human.

## Sources, best first

| Source | Gives | Licence | Reach | Notes |
|---|---|---|---|---|
| **Wikipedia comparative rank templates**: "Ranks and Insignia of NATO Armies/Navies/Air Forces" and the "Non NATO" set, one table per nation, service and band (OF / OR) | Names, NATO code by column, the Commons file name of each insignia image, and the nation's own sources cited in `<ref>`s | CC BY-SA 4.0 | **About 190 nations**, 1,792 tables including historical ones | **Built** (below). The single best start. Non-NATO nations are placed on the NATO grid too, so equivalence across nations comes for free. |
| **NATO STANAG 2116** ("NATO codes for grades of military personnel") | The authoritative OF/OR code for every rank of every NATO member | NATO; the current edition may be restricted | 32 members | Settles disputed codes (like the UK's Midshipman). Find whether a public edition or its promulgated tables are available from the NATO Standardization Office before relying on it. |
| **Each nation's defence ministry and service sites** | Official names, abbreviations, badge images, recent changes | Usually government copyright; facts are fine, images are not | All | The authority for every fact. The extractor lists the ones Wikipedia cites, so a research agent knows where to start. Many refuse automated requests (the ADF's and MOD's did); a browser or a contributor fills the gap. |
| **Wikidata** (SPARQL) | Rank items with country, branch, and often an insignia image and successor/predecessor links | CC0 | Patchy | CC0 makes it the cleanest data to ship. Worth a query per nation to cross-check names and catch ranks the templates miss. Codes are sparse there. |
| **Wikimedia Commons** insignia SVGs | A picture of each badge | Per file: US federal works are public domain; UK and Australian works are Crown copyright; many are CC BY-SA redrawings | Wide | **Reference only.** We draw our own (plain-fill parts, no traced artwork), and the rank sheets are checked against these by eye. |
| **The CIA World Factbook**, "Military and security forces" | The list of services per nation (which suits exist) | Public domain | All | Useful for deciding the suits: navy or not, separate air force or not, gendarmerie or marines. |
| **Other-language Wikipedias** (e.g. de: "Dienstgrade der Bundeswehr", fr: "Grades de l'Armée française") | Native names and abbreviations, often more complete than English | CC BY-SA | Per language | For local-language card names later; the English templates give English or transliterated names only. |
| **Community contributors** | Review by people who wore the badges | Their own work under the module licence | Grows over time | The "Share a module" route in `plan-nations-engine.md`. A serving or former member's review is worth more than any source above for item 6. |

Also seen but not suitable: commercial insignia catalogues and quiz sites
(copyright, and no better sourced than Wikipedia), and image-search scraping
(licences unknown).

## The pipeline for one nation

1. **Draft (automatic, built).** `tools/research/rank-templates.mjs`
   writes `modules/<id>/ranks.draft.json`: every rank from Wikipedia's
   tables, its NATO code(s), the Commons image name and the template's own
   cited sources. It also writes a `research.md` stub if the nation has
   none. `docs/nations-coverage.md` lists every nation and how much was
   found. Re-run it any time; it rewrites the drafts and never touches a
   `research.md` that exists.
2. **Research (agent, then human).** An agent per nation does what the UK
   research did: read the cited official sources, confirm names, find the
   abbreviations, describe each badge in words, list the gaps and doubles at
   each code, and propose deck rows. Output: `research.md` with dated
   sources, ready for review.
3. **Insignia specs (agent, then checked by eye).** Each badge is written as
   a spec in the renderer's parts. Drawing the world's badges needs a wider
   parts kit than Australia's (see below); once the kit exists, a spec is
   data an agent can write from a description, and the rank sheet
   screenshot is the check.
4. **Deck and conformance (automatic gate).** `module.json` rows, then the
   conformance suite: one rank per suit per row, no rank twice, codes never
   falling as the value rises, every spec renders, and seeded playouts
   conserve the deck and win some games.
5. **Review and ship.** Harry signs off the research and the rank sheets;
   the nation gets its address (`/<id>`) and its boards.

## A parts kit for the world's insignia

The renderer today knows Australian parts (lace, pips, crowns, the Arms,
chevrons). Most of the world's rank badges are built from a small set:

- stars (four, five and six points), pips and the Bath star
- bars, stripes and sleeve rings (with and without the executive curl),
  broad bands
- chevrons (up and down) and arcs or rockers
- wreaths, laurel and oak branches, crossed swords and batons
- crowns (Tudor, St Edward's, Canada's Royal Crown, others) and national
  emblems, drawn as simple original marks
- shoulder-board shapes and colours (field, piping, button)

A parts kit at that level, with each nation adding only its emblems, makes
step 3 cheap. It is the main engineering cost of going global, and worth
doing once, before the third nation.

## What the NATO grid makes possible

Because every table places ranks under a NATO code, the drafts already
line up across nations. That opens up game modes beyond one nation:

- **Allies**: suits are nations (say Australia, UK, US and Canada, all
  armies), and rows are NATO codes. You learn that a US Army Sergeant First
  Class sits with a British Staff Sergeant.
- **Cross-nation rank test** at NATO codes: the "about v0.7" item in
  `plan-nations-engine.md`, decision 7.

The caveat is the one the UK research hit: NATO codes are not perfect
equivalences (no British OR-5, the RAF's two OR-7s), so a mixed deck needs
the same row-by-row rulings as a national one.

## Licences and emblems

- Wikipedia-derived text is CC BY-SA 4.0, the licence our research already
  uses, so the drafts can live in this public repo with attribution (each
  draft names its templates).
- Facts (names, codes, equivalences) are not copyright anywhere; images
  and emblems are. We never ship a Commons image, and every nation's
  `research.md` records its emblem guidance, as Australia's and the UK's do.

## Decisions for Harry

1. **Draft folders for every nation in the public repo?** The extractor
   writes about 190 `modules/<id>/` folders, each with a draft JSON and a
   stub research file. Recommended: yes, as drafts (clearly marked
   unreviewed). It shows contributors where to start. The alternative is one
   `modules/_drafts/` folder until a nation is being worked on.
2. **Which nations after the UK and Canada?** Suggested: the US (largest
   audience, Commons images are public domain for checking), New Zealand
   (closest to Australia's structure), then by player demand from the
   leaderboard's country field.
3. **Allies mode**: worth a prototype after the UK, using the AU and UK
   decks?
