# Devlog

Readable narrative of how Insignia got here. New entries are written as
fragments in `docs/devlog/` (see its README) and rolled in here at release time.
Readers check this file **plus** any unconsolidated fragments.

## Ideas / backlog

- Junior-ranks variant (E-2 to E-4) or officer cadets as Jokers.
- Quiz mode outside solitaire: show a board, pick the rank (and the reverse).
- Female forms and alternative titles as an option on cards (data already
  carries `altName`).
- Sync progress across devices (the store is already a TinyBase
  MergeableStore, so a Durable Object sync is the SpellRR path).
- Statistics per rank: which equivalences a player gets wrong most often.
- A proper app icon (currently the Amhazing bulb).
- From the v0.3.0 sweep (accepted, not fixed): the board level and the
  clean board rest on the label mode and hints the app reports, which the
  server cannot check; a rank test's drawing can be matched against the
  public `ranks.json` (the 30-second clock is the only guard, and the
  comment in `quiz.ts` overstates it); `/api/auth/*` has no default-deny
  allowlist in front of Better Auth (house rule); `POST /api/runs` allows
  500 solver-backed deals a user a day, a CPU cost to watch.
- From the v0.4.0 sweep (accepted, not fixed): check `rn-cpo` (fouled
  anchor in a laurel wreath under a crown) and `rm-wo2` (crown in a wreath)
  against S4 or royalnavy.mod.uk in a normal browser before the deck is
  sold (the MOD sites 403 from sessions); the label-mode resume fix in
  `useGame.ts` has no unit test (the hook is not unit-tested; the logic is
  `moreAssisted`, already used by the live switch); the ranked pools'
  stored ratings for single-service setups were measured before the
  safe-home fix, so a few may read one grade easier than a fresh solve
  (every pooled deal is still proved winnable).

## Done

Consolidated at each cut (latest v0.4.0, 20261206); newest first.

- 20261206 @2025 — **Cut v0.5.0** (Harry's "Ff and cut chile"): the Chile deck, Playing cards faces and the new byline. Pre-release sweep in three parts (insignia and nation data, game flow and UI, worker and ranked play); nothing blocking. Two should-fixes, both fixed with browser checks proved by breaking them: How to play and the empty-column tip named Australia's ranks on every deck (now `rankExamples(nation)` from the deck: the Kings and a captain-level building example; Australia's wording unchanged), and four Services choices overflowed a 360 px phone (stack below 24em; a 360 px pass for au, uk and cl). Minors fixed: the Cards-row check could pass with no rows; the Suboficial Mayor's description named a strap not drawn. Parked: the chevron-stack star sits 2 units higher over an unedged stack than the anchor; `pool.test.ts` checks only the first seed for the shared single-service pools (the reviewer solved all 12,000 Chile pool deals: all won); Chile isn't driven in landscape (a probe found no overflow); Chile certificates use `en-GB` dates by design. Gates: lint, 222 tests, build, shots.
- 20261206 @2330 — Chile deck landed on `dev` at 8eff1d5 and deployed to insignia-dev.amhazing.com (version c8aacc74). The manager's own rerun on the branch passed: lint, 219 tests, build, 186 shots checks. The live dev site passed too: health, the sha in the bundle, and `npm run shots` against the site. The rank sheets were checked by eye against the reference images. Production waits for Harry's "ff". The NZ, Canada and US research is on `feature/nation-research` with Harry's rulings ("Agree with your recommendations and proceed"); the builds follow one at a time: NZ, then Canada, then the US.
- 20261206 @2200 — **Chile deck built on `feature/cl-build`** (v0.5 scope; Harry: "Go with your recommendations", recorded in `modules/cl/research.md` → Rulings). `modules/cl/module.json` and `ranks.json` from the accepted drafts (`ranks.draft.json`, the machine extract, kept as it was); `shared/nations.ts` adds `cl` with suits `ach`, `ech`, `fach`, and everything else followed from config: three suits, so `extraColumns` is 0 and Chile deals at Australia's sizes (tri 5/6/7, one service 6/7/8), boards SQL unchanged. Seven new insignia kinds (`star-lace`, `star-buttons`, `chevron-stack`, `braid-board`, `plaited-board`, `scalloped-board`, `star-bars`) and a five-pointed `Star5` part; the three Ejército officer kinds draw their whole board in `Outline` and carry their own palette, and Chile's Army boards (NCO patches, the blank Soldado) drop the gilt button. Ranked pool `worker/deal-pool.cl.json`: 1,000 deals for each of six setups, built as three parallel `POOL_NATION=cl POOL_OUT=…` runs and merged (558 s wall; tri5 47 s … one8 347 s); `FIRST_DEALS` `cl-*`, two of each rating from the pool. Gotchas: (1) the rank guide's All ranks view said "not in the deck" for any code spanning several cards (Chile's OF-1 is 8, 9 and 10; the UK's OF-1 had the same bug); rows now carry every value. (2) Three countries with flags do not fit across a phone: Country (New game) and Nation (Settings) stack when narrow, and the shots fit check now also tests the control's own clip (it passed the cut-off "Chile" before; proved by running it against the old build). (3) the first-deal test parsed only `uk-` keys; it now reads any nation prefix. Accents and ordinals render (checked by name in the guide); abbreviations, all ≤ 4 characters, fit at every card size. Guide read: `icons` (inline SVG, because the boards are styled inside). Gates: lint, 219 tests, build, shots 186 checks, e2e 48 checks. Next: Harry looks at the Chile sheets; Army Mayor's star and the NCO abbreviations stay unconfirmed.
- 20261206 @2000 — Byline "military rank solitaire" (Harry's ask, replacing "ADF rank solitaire"): menu sub-line for every nation (the UK's "British forces rank solitaire" goes too), the PWA manifest name, and the manifest and `index.html` descriptions, which no longer say Australian Defence Force only. Gates: build, 188 tests, shots all pass; looked at the menu on a phone.
- 20261206 @1945 — ff 8ae96bf..a17700b to main (Harry's "Ff"): the traditional Playing cards faces. No migrations (production `migrations list`: nothing to apply). Production deployed by hand from detached `origin/main` behind the ancestry gate (version e5dc8a6c). Checked live: health `env:"production"`, version 0.4.0 (an ff, so no bump), the bundle carries a17700b, and `npm run shots` passes all 144 checks against production, including the pip-count check.
- 20261206 @1930 — **Playing cards: traditional pips and court faces** (Harry's ask). `src/ui/PlainArt.tsx` draws each plain card's body as one inline SVG (guide `icons`: inline, because we style inside it; house SVG rules, plain fills, no `<style>`, no ids): suit shapes as paths, `PIP_LAYOUTS` for 2–10 (lower pips rotated 180°), a big Ace, and for J/Q/K a framed double-ended figure (the top half drawn once inside a clipping nested `<svg>`, then rotated about the midline). King: crown, beard, sword; Queen: tiara, long hair, flower; Jack: feathered cap, staff; suit at top left. Tests: `PlainArt.test.ts` (layouts have v pips, every card renders with v pip groups or a court frame, no style/ids); `npm run shots` checks the face-up cards' pip counts against their values. Gotcha: the shots check for "no rank boards" counted the court cards' nested clip `<svg>`s; it now excludes `.plain-art svg`. Gates: lint, 188 tests, build, shots 144 checks; looked at a 52-card sheet and the in-game shots on desktop and phone.
- 20261206 @1830 — **v0.4.0 released.** `dev` → `main` ff 20ec353..8ae96bf; no migrations (production `migrations list`: nothing to apply). Production deployed by hand from detached `origin/main` behind the ancestry gate (version d2f1181a); release branch `v0.4.0` at 8ae96bf (tag pushes are blocked). Checked live: health `"version":"0.4.0","env":"production"`, the bundle carries 8ae96bf, `/uk` 200, the UK leaderboard answers `nation:"uk", deck:1`, and `npm run shots` passes all 141 checks against production. Dev redeployed at the same commit (version 569ed057), health shows 0.4.0. Next: Chile (v0.5), and the parked check of `rn-cpo` and `rm-wo2` against S4 before the UK deck is sold.
- 20261206 @1800 — **Cut v0.4.0** (Harry's "Cut and ff"): the United Kingdom deck and nations as config. Pre-release sweep in three parts (worker, app UI and nation data, engine/solver/UK data). One major each in the app and the solver, both fixed: a saved game resumed with its own label mode, so an Elite game could resume with Training labels and still post an Elite win (now `moreAssisted(saved, current)`); and the solver's `safeHome` ignored group-mates, so on red/black decks (single-service, Playing cards) it forced home a card a same-colour suit still needed and called a winnable position lost (now the Klondike rule; the reviewer's counterexample is a test, proved by reverting the fix; first deal 7097 one8 rates hard, not medium). Minors fixed: per-nation win count, labelled certificates, certificate locale, another nation's play refused (400) rather than read as tri, `replay.apply` per nation, per-nation deck version and pending win, rank test levels and How to play services per nation, UK Commodore wording, `rankFor` removed. Harry's mid-cut ask: the rank guide's Cards view wrapped on a phone, so the cards now size to the sheet (`--cw` from `100cqi` over `--guide-cols`; guide `fluid-scaling`, container query units are Baseline Widely Available) and the UK's five Services choices stack on a phone (`useMediaQuery`, vertical SegmentedControl). Both are `npm run shots` checks, each proved by breaking it (gotcha: the first break left `narrow` unused, the build failed, and the shots ran the old bundle and passed; check the build's exit code inside a mutation run). Gates: lint, 186 tests, build, shots 141 checks, e2e against `wrangler dev`.
- 20261206 @1630 — **UK deck landed on `dev` (e2b57d1, `--no-ff` from `feature/uk-deck`) and deployed to dev** (`insignia-dev.amhazing.com`, version 25d766db). Checked live: health `env:"dev"`, `/uk` 200, the UK leaderboard answers `nation:"uk", deck:1`, the bundle carries e2b57d1, and `npm run shots` passes every check against the dev site (the AU run plus the UK pass). Locally: 184 tests, lint, build and `npm run e2e` against `wrangler dev` all green. No migration (the nation columns exist since 0004). Not in production: needs Harry's review of `/uk` on the dev site and his "ff" (or a "cut" to v0.4.0, which the plan names for the UK).
- 20261206 @1500 — **UK deck built on `feature/uk-deck`** (v0.4.0 scope). Harry agreed all seven UK recommendations and asked me to check the abbreviations: the MOD sites still 403, so SLt, LH, Chf Tech and Air Chf Mshl rest on Wikipedia's rank templates (which cite those sites); recorded in `modules/uk/research.md` → Rulings. Nations are now config: `shared/nations.ts` reads every `modules/<id>/module.json`; service ids are unique across nations (`rn`, `rm`, `ba`, `raf`), so a card id names its nation and `cardDef` stays global. `extraColumns(play, nation)` replaces "+1 unless tri": four suits deal one more, so UK tri is 6/7/8 like any single service, and the boards SQL adds `r.nation IN ('uk')` (boards.test runs both over every nation). Gotcha: **never read `currentNation()` at module load**; the address is routed after imports, so `/uk` dealt Australian cards until useGame and RankGuide read it at render. Rank ids are unique only within a nation, so the quiz builds a per-nation context and every test row carries its nation (the column existed since 0004; no migration). UK pool built with `POOL_NATION=uk npm run pool:build`. Nation order from Harry: UK, Chile, New Zealand, Canada, USA (plan docs updated). Front-end guides: none new; the rank guide's grid takes `--guide-cols` (plain CSS custom property, Baseline). Next: look at the UK rank sheets, land on dev, deploy dev.
- 20261206 @1100 — Solver fix and ranked deal pool (feature/solver-pool). The v0.3.0 sweep showed `solve`'s "lost" was not a proof (no foundation-to-column moves; a safe home move forced even from the waste under draw three). Making the move set complete in one pass proved more tri-service deals but fewer single-service ones (red/black decks have many more run splits) at twice the time, so it is two passes: the old quick search (unchanged results), then a complete search only if it fails; `nodes` is the sum, so a deal only the second pass wins rates hard. `pickWinnableDeal` uses `{ quickOnly: true }` (a quick "lost" reads as unknown), so deals, ratings, FIRST_DEALS and the golden games are unchanged. The search is an explicit stack: a complete line overflowed the call stack. Measured (80 seeds, old → new won, standard rules): tri5 66→78, tri6 50→69, tri7 31→46, navy6 54→57, army7 37→41, raaf8 25→25, cards7 45→47, no rating changed on deals both prove; the sweep's exhaustive toy-deck check now finds 0 false "lost" in 203 (8 before), and its four counterexamples are tests. Pool: `worker/pool.ts` + `worker/deal-pool.json` (1,000 a setup, crypto seeds, ratings 0/1/2), built by `tools/deal-pool/build.ts` (`npm run pool:build`, `POOL_OUT` for parallel builds). Single-service decks shuffle alike, so the services share `one6..one8` (a test checks it). `worker/pool.test.ts` fails if the pool's deck is not the current one, and re-proves three deals a setup with their stored ratings. The public repo shows the seeds, which gives a cheat nothing new: the deal's seed reaches the browser anyway, and the server's replay and too-fast rule are the guard.
- 20261206 @0900 — Cut v0.3.0, the first release (v0.1.0 was the starting number and never cut on its own; multi-nation is v0.4.0). Pre-release sweep in three parts (UI, engine/solver, worker/persistence): no majors. Fixed in the cut: Playing cards overwriting the saved new-game setup and counting in the rank record; the rank test's `level in LEVELS` check (now `isLevel`, `Object.hasOwn`); a solver worker that fails to load now hands waiting requests to the page; the "lost" hint no longer claims no win exists. Accepted minors parked in the devlog backlog. Changelog consolidated into one `[0.3.0]` section describing the end state (the Unreleased block had contradicted itself across a dozen ffs); devlog fragments rolled into `devlog.md`. Gates: lint, 152 tests, build, shots (three viewports), e2e against `wrangler dev`.
- 20261206 @0800 — Game history (#27): `src/lib/history.ts` holds pure functions over the TinyBase `games` rows. `kindOf` names a game ("Standard, tri-service", "Playing cards", "… (house rules)"; rows from before levels read as Custom). `historyFor` filters by nation, newest first. `weeklyTrend` makes local-Monday weeks, keeps empty weeks so gaps show, and gives the fastest win and average mistakes and hints. `progressLine` compares the last ten games with the ten before and is null under 15. `HistoryPanel` is a menu item (IconChartBar). It has a scrolling region table with an `aria-hidden` bar column whose data is in the cells beside it, and an `<ol>` of the latest 40 games. Device only: the server keeps only ranked wins, which Account already shows. A cross-device history would want sync or a `/api/runs/mine`, so that is left until someone asks. shots.mjs opens it on all three viewports (`11-history`). Guide: `responsive-table` read (region + tabindex + labelled wrapper, sticky skipped as the table is eight rows).
- 20261206 @0730 — ff 4fac836..3edcfed to main (Harry's "Ff"). Migration 0005 applied to production first (`migrations list` then showed nothing to apply). Production deployed by hand from detached origin/main; checked: health ok, bundle carries 3edcfed, the solver worker chunk answers 200, `/api/leaderboard?level=3` and `?play=navy&level=4` answer with level boards. Production leaderboards are empty on deck 3.
- 20261206 @0700 — Playing cards (Harry's ask, as a menu item): `Play` gains `'cards'` (deliberately not in `PLAYS`, so the Services control, the Worker's `isPlay` and every leaderboard ignore it; `rankedColumns('cards')` is empty, so it is never rankable). `PLAIN_DECK` / `PLAIN_ENGINE_DECK` in deck.ts (ids `card-<v>-<s>`, names "Queen of Hearts"); `cardDef` now returns `AnyCard` and `CardFace` draws a `PlainFace` (value and suit in the index band, a big suit or court letter below); covered plain cards peek 0.3 of a card. `parseSetup` keeps a remembered cards setup (it would have reverted to tri-service). Wording follows the deck: "Every card is home", "An empty column takes a King". Guide: `responsive-design` read; sizes follow the existing `--cw` card-width pattern. Next: per-player game history (#27).
- 20261206 @0630 — Acting mark (Harry's ruling): `navy-lace` gains `acting?: boolean`, drawn as a gold stroked A (a path, no font) above the curl, inside the cards' strip window; ASLT's description says the real board has no A, and research.md records the ruling. New test in `module.test.ts`: no two deck cards of one service share a board. No deck version bump: card ids and rows are unchanged, so golden games and saved games are unaffected. Guides: none (SVG only).
- 20261206 @0600 — Leaderboards by level (Harry's ask): boards Trained/Standard/Veteran/Elite per play, derived from columns plus the most helpful label mode (`boardLevel` in shared/schema.ts; `BOARD_LEVEL_SQL` in worker/boards.ts, held together by a node:sqlite test over every combination). No migration. RunResult and BestTime carry `level`; `/api/leaderboard?level=`, with `columns=` mapped for older apps. Card-mode filter removed from the board window. Gotcha: wiping `.wrangler/state/v3/d1` under a running `wrangler dev` breaks the next drive; restart wrangler per run. Guides: none new (Mantine SegmentedControl). Next: a traditional playing-card patience game as a menu item (Harry, mid-session ask).
- 20261206 @0530 — Deal again (Harry's ask): a "Same again" row with a Deal again button at the top of the New game window deals the remembered setup; shots check it deals a fresh Navy Standard game. Level help text lost its column counts ("a sixth column" was wrong for single-service, where the card heading already shows the count). Guides: none new (Mantine Divider and Button only).
- 20261206 @0500 — Solver (#26, Harry's ask): `engine/solver.ts` proves deals winnable (DFS, seen set, safe-home forcing, 5,000-position budget). The engine's legality checks wrote an explanation for every refused move and made the first version 50 times slower; the solver now has its own yes/no checks. Practice deals are picked in a Web Worker (`src/game/solver.worker.ts`, 3 s cap), ranked deals by the server (`POST /api/runs`, 20 tries, 80 to 210 ms locally); the first deal on a device comes from `FIRST_DEALS` (proved, pinned by `dealer.test.ts`) because the worker cannot answer before the table draws. Ratings easy/medium/hard in the deal message, menu, win dialog, saved game and game record. Hints follow the solver's line, cached by exact position, with the greedy hint as the fallback. Finding: one pass through the stock is close to unwinnable (0 of 20 proved at 20k positions). No front-end guides applied: no new HTML or CSS, only a Web Worker (Baseline). Next: Deal button at the top of New game, then boards by level.
- 20261206 @0300 — Single-service leaderboards (Harry: "separate leaderboards for single service"; Recruit and Custom stay unranked). Migration 0005 adds `run.play` (default 'tri') and a board index; the Worker validates `play` and per-play deal sizes (`rankedColumns`: tri 5/6/7, single 6/7/8, i.e. Trained→Elite's columns), keys boards, personal bests and `/api/me` bests on it, and replays a win with `gameEngine(play, STANDARD_RULES)`. Gotcha found writing the test: the Army deck shuffles to the same positions as the Navy one, so a Navy log also wins an Army replay. Harmless (the server stores what each run was dealt as), but don't write a test that expects otherwise. Production needs 0005 applied before the ff (changelog Deploy steps). Next: solver-backed hints (#26) and winnable deals with a difficulty rating (Harry's ask).
- 20261206 @0130 — New game screen (#25): country, services (tri-service, or Navy / Army / Air Force alone in four playing-card suits, red on black), five levels (Recruit 5 cols Training + any-empty, Trained 5 Training, Standard 6 abbr, Veteran 7 abbr, Elite 7 insignia) and Custom (5–8 cols, labels, draw 1/3, unlimited/3/1 passes, empty column King/any). Remembered in the store as `setup`; a level is rebuilt from the level on read, so retuning one reaches everyone. The game in progress keeps its own setup in the saved game. Engine: `SuitInfo.group` (+ `words.groups`) for red/black, shared with the planned classic deck; each military suit is its own group so the golden games are unchanged. `stockHasPlay` now turns the stock on a copy (two passes max) instead of assuming every stock card surfaces, which fixes the draw-three hint loop. Measured (bot, 1,000 deals): single-service 61/46/23/10% at 5–8 cols, so single-service deals one column more per level; draw three 2/2/1% (300 deals), any-empty 88/81/68%. Ranked only for tri-service, standard rules, 5–7 cols (`isRankable`); the Worker is unchanged and still replays under the standard rules. Leaderboards renamed by deal size ("6 columns"). Front-end guide applied: `card` (a choice card is a radio with a label: Mantine `Radio.Card`). Gotcha: a single-service card in Insignia only keeps its index band with the suit pip, or the suit is unreadable; `peekFraction(mode, pips)` and a `.has-pip` strip height keep covered cards readable. Next: #26 solver-backed hints, #27 per-user history; decisions 10 and 11 opened in the plan.
- 20261205 @2345 — Deck 3: 54 cards, 18 a suit (Harry's play-test ask for the two missing officer ranks and E-10). New rows 7 (WO-N / RSM-A / WOFF-AF), 8 (MIDN / OCDT / OFFCDT), 9 (ASLT / 2LT / PLTOFF); officers now 10–15, J, Q, K. `deckVersion` 3, so the leaderboards start fresh and deck-2 ranked deals get the 409. Golden games re-recorded as `au-deck3.json` (3 of 20 won). Bot win rate over 1,000 deals: 38% / 19% / 7% / 1% at 5–8 columns (deck 2: 43 / 22 / 7 / 2); the 300-deal test now wins 58 and has a 30 s timeout. Gotcha recorded: ASLT and SBLT share one Navy board, so Navy 9 and 10 look alike in Insignia only. No front-end code changed, so no guides applied.
- 20261205 @2330 — Play-test: "separate out sign in and leaderboard", "sign in as an icon top right", "assess/test is a separate menu". The Ranked play modal with its SegmentedControl tabs is now one modal whose title follows a `panel` state (`Leaderboard` / `Rank test` / `Account`), opened from two menu items and an `Account: <name>` / `Account: sign in` ToolButton at the right of the header (Mantine `Avatar` of the Google picture when there is one). The extra header button pushed landscape's header toast over the score; the toast's max-width there is now `100vw - 480px` and shots checks it clears the score. e2e targets `header.bar` (a dialog's own header element was being counted) and the Finish check now scales with the cards left. Guides: none new.
- 20261205 @2315 — Coat of Arms back on the warrant officers' cards in low detail (Harry, after play-testing): `CoatOfArms` in `src/insignia/parts.tsx` replaces `WarrantMark`. Restored from before 45e00a1, then thinned: star, six-part shield, kangaroo and emu silhouettes, no state-badge quarters and no ribbon. Rank descriptions say "drawn here in low detail". licences.md, research.md and the plan record the change; asking PM&C on the education ground is still Harry's to do. Checked by eye on `shots/sheet-all-ranks.png`: in the Navy and Air Force colours (single colour) the kangaroo and emu merge with the shield's outline but the shape still reads.
- 20261205 @2300 — Harry's play-test list, first slice. Double-click bug: `tapCard` already auto-moves on the second tap of the same card, and `onDoubleClick` then fired `autoMove` again on the NEW state with the old source, sending the card the move had uncovered; the handler is gone (shots checks a dblclick makes at most one move). Insignia only: the second tap puts the card down. Finish now steps one `autoFinishMove` per 220 ms (the card slide is 180 ms) through `apply`, with every tap, undo and hint blocked while it runs (`busy`); e2e presses Finish and sees the move counter pass through every value. The toast's Finish button is `flex: none`. Stopped a win-rate run for draw three: it was very slow, which suggests the greedy hint cycles through the stock under draw three; that goes with the hint-solver task. Guides: none new (layout and event wiring only).
- 20261205 @2200 — ff e5f815c to production (four-suit table layout). No migrations pending. Deployed by hand (version 68d6b977) behind the ancestry gate; health says production and the main bundle carries e5f815c.
- 20261205 @2130 — Four-suit table layout: `src/ui/layout.ts` (`layoutTable(W, H, cols, suits)`) sizes the top row for 2 + suits slots and centres the columns under it when that is wider than the deal; `Table.tsx` takes the suit count from the deck. `layout.test.ts` pins three suits to the old formula exactly and checks no overlaps and nothing off-screen for 3 and 4 suits at 5–8 columns on desktop, phone, landscape and a 320 px phone. That last check found eight columns overflowing a 320 px phone at the 40 px card minimum, so width now wins over the minimum (35 px there). Looked at a box-layout sheet of every case (scratch, not committed) and the AU shots (unchanged). Win rate measured with a toy deck that scores identically to AU on three suits: four suits give 77/58/39/16% at 5/6/7/8 columns, far easier, so the plan now asks Harry whether a deck names its own deal sizes (UK 6/7/8). The engine already played four suits (its own tests). Guide: none (no new HTML/CSS; layout arithmetic only).
- 20261205 @2100 — ff e81e883 to production (nation/deck/rules columns, per-nation device stats). Migration 0004 applied to production first (`migrations list` then said none pending). Deployed by hand (version ef8d0993) behind the ancestry gate; health says production, the AU board answers `nation:"au", deck:2` with the existing wins, and the main bundle carries e81e883.
- 20261205 @2030 — Device stats are per nation: `GameRecord.nation` (stamped by `recordGame` from `currentNation()`, absent on older rows and read as `au`), and `useStats` filters through a pure `statsFor(rows, nation)` with a unit test. With the saved game already keyed per nation, "device data keyed per nation" in the v0.2 row is done. Next: the four-suit table layout for the Royal Marines.
- 20261205 @2000 — Migration 0004: `run.nation`, `run.deck`, `run.rules`, plus `nation` on `profile`, `rank_test` and `certificate` (v0.2 plan row; the plan said 0003, but 0003 went out carrying mistakes only). Defaults `au` / 2 / `standard` are correct for every existing row: checked against production first, the 45-card deck (deck 2) went live 2026-12-05 03:40 UTC and the earliest won run was issued 03:44 UTC. The Worker writes nation and deck on every ranked deal and test, keys boards, best times and the win dialog's place on nation + deck + standard rules, refuses a deal from an older deck with a 409, and falls back to `au` for any request naming no nation (the v0.1 app). The client sends `currentNation()` from `src/lib/api.ts`, so no call site changed. e2e now moves the win back a deck in the local D1 and checks it leaves the board and returns. Next: per-nation device stats, then the four-suit table.
- 20261205 @1930 — ff e19b3f4 to production (AU module as config in `modules/au/`). Pre-ff: production D1 had no migrations to apply; ancestry gate passed on detached origin/main. Deployed by hand (version e0040d94); health says env production, `/au` answers 200 and the main bundle carries e19b3f4.
- 20261205 @1900 — ff of 9c6eda2 (nation addresses) to production; no
  migrations pending. Then v0.2's AU-as-a-module slice on
  `feature/au-module`: `modules/au/{module.json,ranks.json,research.md,
  README.md}`. The JSON was generated from the live TypeScript (an esbuild
  bundle that printed RANKS, CODE_ORDER, SERVICE_INFO, rows, version and
  words), and the same dump taken after the switch compares identical; the
  golden games, the 54 pinned abbreviations and the full suite stay green.
  `ranks.ts`/`deck.ts` now read the JSON (`resolveJsonModule` on in all
  three tsconfigs; app and worker include `modules/**/*.json`); JSON widens
  literals, so `RANKS` is cast and `src/data/module.test.ts` does the type
  system's job: unique ids, known services, codes and insignia kinds (a
  `Record<InsigniaSpec['kind'], true>` that fails to compile if a kind is
  added without it), every row one rank per suit climbing in seniority,
  every engine word, and `checkDeck`. CSV for rows was dropped: Vite needs
  `?raw`, wrangler needs a Text rule, JSON needs neither. Verified: lint,
  82 unit tests, build, `wrangler deploy --dry-run`, shots, e2e; looked at
  the all-ranks sheet.
- 20261205 @1830 — v0.2 slice: nation addresses. `/au` is the Australian
  game; `routeNation()` runs in `main.tsx` after persistence loads (it needs
  the stored default) and before React renders, using `replaceState` so the
  back button never bounces through `/`. Unknown first segments fall back to
  the default rather than 404, because the Worker's SPA fallback serves
  index.html for any path and a typo should still open a game. Query and
  hash survive the rewrite (Google sign-in returns to `/?signed-in=1`).
  Settings → Nation is a one-option SegmentedControl for now. Saved game key
  per nation, with AU on the legacy `game` key. Verified: lint, 76 unit tests
  (new `nationInPath` tests), shots (bare address → /au on all three views;
  `/zz?x=1` → `/au?x=1`), e2e against wrangler dev; looked at Settings on
  the phone. Guides: none needed (no new HTML/CSS pattern).
- 20261205 @1800 — ff of b9dc668 to production (mistakes, leaderboard sort
  and card-mode filter, clean-wins board). Migration 0003 applied to
  production first (it was the only one pending); ancestry gate passed;
  health answers production, the bundle carries b9dc668, and
  `/api/leaderboard?sort=mistakes` answers with the new shape.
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
- 20261205 @1500 — Menu → left drawer, messages → toast, and put-down
  (Harry's asks: more room for play; unselect without a false mistake).
  The header now holds Burger, bulb + "Insignia", moves/clock, Undo, Hint;
  everything else (New game, Rank guide, Ranked play, How to play, Settings,
  and Finish when offered) is in a Mantine Drawer on SpellRR's pattern
  (`Shell.tsx`), version + build at its foot, padded clear of the dev
  ribbon. The 38-px phone toolbar squeeze was dropped unshipped.
  Messages are `src/ui/Toast.tsx`: popover="manual" where supported (top
  layer, no light dismiss), a fixed box otherwise; an always-present sr-only
  `role="status"` live region carries the text; close button; auto-clear
  after 4–12 s by length and tone; hidden while any dialog or the drawer is
  open; taps on its text fall through to the card underneath
  (`pointer-events:none` on the box, `auto` on its buttons). Gotcha: in
  landscape the bottom toast covered the exact card a hint named, so on
  short screens it sits in the header's empty middle instead; shots asserts
  it covers no card there. Gotcha 2: choosing a drawer item unmounted the
  focused NavLink, so a dialog closed back to `<body>`; the item now focuses
  the Burger first, and focus returns there. Put-down: tap the bare felt or
  Escape (ignored while a dialog is open). shots and e2e open items through
  the drawer (`menuItem`, which waits for the drawer to detach, or two
  dialogs match). Verified: lint, 70 unit tests, shots (all three views,
  new toast/menu/header checks), e2e desktop and phone.
  Guides: persistent-toast-notifications, light-dismiss-a-dialog,
  platform-controls-dismiss-dialog.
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
- 20261205 @1100 — Harry confirmed Insignia is public on purpose (Amhazing's
  25th anniversary, paying it forward) and left the licence to Claude. Code
  stays GPL-3.0 (the first commit's licence); the research and docs are CC
  BY-SA 4.0. New `docs/licences.md` sets out what is licensed, the excluded
  Amhazing marks, and the terms of every source we read: Wikipedia CC BY-SA,
  and Defence sites © Commonwealth with all rights reserved, so we take facts
  only. It also raises the open question of the Commonwealth Coat of Arms:
  PM&C wants written permission, and education is one ground.
  Security sweep of the public repo:
  - no secrets in the tree or history;
  - no email addresses;
  - `.dev.vars` ignored;
  - `npm audit` clean;
  - the Actions workflow is read-only.
  Added `SECURITY.md`. Private vulnerability reporting is OFF; it, secret
  scanning with push protection, Dependabot alerts and a main/dev ruleset are
  Harry's clicks (the session token gets 403 on repo settings).
  The plan now records the decisions: a public list through GitHub (topic tag
  `insignia-solitaire-module`, a "Share a module" issue form,
  `docs/community-modules.md`), a clean-wins board, and `npm run init` for
  clones.
- 20261205 @1030 — Plan for v0.2 onwards in `docs/plan-nations-engine.md`
  (proposed, awaiting Harry's decisions). The plan covers:
  - the engine extracted with no nation data;
  - each deck as a drop-in, config-first module (`modules/<id>/`:
    module.json, cards.csv, SVG art, research.md), discovered at build time,
    on the WordPress-plugin model Harry described;
  - `/au`, `/uk`, `/ca` URLs with a default nation;
  - advanced rules, never ranked;
  - mistakes as a metric: refused moves are logged as `t:'x'` actions and
    replay-verified, and the leaderboard shows them but ranks on time,
    because a client can omit them;
  - phases v0.2 to v0.6, UK before Canada.
  Found on the way: `run` has no deck version, so 39-card and 45-card wins
  share the leaderboard. Migration 0003 fixes it. Determinism gate: record
  about 20 AU games before the refactor, and they must replay identically
  after it.
- 20261205 @1000 — Cards now wear a neutral `--frame` (#cfc9b6) border with
  the service colour (`--svc`, set per card) as a top band. The RAAF's light
  blue frame read as a rank stripe under a FLGOFF's pale-blue lace; Harry
  chose this over a deeper RAAF blue or a neutral frame on RAAF only (all
  three were mocked up on the card sheet). The band is thinner on compact
  cards and the compact index 0.25cw tall, because the thicker top border
  pushed covered four-star boards up to 2 px past the peek at 46 and 75 px
  (the shots fit check caught it, and now prints the overflow in px). New
  shots check: one neutral colour on every card's sides and foot, at least
  two top colours. Foundation slots and the rank test's side bar keep the
  service colour (neither sits under a lace).
  Version numbers: `shared/version.ts` `APP_VERSION = '0.1.0'`, pinned to
  package.json by `worker/version.test.ts`; shown in Settings, on the dev
  ribbon (now `nowrap`, it wrapped on a phone) and in `/api/health`. The
  release itself waits for Harry's "cut". Guides: none consulted (no new
  HTML patterns, border colours only).
- 20261205 @0930 — ff a46a5eb to `main` (sideways covered boards, the
  Private and Able rows). Production migrations already clean; deployed by
  hand behind the gate; health good, live bundle matched the build, and
  `npm run shots` passed against production (45 cards dealt at every view).
  Saved games from the 39-card deck are dropped on first load (DECK_VERSION).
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
- 20261204 @1720 — ff c31befc to `main`, accounts to production. Before the
  ff: production D1 migrations 0001 and 0002 applied (`migrations list` then
  clean), `BETTER_AUTH_SECRET` put from a umask-077 scratch file and shredded.
  Harry had set `GOOGLE_CLIENT_SECRET` in both environments. After the
  deploy: health `"accounts":true,"google":true`, `/api/me` 200 null, the
  leaderboard 200, the Google sign-in URL carries the production callback,
  `npm run shots` passed against production, and a browser load showed no
  console errors. Harry deleted `d-v` and the session branch; the remote now
  holds only `dev` and `main`. Next: Harry signs in with Google on production
  to prove the round trip end to end (the session cannot complete a Google
  consent screen).
- 20261204 @1700 — Google OAuth client ID (public) added to the `vars` of both
  environments in `wrangler.jsonc`, and dev redeployed. Sign-in stays off
  (`"google":false`) until `GOOGLE_CLIENT_SECRET` is set as a secret per
  environment; Harry sets that himself, never through chat. Next: once the
  dev secret exists, check health says `"google":true` and the sign-in
  redirect reaches Google with `insignia-dev.amhazing.com` as the callback.
- 20261204 @1600 — Accounts, ranked play, an international leaderboard and
  rank equivalency tests with certificates (Harry's ask). Better Auth 1.7.12
  on D1 (region OC), the dash pattern, Google only once deployed; a local
  password sign-in (`DEV_PASSWORD_LOGIN=1`) exists for `wrangler dev` and
  the browser drive and is never set in a deployed environment.
  Decisions: the server deals every ranked game (crypto seed) and times it
  from the deal, and the client sends an action log the Worker replays with
  the same pure engine, so a time cannot be typed in. Wins under 250 ms a
  move are kept and flagged, never shown (the hint bot posted 39 ms). Boards
  rank each player's best per deal size, by the most helpful card mode used.
  Tests keep the answer key on the server; the browser sees the badge and
  service, never the rank id, and a timed-out question is sent as `null` so
  a dummy answer in the grace window cannot score. Pass mark 18 of 20.
  Certificates are a 128-bit random link, noindex/no-store, 404 when
  unknown, no Defence branding and a not-a-qualification line. Deleting an
  account clears Insignia's rows first (D1 enforces the foreign keys).
  Found by looking and driving, not by tests: a named export from the Worker
  entry (`export const MIN_MS_PER_MOVE`) killed the Worker at start-up with
  every gate green (now `worker/entry.test.ts`); `disabled` greyed the test's
  green/red feedback (now a colour check in `e2e.mjs`); the certificate
  row's copy button sat mid-row; "Google not switched on" was a green alert;
  signed-out visitors logged two 401s from `/api/me` (now `null`, 200).
  `npm run shots` stubs the API as a server with accounts off, so it needs
  no Worker. Guides read: `css-layout`, `copy-button`.
  Next: Harry creates the Google OAuth client; production needs the
  changelog's "Accounts, before the next ff" steps before the ff.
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
- 20261204 @1300 — First ff: `main` fast-forwarded to e4a2972 and deployed
  by hand to production (`insignia.amhazing.com`, Worker `insignia`, version
  cdf7702a). Health answers `"env":"production"`, the bundle carries the sha,
  and `npm run shots` against production passed 25 of 25. Gotcha: the remote
  had no `main` at ff time. It had been renamed to `d-v` in GitHub Settings
  (alongside the default-branch flip to `dev`), so `git push origin
  origin/dev:main` failed with "couldn't find remote ref main". Pushing to
  `refs/heads/main` recreated it at the dev tip, which is exactly the ff
  result because the old main (2405f39) is an ancestor. `d-v` is left for
  Harry. Uptime: dash monitor entry landed on dash `dev` (1801543), proved
  with dash's own `checkTarget` against production first.
- 20261204 @1230 — **Dev site live at insignia-dev.amhazing.com.** Created
  `dev` from the verified session tip and deployed it by hand
  (`wrangler deploy`, top-level env, custom domain attached on deploy;
  amhazing.com zone had no insignia records or Workers beforehand). Verified
  from outside: `/` 200, `/api/health` `{"env":"dev"}`, unknown `/api/*` 404,
  deep links fall back to the SPA, bundle stamped with the deployed sha, and
  the full Playwright harness green against the live URL. The live phone
  screenshot showed VADM/RADM touching the card edge at 59 px; a new harness
  check measuring all 39 abbreviations at 46/75/76/108 px then caught WGCDR
  clipping on FULL-size faces too, which no one had seen. Fixed with a
  per-layout fit factor and redeployed (`af73cb3`). Not done: default branch
  flip to `dev` (proxy refuses repo-settings writes, Harry's step), Workers
  Builds (not connected; deploys are manual), dash monitor (dash watches
  production only; entry written into the changelog's deploy steps for the
  ff), and the official Navy/Army/RAAF rank pages (still 403 from the
  container). Next: Harry reviews the dev site, then "ff".
- 20261204 @1200 — **First build of Insignia, SpellRR-shaped.** Solitaire with
  ADF rank boards: 3 suits (Navy, Army, Air Force) × 13 cards, Ace = E-5 to
  King = O-10, columns built down in alternating services, service piles built
  up. Stack follows SpellRR (Vite, React 19, Mantine 9, TinyBase MergeableStore
  on IndexedDB, vite-plugin-pwa, Hono Worker) after Harry pointed the first
  draft back at the knowledge bank. Every ADF rank E-2 to O-10 is in
  `src/data/ranks.ts` with sources in `docs/rank-research.md`; insignia are
  hand-built SVG with the Tudor Crown. Decisions: deck starts at E-5 because
  E-2 to E-4 do not line up across the services; default deal is 6 columns
  because a greedy bot won 9% at 7, 25% at 6 and 47% at 5 over 1,000 deals each
  (`docs/design.md`). Gotchas found by looking at screenshots, not by any check:
  cards animated in from a guessed size on first paint (now the table waits for
  `useElementSize`); landscape phones overflowed (card size now also bounded by
  height); a selected card showed the hint colour; long abbreviations clipped
  (font now scales with length); 59 px phone cards needed a compact face. The
  engine also wrote "A Air Commodore" and an ambiguous "Captain is O-6"; both
  fixed with tests. Guides applied: form-factor-adaptation, motion, dialog.
  Next: Harry to confirm the domain (insignia.amhazing.com), the deck range and
  the Coat of Arms question; create `dev`; first deploys by hand.
