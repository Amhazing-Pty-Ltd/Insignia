# New Zealand: rank research

Licence: CC BY-SA 4.0 (Amhazing Pty Ltd), like all research in this repo.
Parts of it are adapted from English Wikipedia (its contributors, CC BY-SA
4.0); each Wikipedia source is linked below and carries its own history.
Insignia images on Wikimedia Commons and in NZDF documents were looked at
for checking by eye only. None is copied.

Status: **reviewed by Harry, 6 December 2026.** He accepted every
recommendation in the questions below ("Agree with your recommendations and
proceed"); rulings recorded at the end. The deck is built (7 December
2026): `module.json` and `ranks.json` (the accepted drafts,
`module.draft.json` and `ranks.draft2.json`, renamed) follow the table
under "The deck"; `ranks.draft.json` is the machine extract, kept as it
was. Everything was read on 6 December 2026. Items marked
**[unconfirmed]** have no source read yet and must be checked before the
deck ships.

## Sources

| # | Source | Date | Used for | How it was read |
|---|---|---|---|---|
| S1 | [NZDF, "Badges of rank" poster (all services)](https://www.nzdf.mil.nz/assets/Uploads/Resources/21-Update_Rank-Poster-all-services.pdf) | Aug 2021 | Every badge in the deck, row by row for all three services; the names Leading Rating, Leading Aircraftsman, Bombardier, Lance Bombardier; the row that pairs Lance Corporal with Able Rating and Leading Aircraftsman | In full, both pages rendered at 300 dpi and read by eye. The copy the Army page links (nzdfpop.cwp.govt.nz) was unreachable (proxy 502), and the Wayback Machine copy reset the connection; the Navy page's link to the same file on nzdf.mil.nz worked. |
| S2 | [NZDF, Navy "Our people"](https://www.nzdf.mil.nz/navy/our-people/) | figures as at 30 Nov 2025 | Navy rank list and abbreviations (VADM … ENS, MID); ratings written with a trade suffix (WO---, CPO---, PO---, L---, A---, O---); the name Leading Hand | In full |
| S3 | [NZDF, Army "Our people"](https://www.nzdf.mil.nz/army/our-people/) | figures as at 30 Nov 2025 | Army rank list and abbreviations (LTGEN … 2LT, WO1 … PTE) | In full |
| S4 | [NZDF, "Changes to RNZAF terminology"](https://www.nzdf.mil.nz/media-centre/news/changes-to-rnzaf-terminology/) | 15 Jun 2026 | Aircraftman renamed Aviator Classification and Leading Aircraftman renamed Leading Aviator Classification, keeping AC and LAC | In full |
| S5 | NZDF, OIA-2025-5567 response letter and enclosure, COS Administrative Instruction 22/2024, published on [FYI.org.nz request 32536](https://fyi.org.nz/request/32536) | letter 29 Oct 2025; instruction 16 Sep 2024 | **Rank insignia and cap badges keep the St Edward's Crown**; the Navy still follows the instruction and the Army and Air Force have made no new decisions | Both PDFs downloaded and read (para 12 of the instruction) |
| S6 | [NZDF, "Warrant Officer of the Air Force, Warrant Officer Guy Lipsham"](https://www.nzdf.mil.nz/nzdf/structure-and-leadership/warrant-officer-of-the-air-force-warrant-officer-guy-lipsham/) | n.d. | RNZAF Warrant Officer abbreviated W/O; WOAF | In full |
| S7 | NZDF news: ["New Warrant Officer of the Navy"](https://www.nzdf.mil.nz/media-centre/news/new-warrant-officer-of-the-navy/) (18 Sep 2024), ["Midshipman seeks to reunite families …"](https://www.nzdf.mil.nz/media-centre/news/midshipman-seeks-to-reunite-families-with-ancestors-medals/) (8 Oct 2026); the site's search results for SMA and WOAF | 2024–2026 | Trade-suffixed ratings in use (WOCWS); Midshipman in current use; the senior appointments (WON, SMA, WOAF, WODF) | In full (articles); search-result extracts |
| S8 | [Wikipedia, "New Zealand military ranks"](https://en.wikipedia.org/wiki/New_Zealand_military_ranks) | revision current 6 Dec 2026 | Abbreviations not on the NZDF pages (ORT, ABR, LDH, F/S, AM, AVM, AIRCDRE, GPCAPT, WGCDR, SQNLDR, FLTLT, FGOFF, PLTOFF, OCDT, LBDR, BDR); Vice Admiral and equivalents as the Chief of Defence Force's rank; Officer Cadet not a commission | Raw wikitext. The article carries a "more citations needed" banner, so it is secondary. |
| S9 | Wikipedia rank templates "Ranks and Insignia of Non NATO Navies / Armies / Air Forces", OF and OR, New Zealand (six tables, linked from `ranks.draft.json`) | revisions current 6 Dec 2026 | NATO codes for every rank; the Commons insignia files | Raw wikitext, by `tools/research/rank-templates.mjs` |
| S10 | [Wikipedia, "Royal New Zealand Navy"](https://en.wikipedia.org/wiki/Royal_New_Zealand_Navy) | revision current 6 Dec 2026 | RNZN flag officers wear five-pointed stars; Ensign as the lowest commissioned rank | Raw wikitext |
| S11 | [Wikipedia, "Tudor Crown"](https://en.wikipedia.org/wiki/Tudor_Crown) | revision current 6 Dec 2026 | Pointer to S5 | Raw wikitext |
| S12 | Wikimedia Commons: RNZN OR-1 … OR-9, RNZAF OR-1, OR-2, OR-7, OR-9, New Zealand-Army OR-7, OR-8, OR-9, OF-1a, OF-6, RNZN-SHOULDER-OF06, Generic-Navy-1 | n.d. | Cross-check of S1 by eye | Downloaded at 300 px wide and viewed |

Unreachable or not found: nzdfpop.cwp.govt.nz (proxy 502); the Wayback
Machine (connection reset); the Air Force "Our people" page has no rank table
(checked); no NZDF page lists the RNZAF officers' abbreviations, so those
rest on S8 (FLTLT, SQNLDR and WGCDR do appear in NZDF search results). No
Defence Force Order or regulation with a rank table was found online. The
Defence Act 1990 s 2 definitions are quoted in S8 but were not read at
legislation.govt.nz.

## The three services

Codes are NATO's (STANAG 2116) as the Wikipedia templates place them (S9).
New Zealand is not in NATO and has no code system of its own. Petty Officer
and Sergeant are coded OR-5/OR-6 there; the deck shows OR-6, as the UK's do.
The highest rank any serving member holds is three-star (OF-8): Vice Admiral,
Lieutenant General or Air Marshal, held by the Chief of Defence Force (S8).

### Royal New Zealand Navy (S1, S2)

| Rank | Abbr | Code | Badge |
|---|---|---|---|
| Ordinary Rating | ORT (S8); O + trade in service | OR-1 | None |
| Able Rating | ABR (S8); A + trade | OR-2 | A figure-of-eight knot |
| Leading Hand (Leading Rating on S1) | LDH (S8); L + trade | OR-4 | A fouled anchor |
| Petty Officer | PO + trade | OR-5/6 | Crossed fouled anchors under a crown |
| Chief Petty Officer | CPO + trade | OR-7 | A fouled anchor in a laurel wreath, under a crown |
| Warrant Officer | WO + trade | OR-9 | The Royal Arms (lion and unicorn) |
| Midshipman | MID | not coded in S9 | [unconfirmed]; S8 shows a British pattern |
| Ensign | ENS | OF-1 | One thin gold stripe with the curl |
| Sub Lieutenant | SLT | OF-1 | One gold stripe with the curl |
| Lieutenant | LT | OF-2 | Two stripes, curl |
| Lieutenant Commander | LTCDR | OF-3 | Two stripes with a thin one between, curl |
| Commander | CDR | OF-4 | Three stripes, curl |
| Captain | CAPT | OF-5 | Four stripes, curl |
| Commodore | CDRE | OF-6 | Gold shoulder board: crown, crossed sword and baton, one star; sleeve: one broad stripe with the curl |
| Rear Admiral | RADM | OF-7 | Board: crown, sword and baton, two stars side by side; sleeve: broad stripe and one stripe |
| Vice Admiral | VADM | OF-8 | Board: crown, sword and baton, three stars (one over two); sleeve: broad stripe and two stripes |
| Admiral of the Fleet | | OF-10 | Held by the King only (S8) |

The Navy has no OR-3 and no OR-8. S2 writes ratings with the trade letters
after the rate (a Warrant Officer Communications Warfare Specialist is
WOCWS, S7), so the generic abbreviations come from S8.

### New Zealand Army (S1, S3)

| Rank | Abbr | Code | Badge |
|---|---|---|---|
| Private (Gunner, Trooper, Sapper, Signaller, Craftsman) | PTE | OR-1 | None |
| Lance Corporal (Lance Bombardier) | LCPL (LBDR) | OR-3 | One chevron |
| Corporal (Bombardier) | CPL (BDR) | OR-4 | Two chevrons |
| Sergeant | SGT | OR-5/6 | Three chevrons |
| Staff Sergeant | SSGT | OR-7 | Three chevrons under a crown |
| Warrant Officer Class Two | WO2 | OR-8 | A crown in a laurel wreath |
| Warrant Officer Class One | WO1 | OR-9 | The New Zealand Coat of Arms |
| Officer Cadet | OCDT (S8) | OF(D) | [unconfirmed] |
| Second Lieutenant | 2LT | OF-1 | One pip |
| Lieutenant | LT | OF-1 | Two pips |
| Captain | CAPT | OF-2 | Three pips |
| Major | MAJ | OF-3 | A crown |
| Lieutenant Colonel | LTCOL | OF-4 | Crown over one pip |
| Colonel | COL | OF-5 | Crown over two pips |
| Brigadier | BRIG | OF-6 | Crown over three pips in a triangle |
| Major General | MAJGEN | OF-7 | Pip over a crossed sword and baton |
| Lieutenant General | LTGEN | OF-8 | Crown over a crossed sword and baton |
| Field Marshal | | OF-10 | Held by the King only (S8) |

S1 draws the slides in the pale field-uniform colour with black badges; the
Commons drawings (S12) show the service-dress look, gold on khaki. S1 draws
the pip schematically as a lozenge; S12 shows the Bath star with a red
centre, as Australia's.

### Royal New Zealand Air Force (S1, S4, S6, S8)

| Rank | Abbr | Code | Badge |
|---|---|---|---|
| Aviator Classification (Aircraftman until Jun 2026) | AC | OR-1 | None |
| Leading Aviator Classification (Leading Aircraftman until Jun 2026) | LAC | OR-2 | A two-bladed propeller |
| Corporal | CPL | OR-4 | Two chevrons |
| Sergeant | SGT | OR-5/6 | Three chevrons |
| Flight Sergeant | F/S | OR-7 | Three chevrons under a crown |
| Warrant Officer | W/O | OR-9 | The Royal Arms (lion and unicorn) |
| Officer Cadet | OCDT | OF(D) | [unconfirmed] |
| Pilot Officer | PLTOFF | OF-1 | One thin stripe |
| Flying Officer | FGOFF | OF-1 | One stripe |
| Flight Lieutenant | FLTLT | OF-2 | Two stripes |
| Squadron Leader | SQNLDR | OF-3 | Two stripes with a thin one between |
| Wing Commander | WGCDR | OF-4 | Three stripes |
| Group Captain | GPCAPT | OF-5 | Four stripes |
| Air Commodore | AIRCDRE | OF-6 | One broad stripe |
| Air Vice Marshal | AVM | OF-7 | Broad stripe and one stripe |
| Air Marshal | AM | OF-8 | Broad stripe and two stripes |
| Marshal of the RNZAF | | OF-10 | Held by the King only (S8) |

The lace is black with a light-blue centre line, as the RAAF's, on a blue
slide (S1). S1 spells "Air Vice Marshal" without the hyphen; the deck
follows it. The Air Force has no OR-3 and no OR-8.

## The deck: 15 rows a suit (45 cards)

Suits, in this order: Royal New Zealand Navy, New Zealand Army, Royal New
Zealand Air Force. Row 1 is the Ace.

| Card | Code | Navy | Army | Air Force |
|---|---|---|---|---|
| A | OR-1 | ORT | PTE | AC |
| 2 | OR-2 (Army OR-3) | ABR | LCPL | LAC |
| 3 | OR-4 | LDH | CPL | CPL |
| 4 | OR-6 | PO | SGT | SGT |
| 5 | OR-7 | CPO | SSGT | F/S |
| 6 | OR-9 | WO | WO1 | W/O |
| 7 | OF-1 (junior) | ENS | 2LT | PLTOFF |
| 8 | OF-1 | SLT | LT | FGOFF |
| 9 | OF-2 | LT | CAPT | FLTLT |
| 10 | OF-3 | LTCDR | MAJ | SQNLDR |
| 11 | OF-4 | CDR | LTCOL | WGCDR |
| 12 | OF-5 | CAPT | COL | GPCAPT |
| 13 | OF-6 | CDRE | BRIG | AIRCDRE |
| 14 | OF-7 | RADM | MAJGEN | AVM |
| 15 | OF-8 | VADM | LTGEN | AM |

Why these rows (rulings 1 to 5 below):

- **Card 2 pairs Lance Corporal (OR-3) with Able Rating and Leading Aviator
  Classification (OR-2).** S1, the NZDF's own poster, lays them out in one
  row, and Australia's deck does the same with its Lance Corporal.
- **OR-8 is left out**: only the Army has one (Warrant Officer Class Two).
  It is the UK's Lance Corporal case in reverse.
- **OF-1 is two rows**, as S1 lays it out and as the UK's deck does:
  Ensign, Second Lieutenant and Pilot Officer, then Sub Lieutenant,
  Lieutenant and Flying Officer.
- **The King is three-star.** New Zealand has no OF-9: the Chief of Defence
  Force is a Vice Admiral, Lieutenant General or Air Marshal (S8).
- **The traps**: a Navy Lieutenant equals an Army Captain (card 9), and a
  Navy Captain equals a Colonel and a Group Captain (card 12), as in
  Australia and the UK.

## Crown

Draw the **St Edward's Crown**. COS Administrative Instruction 22/2024 (S5,
para 12) says the Cabinet Office advised that New Zealand keeps it, and
that "rank insignia and cap badges worn by uniformed personnel will
continue with The St Edward's Crown". Only new King's Colours take the
Tudor Crown. The NZDF's October 2025 reply says the Navy still follows the
instruction and the Army and Air Force have made no new decisions. This is
the first deck that needs a crown other than the Tudor Crown, so the
renderer needs a second crown shape (below).

## Insignia parts

Every badge is our own simplified drawing (`src/insignia`). Existing kinds
cover most of the deck:

| Kind | NZ ranks |
|---|---|
| `blank` | ORT, PTE, AC |
| `knot`, `anchor`, `crossed-anchors`, `anchor-wreath` | ABR, LDH, PO, CPO (same as Australia's sailors) |
| `royal-arms` | Navy WO, Air Force W/O (the UK's part) |
| `chevrons` (with `crown`) | LCPL, CPL, SGT, SSGT; Air Force CPL, SGT, F/S |
| `propeller` (`blades: 2`) | LAC (the UK's part) |
| `navy-lace` | ENS (`["t"]`), SLT to CAPT |
| `army-officer` | 2LT to LTGEN (same layouts as Australia's) |
| `raaf-lace` | PLTOFF to AM |
| `crown` (`wreath: true`) | WO2 (not in the deck) |

New parts needed:

1. **St Edward's Crown** (a crown style, not a spec kind). Proposed:
   `module.json` carries `"crown": "st-edward"` and `parts.Crown` takes a
   `style` of `'tudor' | 'st-edward'`, so every crown on a New Zealand board
   switches together. Drawing, in the same 100 × 96 box as the Tudor Crown:
   the band and jewels as now (x 8–92, y 66–82); the red cap under the
   arches; but the arches **dip in the middle** instead of rising to a
   point: one path `M12,68 Q12,28 31,27 Q46,27 50,44 Q54,27 69,27 Q88,28
   88,68` stroked in gold at width 7, pearls spaced along it; the orb (a gold
   circle, centre 50,36, r 7) sits in the dip, with the cross above it (a
   bar from y 18 to y 30 and a crossbar at y 22, as now). The dipped arches
   are the one feature that tells it from the Tudor Crown at card size.
2. **`{ kind: 'nz-arms' }`**: the New Zealand Coat of Arms, Army Warrant
   Officer Class One. Low detail, like Australia's `CoatOfArms`; a national
   emblem, so flagged for a plain, simplified drawing. In a 100 × 92 box: a
   small St Edward's Crown on top (centre 50,12, width 26); the shield
   `M34,26 H66 V56 Q66,72 50,79 Q34,72 34,56 Z`, white with a gold outline,
   with a central vertical band (x 46–54) and a horizontal line at y 50, so
   it reads as quarters with a pale and no charges; on the left, Zealandia as
   a plain standing silhouette (head a circle at 25,22 r 4; robe a trapezoid
   from x 21–29 at y 28 to x 15–33 at y 80) holding a flagstaff (a line at
   x 14 from y 80 to y 12 with a small rectangle at x 14–24, y 12–20); on the
   right, the Māori warrior as a plain silhouette (head at 75,22 r 4; body
   x 70–80 from y 28 to y 50; a skirt trapezoid x 68–82, y 46–66; two legs
   to y 80) holding a taiaha (a line at x 86 from y 80 to y 12); under the
   shield, a scroll (a flat band x 22–78, y 82–89, ends notched) with no
   lettering and no fern fronds. `mono` as for `CoatOfArms`. Drawn on the
   Army board in gold.
3. **Five-pointed stars on the navy board** (an option, not a kind):
   `navy-board` gains `starPoints?: 5 | 8` (default 8, Australia's). S1 and
   S10 show five-pointed silver stars for RNZN flag officers. S1 sets the
   Rear Admiral's two stars side by side, not stacked; the 2-star layout
   could take `[[33,196],[67,196]]` when `starPoints` is 5, or stay as it
   is (a drawing nicety; Australia's is unchanged either way).
4. **The thin curl.** Ensign is the first rank whose top stripe is thin
   (`["t"]`). S1 draws its curl in the same thin lace, so `lace()` should
   draw the curl at stroke 2.5 rather than 4.5 when the top stripe is `t`.
   No spec change.

Board colours: Navy black with gold lace (default); Army the default khaki
with gold badges (the service-dress look, S12), not the pale field slide of
S1, so it matches Australia's; Air Force a blue slide (`#2b3a6b`) with the
default black-and-light-blue lace and white chevrons. `boardText` is "NEW
ZEALAND" on all three, as S1 and S12 show.

## Emblems (triage, not legal advice)

- The New Zealand Coat of Arms and the Royal Arms are both national or royal
  emblems. That the Flags, Emblems, and Names Protection Act 1981 restricts
  use of the New Zealand Coat of Arms is **[unconfirmed]**: it is from
  memory and was not read here.
- So, as for Australia and the UK: original simplified drawings, no traced
  artwork, no service logos, no kiwi or fern (the NZDF's own logo carries a
  kiwi; we use neither), no crown in Insignia's own branding, and the "not
  produced or endorsed by" line naming the New Zealand Defence Force. Ask
  the NZDF and read the 1981 Act before the deck is ever sold.

## Questions for Harry (all answered: see Rulings)

1. **Card 2.** The Army's Lance Corporal is OR-3; Able Rating and Leading
   Aviator Classification are OR-2, and nobody else has an OR-3.
   Recommended: put Lance Corporal on card 2, as the NZDF's own poster (S1)
   and Australia's deck do, with a note on the card.
2. **OR-8.** Only the Army has one (WO2). Choices: (a) leave WO2 out of the
   deck with a note, 15 rows; (b) move Chief Petty Officer and Flight
   Sergeant up beside WO2 and leave card 5 to the Army alone, which the
   engine cannot do; (c) fill the gap with a rank from another code (the
   UK's Flight Sergeant ruling), which here would mean a second OR-9 or
   OR-7, and neither Navy nor Air Force has one. Recommended: (a), like the
   UK leaving out Lance Corporal.
3. **The King.** New Zealand's top serving rank is three-star (OF-8).
   Recommended: VADM, LTGEN and AM are the Kings, and the module's words say
   "three-star officer". Note for the build: "four-star" is hard-coded in
   `HowToPlay.tsx`, `useGame.ts`, `NewGamePanel.tsx` and `RankGuide.tsx`, so
   those strings need to read the module's `words.top`.
4. **The Aces.** Recommended: Ordinary Rating, Private and Aviator
   Classification (all OR-1, no badge), as Australia's Seaman, Private and
   Aircraftman.
5. **Officer cadets and Midshipman.** Midshipman is a commissioned rank in
   the RNZN; Officer Cadet is not, in the Army and Air Force (S8). No New
   Zealand source for their badges was read. Recommended: no cadet row, as
   for the UK; they stay in `ranks.draft2.json` as notes.
6. **Senior appointments** (Warrant Officer of the Navy, Sergeant Major of
   the Army, Warrant Officer of the Air Force, Warrant Officer of the
   Defence Force). All hold the ordinary warrant rank (S8) and no badge
   source was found. Recommended: not in the first deck.
7. **Crown.** Recommended: draw the St Edward's Crown, as S5 directs for
   rank insignia, with a second crown shape in the renderer.
8. **Abbreviations.** The Navy writes ratings with the trade after the rate
   (S2). Recommended: the generic forms ORT, ABR and LDH (S8) on the cards,
   with a note; LTCDR from S2 (not S8's "LT CDR"); W/O from S6 and F/S from
   S8 for the Air Force; the other Air Force officers from S8.
9. **Names.** Recommended: Leading Hand (S2, the Navy's current page) with
   Leading Rating (S1, 2021) as its other name; the June 2026 Air Force
   names, Aviator Classification and Leading Aviator Classification (S4);
   Bombardier and Lance Bombardier as the artillery's other names (S1).
10. **Navy flag officers' stars.** Recommended: five-pointed (S1, S10), an
    option on the existing navy board, and the sword and baton on the
    Commodore's board (S1), not Australia's anchor.
11. **Deal sizes.** Three suits, so recommended: play like Australia, with
    Australia's deal sizes.

## Rulings (Harry, 6 December 2026)

Harry accepted every recommendation above ("Agree with your
recommendations and proceed"):

1. **Card 2**: Lance Corporal beside Able Rating and Leading Aviator
   Classification, with a note.
2. **OR-8**: Warrant Officer Class Two is left out of the deck, with a note;
   15 rows.
3. **The King** is the three-star rank; the words say "three-star officer".
   The hard-coded "four-star" strings must follow the module.
4. **Aces**: ORT, PTE and AC.
5. **No cadet row**; Midshipman and the Officer Cadets stay as notes.
6. **No senior-appointment row.**
7. **St Edward's Crown** on every New Zealand board.
8. **Abbreviations**: ORT, ABR, LDH, LTCDR, W/O, F/S and the S8 forms for
   Air Force officers. Still worth checking against an NZDF source from a
   normal browser before the deck is sold.
9. **Names**: Leading Hand (also Leading Rating), Aviator Classification,
   Leading Aviator Classification, with the artillery's names as other
   names.
10. **Five-pointed stars** and the sword and baton on all three Navy flag
    boards.
11. **Deal sizes**: as Australia's.

## Insignia drawn

Built as "Insignia parts" proposes: `module.json` carries `"crown":
"st-edward"` and the board passes it to every crown it draws (the Royal
Arms' small crown included), so no rank needs a crown field of its own;
`nz-arms` (`NzArms` in `src/insignia/parts.tsx`) for the Army's Warrant
Officer Class One; `navy-board` `starPoints: 5` (the silver five-pointed
`Star5`, the Rear Admiral's two side by side, the Vice Admiral's one over
two); and the curl drawn in thin lace over a thin top stripe (Ensign).
Everything else reuses Australia's and the UK's parts.

One choice the rulings left open: **Midshipman and the two Officer Cadets
are not in `ranks.json`.** Ruling 5 keeps them as notes, and their badges
are [unconfirmed], so drawing them in the rank guide and the rank test
would teach a badge no source shows (Chile's cadets were left out the same
way). They stay in `ranks.draft.json` (the extract) and the tables above.
Warrant Officer Class Two is in the guide (S1 shows its badge), marked
"not in the deck".

### As drawn: differences from the references

Checked by eye against S1 (both pages) and the S12 drawings, in the rank
sheets `shots/nz-sheet-all-ranks.png`, `nz-sheet-cards.png` and
`nz-sheet-cards-horizontal.png`:

- **St Edward's Crown**: the dipped arches, orb and cross as proposed, in
  the Tudor Crown's box, band and jewels. A flat, simplified crown where S1
  photographs one with ermine and full arches. At card size the dip is what
  tells it from the Tudor Crown; on the gold flag boards the orb and cross
  are gold on gold and nearly vanish, as the Tudor Crown's do on
  Australia's.
- **Coat of Arms (WO1)**: far simpler than S12. No charges in the shield
  (stars, fleece, wheat, hammers, ships), no fern fronds, no lettering on
  the scroll; Zealandia and the warrior are plain silhouettes (Zealandia
  cream with a blue flag, the warrior light brown) where S12 is all gold on
  khaki. At card size it reads as a shield with two standing supporters
  under a crown, which is what tells it from the Royal Arms.
- **Navy officers' curl**: our usual small round curl. S1 draws New
  Zealand's as a large oval loop; we kept the shared drawing.
- **Navy flag boards**: five-pointed silver stars, the sword and baton and
  the crown, as S1 and S12; our stars are a little smaller and the sword
  and baton plainer. The Rear Admiral's two stars sit side by side, as S1.
- **Army**: the service-dress look (gold on khaki, Bath-star pips with red
  centres), as S12 and Australia's; S1's field slides are pale, with black
  lozenge pips. The Major General is a pip over the sword and baton, as S1.
- **Air Force**: black lace with the light-blue line on a blue slide, as
  S1. The ratings' chevrons and crown are white, as on Australia's air
  boards; S1 shows them pale blue-grey.
- **Ratings**: the knot, anchor, crossed anchors and anchor in a wreath are
  Australia's drawings, gold on black, the same shapes as S1.
- **Board name**: "NEW ZEALAND" on all three, sized to fit. Checking that it
  fits found the UK's ROYAL NAVY, ROYAL MARINES and BRITISH ARMY already
  cut off at the board's edges; every board name now sizes to its length.
