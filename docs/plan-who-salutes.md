# Plan: Who salutes?

Harry's ask (20261206): a mini game in the drawer. Two cards of one nation
meet; the player picks who salutes first, with a middle option of Neither.
Harry chose the real rule ("Good point!") over plain seniority, and the line a
wrongly saluted rank says back: "Don't salute me! I work for a living!"

## The rule

Each nation's `module.json` holds a `salute` block, sourced in its
`research.md` → Saluting, and `src/salute/salute.ts` reads it:

- Only commissioned officers are saluted; warrant officers, the ranks below
  them and officers in training are not.
- The junior salutes first, across the services by equivalent rank. The
  deck's rows are the equivalence: two cards of one value are equal, and
  equals do not salute each other first.
- A pair the sources do not settle is never dealt: two junior officers on
  different rows (the RAAF's manual says they need not salute each other;
  nothing found for the Navy or Army), and a rank whose own status is
  unsettled where the answer turns on it.

## Phase 1 (built on `feature/who-salutes`, 20261206)

Works offline, needs no server.

- Drawer item **Who salutes?** after Playing cards; a modal.
- Start screen: Country (reloads at the nation's address and reopens the
  game), card labels (Training, Standard, Insignia only), Practice, Drill, and
  the best drill at each label setting.
- Practice: 20 pairs, the lesson after each, the speech bubble on a wrong
  salute to a rank.
- Drill: 20 pairs against the clock, five seconds added per wrong answer;
  the misses to go over at the end. Best kept on the device (TinyBase
  `salute` table).
- Keys: ← and → the cards; ↑, ↓ and Space Neither.
- Australia and the United Kingdom; a nation without a `salute` block does
  not offer the game.

## Phase 2: ranked drills and a leaderboard (not started)

As agreed in the first plan; start when Harry says.

1. Migration `0006_drill.sql`: a `drill` table (id, user, nation, deck
   version, label mode, seed, issued_at, finished_at, ms, correct, total,
   score, too_fast, status), indexed for the board. Account deletion removes
   these rows first (D1 enforces foreign keys).
2. Routes: `POST /api/drills` (the server picks the seed and stamps the
   time), `POST /api/drills/:id` (the answers; the server deals the same
   round from the seed with `makeRound`, marks it, and times it on its own
   clock), `GET /api/drills/board`. A daily cap per player. Under about
   400 ms a pair on average is a script: kept, never shown.
3. The Leaderboard window gains a choice of game (Solitaire, Who salutes?);
   boards per nation and card labels (Standard, Insignia only; Training is
   practice, as its card values give the order away), with the country and
   clean filters.
4. `npm run e2e` plays a ranked drill.
5. Landing: the migration on both D1s before the ff; dev deployed by hand
   for Harry's review.

## Rulings wanted from Harry

1. **Junior officers.** The RAAF's manual (2.4) says junior officers (Officer
   Cadet to Flight Lieutenant) need not salute officers below Squadron
   Leader, so the game never deals two junior officers. That leaves out
   "Navy Lieutenant vs Army Lieutenant". Keep it out, or rule that a junior
   officer salutes a senior one at any level?
2. **The Air Force Officer Cadet** is saluted (AFDCMAN 2017, newer than the
   *Manual of Ceremonial* quote that excludes officer cadets). AFDCMAN speaks
   for airmen: saluted by sailors and soldiers too?
3. **The Royal Navy Midshipman**: no source found on whether a midshipman
   holds a commission. Left out of any pair that turns on it until BR 2 or
   the Navy's own page settles it.
