- 20261205 @0900 — Harry asked for the Private and Able ranks. The deck is now
  15 rows (45 cards, faces A, 2 … 12, J, Q, K). A = SMN/PTE/AC (E-2, all
  blank boards). 2 = AB/LCPL/LAC: the Army has no E-3 (Defence's pay table
  sets "Private Proficient" at E03 but it is a pay point with no badge, so it
  would look like the Army's Ace); Harry chose Lance Corporal, which Defence's
  skill-recognition guide pairs with AB and LAC. Its code stays E-4.
  `src/data/deck.ts` now defines `DECK_ROWS` (rank per service per value);
  `DECK_CODES` is derived, `CARD_FACES` generated, `deckValue()` added, and
  `DECK_VERSION = 2` is stamped into saved games: a card id is service and
  value, so `loadSavedGame` drops any game from another deck. The deck-level
  rank test pairs by card row (`deckQuestion`) and explains the LCPL pairing;
  the all-ranks level still pairs by code. Rank guide "In the deck" is one row
  per value ("E-3 (Army E-4)"). Hint-bot win rates, 1,000 deals: 43% / 22% /
  7% at 5 / 6 / 7 columns (were 47 / 25 / 9); the 300-deal suite floor (45)
  holds at 67, so deal sizes are unchanged. Verified: 38 unit tests, shots
  (45 dealt at every view), and the accounts e2e against wrangler dev (ranked
  45-card win accepted by the server replay, deck test passed). Production
  had one unfinished ranked game and no wins, so no leaderboard history is
  lost. Guides consulted: none (no new HTML or CSS).
