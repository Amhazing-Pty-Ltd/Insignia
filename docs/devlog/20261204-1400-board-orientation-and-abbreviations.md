- 20261204 @1400 — Two changes from Harry's review of the dev site.
  **Abbreviations checked against Defence's own pages:** 53 of 54 were right.
  The Navy's Admiral is **ADML**, not ADM (the US and Royal Navy form we had).
  `src/data/ranks.test.ts` now pins every abbreviation to the official list,
  so a later edit can't quietly reintroduce it, and the Air Force women's
  forms (ACW, LACW) show in the rank guide. Every official page answered 403
  or 503 to a direct fetch, so the check was made from search-result extracts
  of those pages; `docs/rank-research.md` says so.
  **Rank board setting, vertical by default:** cards now show the board
  standing upright, as it is worn, with Horizontal (the old side-on strip) as
  a setting under "Rank board". Upright uses the same crop window as the
  strip, so no insignia drawing changed. The board's height is fixed against
  `--cw` rather than sized intrinsically, because the table's peek offset
  (`peekFraction(mode, orientation)` in `Card.tsx`) and the harness both rely
  on where it ends. The harness's new `boardsFit` check caught the compact
  upright board (46 and 75 px cards) running past the visible part of a
  covered card: the face border pushes it down, so compact upright boards are
  0.68 of the card width and the vertical peek is 0.70. Checked for both
  orientations at 46, 75, 76 and 108 px.
  Front-end guide consulted: `css-layout` (board SVG stays `display: block`;
  the fixed height is deliberate, as above).
  Next: accounts (Google sign-in on the house Better Auth + D1 pattern),
  server-verified results and a leaderboard, then the equivalency test and
  certificates.
