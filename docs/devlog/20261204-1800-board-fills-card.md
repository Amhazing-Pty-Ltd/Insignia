- 20261204 @1800 — Harry confirmed Google sign-in works on production. Two
  fixes from his review: (1) the rank board now fills the card; the foot line
  (name, service, code) is gone. A covered card in a column keeps the old,
  smaller board (`.face.is-covered`) because a full-card board loses its foot
  under the next card: Air Force stripes sit at the foot of the board, and
  ADML/VADM differ only in their bottom stars. Table passes `covered` for
  every tableau card but the last. The strip (horizontal) board is now
  top-aligned (`xMidYMin`) so it stays inside the peek. Training's help text
  no longer promises names and codes on the cards. (2) Toolbar hover: in
  light mode Mantine's subtle-grey hover was near-white under a near-white
  icon (1.0:1). Now a 14% white wash under `@media (hover: hover)`, 11:1.
  New shots checks: uncovered boards reach the card's foot, and hovered
  toolbar icon contrast is at least 3:1 (mutation-tested: fails at 1.0:1
  with the fix removed). Guides consulted: none matched (grepped the index
  for hover; `interest-triggered-tooltips` and `hovercard` are about
  popovers, not button states).
