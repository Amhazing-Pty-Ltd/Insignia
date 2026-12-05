- 20261205 @1700 — ff of 5ec87fc to production (drawer menu, toasts,
  WarrantMark, bulb, generic engine; no migrations pending, health and bundle
  sha checked). Then the v0.2 mistakes slice, plus Harry's mid-slice ask to
  sort the leaderboard by time, moves and mistakes and filter by card mode.
  Engine: `isMistake(state, from, to)` = a face-up card to pick up, not
  dropped on its own column, and refused by `canMove`; replay treats
  `{ t: 'x' }` as a no-op that must be a mistake (else "A mistake in the log
  was a legal move") and counts them. App: refused moves append `x` to the
  log and bump a counter that undo never lowers; the Worker stores
  max(verified, claimed). Migration 0003 is `run.mistakes` + index only (the
  plan's nation/deck/rules columns wait for `/au`). Board query moved from
  `MIN()` bare columns to `ROW_NUMBER() OVER (PARTITION BY user ORDER BY key,
  ms, at)` so a sort on moves or mistakes picks each player's best row with
  a stable tie-break; position counts on (k, ms, at). Gotchas: a Mantine
  Switch's hidden input covers its label, so tests click
  `getByRole('switch')`, not the label text; the e2e oracle picked the first
  rank wearing a badge, which broke when a non-deck rank shares it (now
  matched by name at the deck level). Verified: lint, 74 unit tests (new
  replay mistake tests), shots, e2e desktop + phone (two mistakes, one
  undone, recorded as 2; sort and mode filter; clean board empty), and
  looked at the leaderboard and win dialog on both.
