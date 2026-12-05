- 20261205 @1300 — v0.2, first slice, on `feature/engine-modules`. The new
  `engine/` folder holds:
  - `types.ts`: Deck, SuitInfo, EngineCard, Vocabulary, Rules and
    STANDARD_RULES;
  - `engine.ts`: `createEngine(deck, rules)`;
  - `replay.ts`, taking the engine as an argument;
  - `conformance.ts` (`checkDeck`);
  - `rng.ts`, moved from `src/game`.

  The engine imports nothing outside its folder, and a test checks that.
  `src/game/engine.ts` is now `AU_ENGINE`, a thin binding re-typed to
  `Service` so the UI didn't change. `AU_DECK` sits in `src/data/deck.ts`,
  with the vocabulary that reproduces every sentence exactly.

  Gate: `src/game/golden.test.ts` was recorded from the v0.1 engine before
  the refactor. It digests the deal, every state, every hint and a grid of
  move verdicts for 20 seeds (7 wins), and the refactored engine matches all
  20. The key stays `service` in Source/Target, because saved games, undo
  history and ranked logs use it.

  The rules hooks are built: draw three, redeals and `emptyColumn: 'any'`.
  Engine tests use a four-suit toy deck (alternation over four suits,
  wording, wins replay) and check that a relaxed-rules log fails a standard
  replay. Nothing in the UI uses the rules yet (v0.3).

  Also fixed the e2e oracle. It paired deck-level answers by code, so
  Lance Corporal → Navy looked for LS instead of AB. That was a latent
  random failure since the 45-card deck.

  Verified:
  - lint;
  - 70 unit tests;
  - shots on 3 viewports;
  - e2e (27 checks) against `wrangler dev` on a fresh D1. A wrangler dev
    left running keeps its D1 after the state folder is deleted, so restart
    it between runs.

  Next: AU as config files under `modules/au/`, `/au` routing, mistakes in
  the log, and migration 0003.
