- 20261204 @1830 — ff 3efa552 to `main` at Harry's word (board fills the
  card, toolbar hover); production deployed by hand after the gate, health
  good, the live bundle matched, `npm run shots` passed against production.
  Then, Harry's idea: a covered card lies its board sideways (the strip
  variant) instead of shrinking it upright, so the peek is the strip peek in
  both orientations. `peekFraction` lost its orientation argument (0.63, or
  0.48 in insignia-only), which also shortens vertical-mode columns. The
  shots peek check now runs on the sideways sheet only, since no covered card
  is upright any more. Looked at a desktop game with two covered cards (Navy
  CAPT stripes and Army CAPT pips read clearly sideways); a scripted phone
  playthrough was too slow to reach a covered card, so phone sizes rest on the
  46 px and 75 px compact checks. Guides consulted: none (no new HTML or CSS
  patterns, only removed rules and a variant switch).
