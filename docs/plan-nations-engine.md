# Plan: a standard engine with a deck per nation (v0.2 onwards)

Status: **proposed** (20261205). Harry's brief: standardise the engine so the
community can use it for custom solitaire, then offer the game for each
nation, starting with Canada and the UK. Each nation gets its own URL (`/au`,
`/uk`, `/ca`) and the player picks a default. The research behind every rank
pairing lives in a folder per country. An advanced mode with variant rules
(draw three, any card into an empty column) sits outside the leaderboard. Results count mistakes as a metric.

The decisions only Harry can make are listed at the end.

## Where the code stands (v0.1.0)

The rules are already pure TypeScript with no React (`src/game/engine.ts`,
371 lines, tested by 300 seeded playouts), so this is a refactor rather than a
rewrite. What ties the engine to Australia:

| Coupling | Where | Fix |
|---|---|---|
| Services are a fixed union `'navy' \| 'army' \| 'raaf'` | `src/insignia/spec.ts`, `replay.ts`, `GameState.foundations` | Suits come from the deck; foundations become a record keyed by suit id |
| One global deck (`DECK`, `TOP_VALUE`, `cardDef`) | `src/data/deck.ts`, imported by the engine | The engine takes a `Deck` argument |
| English explanations name ADF ranks and say "four-star officer" | `canMove`, hint text | The deck supplies names and labels; the engine builds sentences from them |
| Insignia spec kinds are ADF parts (`raaf-lace`, Commonwealth arms) | `spec.ts`, `Insignia.tsx`, `parts.tsx` | Shared primitives plus per-nation emblems |
| Rules are fixed (draw one, unlimited passes, top card only into an empty column) | `engine.ts` | A `Rules` object, with `STANDARD_RULES` as the default |
| Codes are the ADF's own (E-2 … O-10) | `src/data/ranks.ts` | Each nation keeps its own codes for display and adds a NATO code (STANAG 2116, OR-1 … OF-10) for cross-nation comparison |

One gap to fix along the way: the `run` table records no deck version, so on
the leaderboard, wins from the old 39-card deck sit beside wins from the
45-card deck. Migration 0003 adds `nation`, `deck` and `rules` to `run`. The
leaderboard then filters on all three.

## Target shape

**AU as a module, built 20261205** (`modules/au/`): `module.json`,
`ranks.json`, `research.md`, `README.md`. Two changes from the shape below:
the deck rows are a `rows` list inside `module.json` rather than a
`cards.csv`, because the Worker's bundler and Vite import JSON the same way
and neither imports CSV without a per-tool loader (a CSV export for
spreadsheet editing can come with `module:check`); and the artwork stays the
built-in insignia renderer, driven by each rank's `insignia` spec. Discovery
by `import.meta.glob` waits for the second module.

```
engine/                 pure rules, no React, no nation data (the community package)
  types.ts              Deck, Suit, CardDef, Rules, GameState, Action
  engine.ts             newGame(deck, rules, seed, columns), canMove, move, draw, hint, autoFinish
  replay.ts             replay(deck, rules, seed, columns, log)
  conformance.ts        the test suite every deck must pass
modules/                one folder per deck: config, art, research (see "The community engine")
  au/  uk/  ca/  _template/
src/                    the app: picks a module from the URL, renders it
```

**The module contract** (`Module` in `engine/types.ts`, loaded from each
module's config files):

- `id` (`au`, `uk`, `ca`), `name`, `suits` (for us, services: id, name, short
  name, colour), the cards (one per suit per value), `deckVersion`.
- Any number of suits (two or more) and any number of values. Australia has
  three suits and 15 values. Faces are generated: A, 2 … n, J, Q, K.
- The conformance suite checks:
  - every row has exactly one rank from each service;
  - no rank appears twice;
  - NATO codes never fall as the value rises;
  - every insignia spec renders;
  - a run of seeded hint-bot playouts conserves the deck and wins some games.
  A new nation passes that suite before it ships.

**Determinism is the hard requirement.** An Australian seed must deal the same
45 cards in the same order after the refactor, or every open ranked run and
every replay check breaks. The test for it: record about 20 real AU games as
action logs before the refactor, then assert that the refactored engine
replays each one to the same final state.

## URLs and the default nation

**Built 20261205** (on `dev`): `src/lib/nation.ts` routes the address before
the first render (`/` and unknown paths → `/<default>`, query and hash kept),
Settings → Nation stores the default, and the saved game is keyed per nation
(`game` for Australia, `game.<id>` for the rest). The nation columns in D1
come with the UK, when a second nation first writes them.

- `/au`, `/uk`, `/ca` load that nation's deck. `not_found_handling:
  single-page-application` already serves the SPA on any path, so this needs no
  Worker routes.
- `/` goes to the player's default nation, chosen in this order:
  1. the saved setting on the device;
  2. the setting on their account, if signed in;
  3. a suggestion from `request.cf.country`, which the Worker reads with no
     lookup and stores nothing;
  4. otherwise `/au`.
- Settings gets a "Nation" control. Picking one updates the device and the
  account, and moves the player to that URL.
- Device data (saved game, stats) is keyed per nation. The current data
  migrates under `au`, so nobody loses a save.
- The UK's ISO code is `GB`, but the path is `/uk` (Harry's call). `/gb`
  redirects to it.

## Advanced rules (never ranked)

`Rules` starts with these, each with a default that matches today's game:

| Rule | Standard | Variants |
|---|---|---|
| Cards turned from the stock | 1 | 3 (only the top card of the three plays) |
| Passes through the stock | unlimited | 1, 3 |
| What may fill an empty column | the top rank (the King) only | any card or run |
| Service piles | build up from the Ace | (later) allow cards back down to the table |

- Settings gets an **Advanced rules** section with presets ("Standard", "Draw
  three", "Relaxed": any card into an empty column) and the individual switches.
- When any rule differs from Standard, the game is unranked: the Ranked button
  explains why, and the Worker replays a submitted win with `STANDARD_RULES` and
  nothing else. A forged client can't rank a relaxed game.
- Hints, auto-finish and the hint bot all take `Rules`. The win-rate table in
  `docs/design.md` gains a row per preset (300 deals each), so we know what
  "Relaxed" really does to the odds.
- Draw three needs a fanned waste in the UI. It is the only rule that changes
  the table layout.

## Research per country

`modules/<id>/research.md` is where every card design and pairing gets
justified, in the same form as Australia's: sources with dates, the
equivalence table, the deck rows, and every ruling by Harry with its date. A
rank changes only with a source, which is the rule Australia already follows.

Questions the research has to settle before a deck is drawn (these are open
questions, not findings):

**United Kingdom** (Royal Navy, British Army, Royal Air Force)
- The RAF's other ranks were restructured in the 2020s (Air Specialist
  classes replacing Aircraftman and Leading Aircraftman, if memory serves).
  Confirm against raf.mod.uk.
- How many rows a 3-suit deck supports. The Army has OR-3 (Lance Corporal) and
  OR-7 (Staff Sergeant); the RN and RAF may have no rank at one of those
  levels, which is the problem Australia's E-3 had.
- Officer pairs at OF-1: the Army has 2Lt and Lt, the RAF Plt Off and Fg Off,
  the RN Midshipman and SLt. One row or two?
- Crown: the Tudor Crown, as for Australia. Confirm the MOD's rollout.
- Whether Royal Marines join as a fourth suit (the engine allows it; the game
  gets harder).

**Canada** (Royal Canadian Navy, Canadian Army, Royal Canadian Air Force)
- The Army and RCAF share most rank names (Corporal, Sergeant, Captain), so
  the cards tell them apart by insignia and colour alone. Check that the
  "another service" rule still teaches something there.
- Recent changes to confirm: the RCN's NCM rank titles (Sailor First Class and
  so on), the RCAF's Aviator, and restored Army pips and RCAF braid.
- Crown: Canada adopted its own Royal Crown design in 2023. Confirm it and how
  it appears on rank insignia.
- Master Corporal is an appointment rather than a rank. Decide whether it gets
  a card.

**Every nation: emblem use.** Crowns and national arms are protected emblems
in all three countries. Our boards are original vector drawings, but each
`research.md` should record the guidance on using those emblems, and anything
uncertain goes to Harry before the deck ships. (This is triage, not legal
advice.)

## Mistakes as a metric

**Built 20261205** (on `dev`): `{ t: 'x' }` in the log, `engine.isMistake`,
replay-checked, migration 0003 (`run.mistakes` only: the nation, deck and
rules columns move to the migration that ships `/au`, so each column lands
with the code that writes it), the clean-wins board, and leaderboard sorting
by time, moves or mistakes with a card-mode filter (Harry, 20261205). Still
to come: naming the pairs a player keeps confusing and the weighted test.

Harry's ask (20261205): results should count the mistakes a player makes.
In a game built to teach rank, a mistake is the most useful number there is.

- **What counts as a mistake**: a move the engine refuses (wrong service, or
  not exactly one rank down). The engine already explains each refusal, so
  only the counting is new. Tapping a card and then cancelling is not a
  mistake. Hints stay a separate count, as they are now.
- **Recorded in the action log** as a new action, `{ t: 'x', from, to }`.
  The Worker's replay checks that each recorded mistake really was illegal at
  that point. So nobody can be charged a mistake they didn't make, and a log
  can't be padded to look like learning.
- **Honest limit**: the client chooses what to send, so a forged client can
  leave its mistakes out. The server can prove each recorded mistake is real,
  but not that every mistake was recorded. So the leaderboard keeps ranking on
  time, and shows mistakes (with hints) beside it as an accuracy column,
  rather than ranking on a number we can't verify. A "clean wins" board (no
  hints, no mistakes recorded) sits beside it, with that caveat printed on the
  board (Harry: yes, 20261205).
- **Where it shows**: the win screen ("Won in 4:12, 96 moves, 3 mistakes"),
  device stats (average mistakes per game, trending down), the run record
  (`run.mistakes`, in migration 0003), and the account page.
- **The teaching payoff**: each mistake names the pair of ranks involved, so
  the app can say which equivalences a player keeps getting wrong ("you put a
  Lieutenant on a Flight Lieutenant 4 times") and offer a rank test weighted
  to those pairs. That's the bridge between the game and the certificate.
- Works for every module and every rule set: the engine owns the refusal, so
  a community deck gets mistake counts for free.

## The community engine: clone, configure, play

Harry's model (20261205) works like WordPress plugins. Someone clones the repo
(or presses GitHub's "Use this template"), drops a deck module into a folder,
and has their own solitaire game without touching the engine. So the engine
reads **modules**, and a module is mostly **config files plus artwork**, not
code.

**A module is a folder** in `modules/` (Australia, the UK and Canada are just
the first three):

```
modules/au/
  module.json        id, name, URL path, suits (name, short name, colour),
                     card faces, deck version, default rules, licence, author
  cards.csv          one line per card: value, suit, name, abbreviation,
                     code, artwork  (a spreadsheet anyone can edit)
  ranks.json         ranks that are not in the deck (the rank guide's "all ranks")
  art/               one SVG per card (or a spec the built-in renderer draws)
  quiz.json          optional: test questions and levels
  research.md        sources and rulings that justify the cards
  README.md          what it is, who made it
```

- **Drop-in discovery.** The app finds every `modules/*/module.json` at build
  time (Vite `import.meta.glob`). A new folder gets its own URL (`/<id>`) and
  shows up in the module picker. No registry file needs editing, so modules
  never collide.
- **Validated config.** A JSON Schema for `module.json` and a checker
  (`npm run module:check <id>`) run the conformance suite: every value has one
  card per suit, artwork files exist, codes never fall, and seeded playouts
  win sometimes. It prints errors a non-programmer can act on.
- **Artwork two ways.** A module can supply plain SVG files (any artist, any
  theme), or use the built-in insignia renderer through a spec in `cards.csv`
  (what AU, the UK and Canada do). So the same engine can run a military deck,
  a football-league deck or a periodic-table deck.
- **Rules from config.** `module.json` can set default rules (draw three, any
  card into an empty column). The leaderboard only ever ranks Standard rules.
- **Starter kit.** `npm run module:new <id>` copies `modules/_template/`, a
  four-suit, ten-value example deck with comments in every file, so a
  newcomer starts from something that already plays.
- **Code stays optional.** A module may add a `module.ts` for custom insignia
  parts or rule hooks, but a config-only module must be enough for a complete
  game. Hooks are a later step, once a real module needs one.
- **Hosting their copy.** `docs/modules.md` walks through clone → `module:new` →
  edit the CSV and art → `npm run dev` → deploy to their own Cloudflare account
  (`wrangler deploy`, the free tier is enough). Accounts and the leaderboard are
  optional: with no D1 configured the game runs fully offline as it does now.
- The engine core (`engine/`) imports nothing from `src/` or `modules/`. A
  test that greps the imports (like `worker/entry.test.ts`) keeps it that way,
  so a clone can take engine updates with a `git pull` and keep its modules.
- **Making it yours.** Insignia is already public (Amhazing's 25th
  anniversary, paying it forward), so the repo itself is the template. A
  clone runs `npm run init -- --name "My Game" --domain example.com` (the
  www-template `init:site` pattern). That rewrites the Worker names, domains
  and D1 ids in `wrangler.jsonc`, swaps the Amhazing icons for a placeholder,
  and leaves the modules alone. Secrets never sit in the repo, so a clone
  inherits none.
- **Sharing a module back, through GitHub, with no PRs.** Authors keep their
  module in their own repo and tag it with the GitHub topic
  `insignia-solitaire-module`, so anyone can find every module through GitHub's
  topic search without us doing anything. To be listed in the game itself,
  they open an issue with the **Share a module** issue form (repo link,
  licence, sources). We review it and add the module to
  `docs/community-modules.md`. Nothing of theirs merges into our code. A
  module we adopt as an official nation (like the UK or Canada) is rebuilt
  here from its research, credited to its author.
- **Licence.** Code GPL-3.0 (the repo's licence from its first commit), and
  research and docs CC BY-SA 4.0, matching the Wikipedia sources and one-way
  compatible with GPLv3. A module states its own licence in `module.json`.
  See `docs/licences.md`.
- Before every push, grep for personal details (email-shaped strings) and
  secrets. That's the md-claude rule for public repos, and this repo has been
  public from day one.

## Classic playing cards: the worked example (proposed, Harry's ask 20261205)

A traditional 52-card deck playing ordinary Klondike, at `/classic`, shipped as
`modules/classic/`. It is the best possible example module: everyone already
knows the game, so a newcomer reading the folder sees only what the module
says, not what Klondike is. It replaces the toy deck as `modules/_template/`'s
model.

What it needs from the engine, and nothing else:

- **Suit colour groups.** Klondike stacks alternate *red and black*, not
  "another suit". Add `group` to `SuitInfo` (`hearts`/`diamonds` → `red`,
  `clubs`/`spades` → `black`) and make the stacking rule "a different group".
  Each military suit is its own group, so the Australian game, its golden
  games and its explanations are unchanged; the test that proves it is the
  golden gate itself. The explanation for a refused move reads the group's
  name from the vocabulary ("Both cards are red. Alternate the colours: …").
- **Four suits on the table**, which the Royal Marines need for the UK anyway:
  one layout change serves both.
- **Words.** `{pile:'foundation', suit:'suit', unit:'card', top:'King',
  bottom:'Ace', promote:'Move'}`.

What it is not:

- **Not ranked at first.** Its own leaderboard can come later; the classic
  deal is well studied and solvers exist, so a "no hints, under N minutes"
  board would need more care than the military decks. It does pair well with
  the v0.3.0 house rules: draw three is the version most people grew up with.
- **No copied art.** Our own SVG pips and simple lettered court cards (K, Q,
  J in a framed panel), drawn as plain-fill parts like the insignia. Card
  faces in commercial packs are often copyright even where the design is old.
- **No rank test.** The module simply omits `quiz.json`, which shows the
  community that a module without one is complete.

Suggested placement: **v0.3.0 with the advanced rules** (draw three is the
classic's natural home, and the group hook is small), so the template in
v0.6.0 is built from a deck that has already shipped.

## Phases

Each phase lands on `dev` behind the usual checks (lint, unit tests, shots,
e2e against `wrangler dev`, looking at the screenshots), and Harry reviews the
dev site before "ff".

| Version | Scope | Done when |
|---|---|---|
| **v0.2.0** Engine and Australia as a module | `engine/` extracted; AU moved into `modules/au/` as config files with its research; `Rules` with Standard only; `/au` URL and `/` redirect; device data keyed per nation; mistakes counted, logged and replayed, with the clean-wins board; migrations 0003 (`run.mistakes`, built 20261205) and 0004 (`run.nation`, `run.deck`, `run.rules`, `profile.nation`, `rank_test.nation`, `certificate.nation`, all defaulting to `au`, safe under v0.1 code); leaderboard filters on deck version (0004 and the deck filter built 20261205) | The 20 recorded AU games replay byte-identically; the conformance suite passes for AU; nothing visible changes except the URL and a Nation setting with one option |
| **v0.3.0** Advanced rules | Draw three, pass limits, any card into an empty column; presets; fanned waste; unranked gating in the app and the Worker; win-rate table per preset. **Built 20261205 as the new game screen**: five levels (the presets) plus Custom (the switches), single-service games, the fanned waste and the win-rate tables (`docs/design.md`, "Levels"). Still to come: the classic deck | The Worker refuses a relaxed-rules win; shots photograph draw three on all three viewports |
| **v0.4.0** United Kingdom | `modules/uk/` research, ranks, insignia, deck; `/uk`; per-nation leaderboard and rank test | Research reviewed by Harry; conformance suite and the rank sheets checked by eye |
| **v0.5.0** Chile | `modules/cl/` likewise; the first nation outside the Commonwealth (Spanish rank names, no crown) | As for the UK |
| **v0.6.0** New Zealand | `modules/nz/` likewise | As for the UK |
| **v0.7.0** Canada | `modules/ca/` likewise; Canadian Royal Crown part | As for the UK |
| **v0.8.0** United States | `modules/us/` likewise | As for the UK |
| **v0.9.0** Community release | `modules/_template/`, `module:new` and `module:check`, `npm run init`, `docs/modules.md`, `docs/community-modules.md`, the "Share a module" issue form, the import-boundary test | A fresh clone builds and deploys a non-military toy deck from the docs alone, with no engine edits |

The UK goes before Canada: its structure and crown are closest to Australia's,
so it tests the module contract with the fewest new insignia parts. Canada
then tests a shared rank vocabulary and a new crown.

## Decisions for Harry

1. ~~Public repo and licence~~ **Decided (Harry, 20261205):** Insignia is
   public, as part of Amhazing's 25th anniversary (paying it forward), and the
   licence was left to Claude: code stays GPL-3.0, research and docs are CC
   BY-SA 4.0 (`docs/licences.md`).
2. ~~Community modules~~ **Decided:** a public list through GitHub. That
   means a topic tag, a "Share a module" issue form, and
   `docs/community-modules.md` (see "Sharing a module back").
3. ~~Order~~ **Decided (Harry, 20261205):** the UK first (v0.4), then Canada
   (v0.5). **Revised (Harry, 20261206):** the UK, then Chile, New Zealand,
   Canada and the United States, in that order ("do Chile as next nation
   after UK", "then New Zealand and Canada then USA"). The community release
   moves after them.
4. ~~Fourth services~~ **Decided (Harry, 20261205):** the UK deck includes the
   **Royal Marines** as a fourth suit. The engine must handle four suits from
   v0.2 (foundations, layout, the "another service" rule, colours), and the
   UK research has to pair Royal Marines ranks with the other three services
   row by row. The table needs room for four service piles. Measure the
   four-suit win rate before shipping.
5. ~~Leaderboards~~ **Decided (Harry, 20261205):** one board per nation.
6. ~~Mistakes on the leaderboard~~ **Decided (Harry, 20261205):** mistakes
   are shown beside the time, **and** there is a "clean wins" board (no hints,
   no mistakes recorded), with its caveat stated on the board.
7. ~~Certificates~~ **Decided (Harry, 20261205):** a test and certificate per
   nation now. A cross-nation equivalence test on NATO codes comes later
   (about v0.7).
8. ~~Coat of Arms~~ **Decided (Harry, 20261205):** the warrant officers' cards
   carry a simplified mark (the Commonwealth Star over a plain shield) for now.
   Harry will ask PM&C for permission on the education ground later.
   **Changed after play-testing (Harry, 20261205):** the Arms are back, drawn in
   low detail (star, six-part shield, kangaroo and emu silhouettes).

9. **Open: deal sizes per deck.** Four suits make the game far easier (the
   bot wins 58% at six columns against Australia's 22%; `docs/design.md`,
   "Four suits"). Proposed: a module names its own three deal sizes, and the
   UK deals 6 / 7 / 8 columns for Recruit / Standard / Veteran, which lands
   close to Australia's spread. It touches the Worker's allowed column counts
   and the leaderboard's deal-size choice, so it wants a yes before v0.4.
   (The four-suit table layout itself is built, 20261205: `src/ui/layout.ts`.)

GitHub security settings checked 20261205:
- private vulnerability reporting is on;
- rulesets "Block" and "BlockRule" (duplicates of each other) block deletion
  and force pushes on every branch;
- secret scanning and Dependabot alerts can't be read with the session token.

10. ~~Single-service leaderboards~~ **Decided (Harry, 20261206):** yes, each
    service its own boards. Built: `run.play` (migration 0005), boards at 6,
    7 and 8 columns, replay on the run's own deck.
11. ~~Ranking the house rules~~ **Decided (Harry, 20261206):** no. Recruit
    and Custom stay practice.
