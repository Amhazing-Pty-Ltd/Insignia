- 20261205 @1200 — ff 980e74e to `main` (v0.1.0, neutral frames,
  licences/SECURITY.md). The production migration list was clean before the ff.
  Production was deployed by hand (version cb6f2e92), and health reads
  `"version":"0.1.0","env":"production"`. Harry turned on private
  vulnerability reporting and added rulesets blocking deletion and
  non-fast-forward on all branches (verified through the API).
  Then two changes on `dev`:
  - The Commonwealth Coat of Arms drawing is replaced by `WarrantMark`, a
    7-point Commonwealth Star over a plain double-outlined shield, pending a
    PM&C permission request. The old `CoatOfArms` component is deleted, so
    the Arms no longer ship.
  - The Amhazing bulb (md-claude `vector/amhazing-bulb-dark.svg`, baked
    fills, xmllint-clean) is now the header logo, as an `<img>` from
    `public/amhazing-bulb.svg`. The PWA precache picks up svg.
  Harry's plan answers: UK then Canada, the UK deck gets a Royal Marines
  fourth suit, one leaderboard per nation, certificates per nation with a
  cross-nation test later. All are recorded in the plan. Guides: none (an img
  and flex layout only).
