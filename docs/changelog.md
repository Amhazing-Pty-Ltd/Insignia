# Changelog

All notable changes to Insignia. Format:
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), newest first.

## [Unreleased]

### Deploy steps

- Nothing pending.

### Deploy procedure (standing)

- Both environments are deployed by hand: Workers Builds is not connected,
  so pushing `dev` or `main` deploys nothing. Redeploy dev with
  `npm run deploy:dev` after landing.
- **Every ff to `main`:** before it, `npx wrangler d1 migrations list
  insignia --remote --env production` and apply anything unapplied. Then
  fast-forward (`git push origin origin/dev:main`), run the deploy-time gate
  (`git fetch origin dev && git merge-base --is-ancestor origin/dev HEAD`,
  with HEAD at `origin/main` and a clean tree), and `npm run
  deploy:production` as a bare command. Check
  `https://insignia.amhazing.com/api/health` answers `"env":"production"`
  with the right `version`, and the bundle carries the `main` sha.
- Uptime: dash watches production (since its ff of 20261204).

### Added

- **The New Zealand deck, at `/nz`** (Harry, 20261206: "Agree with your
  recommendations and proceed"). Three suits: the Royal New Zealand Navy,
  the New Zealand Army and the Royal New Zealand Air Force, fifteen ranks
  each (45 cards, faces A, 2 to 12, J, Q, K), from Ordinary Rating, Private
  and Aviator Classification to Vice Admiral, Lieutenant General and Air
  Marshal. The first deck whose Kings are three-star: the words follow the
  module ("Only a three-star officer", "A three-star only", "King
  (three-star)"). Harry's rulings: Lance Corporal on card 2 beside Able
  Rating and Leading Aviator Classification; OR-8 (Warrant Officer Class
  Two) left out of the deck; OF-1 in two rows (Ensign, then Sub
  Lieutenant); no cadet, Midshipman or senior-appointment row; the June 2026
  Air Force names. Research and sources in `modules/nz/research.md`. New
  drawings: the St Edward's Crown, which New Zealand's insignia keep, on
  every New Zealand board (`module.json` `crown`); the New Zealand Coat of
  Arms, in low detail, for the Army's Warrant Officer Class One; five-pointed
  stars and the sword and baton on the Navy's flag boards; the Ensign's thin
  curl. Three suits, so New Zealand deals at Australia's sizes (5, 6 and 7
  columns; 6, 7 and 8 for one service; the greedy bot wins 43%, 22% and 7%
  tri-service against Australia's 38%, 19% and 7%), with its own
  leaderboards, ranked deal pool (`worker/deal-pool.nz.json`), first deals,
  rank test and certificate.

### Fixed

- **Board names fit their boards.** The rank guide's full boards cut off
  ROYAL NAVY, ROYAL MARINES and BRITISH ARMY at the edges (and would have
  cut NEW ZEALAND); the name now sizes to its length, and `npm run shots`
  checks every nation's.

## [0.5.0] — 2026-12-06

Chile joins Australia and the United Kingdom: the first deck in another
language. Playing cards now look like playing cards.

**Highlights**

- The Chile deck at `/cl`: Armada, Ejército and Fuerza Aérea, eighteen ranks
  each, in Spanish, with its own leaderboards, ranked deal pool, rank test
  and certificate.
- Seven new insignia drawings, among them the Ejército's braid, plaited and
  scalloped boards.
- Traditional pip layouts and court figures on the Playing cards.
- The byline is "military rank solitaire", for every nation.

### Added

- **The Chile deck, at `/cl`** (Harry, 20261206: "Go with your
  recommendations"). Three suits: the Armada de Chile, the Ejército de Chile
  and the Fuerza Aérea de Chile, eighteen ranks each, from Marinero 1°, Cabo
  and Cabo to Almirante, General de Ejército and General del Aire. Every row
  is a row of the statute's pay tables (DFL 1 of 1997, arts. 170 and 171).
  The first deck in another language: names on the cards are Spanish, as the
  services write them, with English glosses in the rank guide's notes; the
  app's own words stay English. Harry's rulings: the Ace coded OR-2; the
  Brigadier/Comodoro row kept and noted as a title; three OF-1 rows; the
  Kings are the four-stars; no cadets; Spanish Wikipedia's abbreviations;
  suit ids `ach`, `ech`, `fach`; the Army's NCO badges as grey sleeve
  patches. Research and sources in `modules/cl/research.md`. Seven new
  drawings: star over lace (Armada gold, FACh silver), the Guardiamarina's
  star and buttons, chevron stacks for every NCO, and the Ejército's braid,
  plaited and scalloped generals' boards. Three suits, so Chile deals at
  Australia's sizes (5, 6 and 7 columns; 6, 7 and 8 for one service), with
  its own leaderboards, ranked deal pool (`worker/deal-pool.cl.json`), first
  deals, rank test and certificate. The rank guide's All ranks view names
  every card a code spans (Chile's OF-1 is cards 8, 9 and 10; the UK's
  OF-1 had said "not in the deck"). With three countries, the Country (New game) and Nation (Settings)
  choices stack on a phone.

### Changed

- **The byline is "military rank solitaire"** (Harry, 20261206), for every
  nation, in the menu and the installed app's name; the app and search
  descriptions no longer say Australian Defence Force only.
- **Playing cards look like playing cards** (Harry, 20261206). Ace to 10
  carry the traditional pip layout for their value, the lower pips turned
  as on a real card, and the Jack, Queen and King are double-ended court
  figures in the traditional red, gold and blue. Our own simple drawings.

### Fixed

- How to play and the empty-column tip named Australia's ranks on every
  deck; they now name the nation's own (Chile: "An Armada Teniente 1° can
  sit on an Ejército Mayor…"). Pre-release sweep.
- The four Services choices were cut off on a 360 px phone; they stack on
  small screens, checked for every nation at 360 px.
- The Suboficial Mayor's description no longer mentions a strap the drawing
  does not show.

## [0.4.0] — 2026-12-06

The first nation after Australia. Insignia now plays the United Kingdom at
`/uk`, and everything that was Australian by assumption (decks, rules,
boards, the rank test, certificates, the ranked pools) is read from the
nation's module.

**Highlights**

- The United Kingdom deck: Royal Navy, Royal Marines, British Army and Royal
  Air Force, sixteen ranks each, with its own leaderboards, rank test and
  certificate.
- Nations are config: the next ones (Chile, New Zealand, Canada, the United
  States) are a module each.
- Ranked deals come from a pool proved winnable ahead of time, so they are
  instant and cost the server nothing.
- The solver's "lost" is a proof, on every deck.

### Added

- **The United Kingdom deck, at `/uk`** (Harry, 20261206). Four suits: the
  Royal Navy, the Royal Marines, the British Army and the Royal Air Force,
  sixteen ranks each, from Able Rating, Marine, Private and Air Specialist
  (Class 2) to Admiral, General and Air Chief Marshal. Harry's rulings: the
  RAF's Flight Sergeant takes card 5 (the RAF has no OR-8) and Chief
  Technician card 4; the Midshipman's row stays, shown as OF-1; no officer
  cadet or senior-appointment rows. Research and sources in
  `modules/uk/research.md`. New drawings: the Royal Arms (warrant officers),
  the RAF propeller, and the naval WO2's crown in a wreath. Every UK game
  has four suits, so its deals are 6, 7 and 8 columns, with their own
  leaderboards, ranked deal pool (`worker/deal-pool.uk.json`), rank test and
  certificate. The New game screen's Country switch now moves between the
  decks.

### Changed

- **Nations are config.** Each nation's services, rows and words come from
  its module through `shared/nations.ts`; deal sizes, board levels, engines,
  replay, the deal pools, the rank test and the certificate all take the
  nation. Each nation remembers its own last setup and saved game. A
  four-suit deal (any single service, or a nation with four services) deals
  one more column. Australia's deck, golden games and pool are unchanged.
- **Ranked deals come from a pool proved ahead of time** (Harry, 20261206).
  `worker/deal-pool.json` holds 1,000 winnable deals for each ranked setup
  (tri-service at 5 to 7 columns, one service at 6 to 8, the three services
  sharing a pool), each with its rating, built by `npm run pool:build`. The
  server picks one at random and runs no solver, so a ranked deal is
  instant and costs no server CPU. The server still chooses the deal, times
  it and replays the win. A pool built on another deck is ignored and the
  solver picks live, as before. Rebuild the pool after any deck change; a
  test fails until you do.

### Fixed

- **Rank guide, Cards view: each card value is one row again** (Harry,
  20261206). The cards size to the sheet, so three suits or four fit
  across a phone instead of wrapping. The UK's five Services choices stack
  on a phone, where they ran off the edge.
- **A saved game resumes no less assisted than your current card labels.**
  Labels are one setting across nations but each nation keeps its own saved
  game, so an Elite game could resume with Training labels on and its win
  still go on the Elite board.
- **The solver's safe move home respects red/black.** On a deck whose suits
  pair up (single-service decks and Playing cards) it could send home a
  card a same-colour suit still needed, and call a winnable position lost.
  Every deal it proved before is still proved; one first deal's rating
  moved from medium to hard.
- The record on your account, certificates and the leaderboard are per
  nation: the win count counts this nation's wins, a certificate from
  another nation says which, and a play from another nation is refused
  rather than quietly read as all-services. Certificates are dated and
  worded in their own nation's locale.
- The rank test and How to play name the nation's own services and levels;
  a saved game's deck version and an unsent ranked win are kept per nation.
- The rank test's deck level said the deck had 15 rows; it has 18.
- **The solver's "lost" is now a proof.** It searches in two passes: the
  old quick search first (so every deal, rating and first deal it proved
  before is unchanged), then, if that finds nothing, every legal move,
  including cards back down from their pile and safe cards left in the
  waste under draw three. On toy decks an exhaustive check finds no deal it
  calls lost that can be won (8 before). Hints prove more lines: 46 of 80
  tri-service 7-column deals against 31. The search no longer recurses, so
  long lines cannot overflow the stack.

### Deploy steps (done)

- None: no migrations (production stays at 0005). Released 20261206: ff of
  `dev` to `main`, production deployed by hand, release branch `v0.4.0`.

## [0.3.0] — 2026-12-06

The first cut. v0.1.0 was the starting number (20261205) and was never
released on its own, so this release covers everything from the first build
to now: the Australian game, accounts and ranked play, and the generic
engine that the next nations will run on. Multi-nation play (the United
Kingdom first) is the next release, v0.4.0.

**Highlights**

- Solitaire with every ADF rank board from E-2 to O-10: a 54-card deck,
  Navy, Army and Air Force, 18 cards a suit.
- Every deal is proved winnable by a solver, rated easy, medium or hard, and
  the hints follow a line that wins.
- Five levels from Recruit to Elite plus Custom house rules, tri-service or
  one service at a time.
- Optional Google accounts: server-verified ranked play, leaderboards by
  level and service, rank tests with certificates.
- History of your games on the device, and Playing cards (classic patience)
  for a change of deck.

### Added

- **The game.** Columns build down in alternating services, service piles
  build up from the Ace. Deck 3 has 18 rows a suit: the Ace is Seaman,
  Private and Aircraftman (E-2), up through the senior warrant officer
  appointments (7), midshipman and officer cadets (8), Acting Sub
  Lieutenant, Second Lieutenant and Pilot Officer (9), and the officers
  10 to 15, J, Q, K. The Army has no E-3, so Lance Corporal takes its 2
  (ruling: Harry, 20261205). The acting rank wears a gold A the real board
  lacks, so no two cards of a service look alike (a test checks it).
- Every ADF rank with its code, abbreviation (pinned to the services'
  official lists), insignia drawing and a description in words, Tudor Crown
  throughout. Warrant officers carry a low-detail Commonwealth Coat of Arms.
- Three card labels (Training, Standard, Insignia only), and rank boards
  Vertical (as worn, the default) or Horizontal. A covered card lies its
  board sideways so the whole badge shows.
- **New game screen**: country, services (tri-service, or Navy, Army or Air
  Force alone in four suits, red on black) and level: Recruit, Trained,
  Standard, Veteran, Elite, or Custom with 5 to 8 columns, labels and three
  house rules (draw three, one or three passes, any card into an empty
  column). Deal again repeats the last game in one tap.
- **Solver**: only deals it can prove winnable are dealt (practice deals in
  a Web Worker, ranked deals by the server), each rated easy, medium or
  hard. Hints give the next step of the proved line, falling back to the
  plain hint if the search runs out of time.
- Undo, hints that explain themselves, tap twice to send a card to its best
  spot, tap the table or press Escape to put a card down, and Finish, which
  plays the cards home one at a time.
- Mistakes count: a move the rules refuse. The win dialog, Settings and
  ranked results carry mistakes and hints.
- **History**: this device's games for the nation in play, a weekly table
  over eight weeks and the latest 40 games, filtered by kind of game, with a
  progress line once there are enough games.
- **Playing cards**: classic patience with an ordinary 52-card deck, solver
  proved and hinted, practice only.
- Rank guide: ranks in the deck, all ranks (with the Air Force women's
  forms), and every card as it looks in play.
- **Accounts** (optional): Google sign-in on Better Auth with a D1 database
  in Oceania. Sign out, delete the account (everything goes, certificate
  links included) and a privacy page.
- **Ranked play** while signed in and online: the server deals, times from
  the deal and replays every move, mistakes included, before recording a
  win. Wins under 250 ms a move are kept but never shown.
- **Leaderboards** by level (Trained, Standard, Veteran, Elite) for
  tri-service and each service, sorted by time, moves or mistakes, with a
  Clean wins board, country filter, and your own place outside the top 50.
  Each board is one nation's on its current deck; an older deck's wins stay
  recorded, off the boards. The API takes `level=2..5` and still answers an
  older app's `columns=`.
- **Rank tests** (deck ranks, and all ranks from the badge alone): 20
  questions, 30 seconds each, marked by the server, with the answer and why.
  18 of 20 earns a certificate with an unlisted link.
- Nation addresses: the Australian game lives at `/au`; the bare address
  opens your default nation (Settings → Nation). Records, saved games and
  ranked results carry their nation.
- Version number in Settings, the dev ribbon and `/api/health`.
- Installable PWA, offline play, Amhazing icons and bulb logo; game messages
  as toasts; the menu in a left drawer; account at the top right.
- Two environments on Cloudflare Workers: `insignia-dev.amhazing.com` and
  `insignia.amhazing.com`. Uptime watched by dash.
- Checks: `npm run shots` drives the built app at desktop, phone portrait
  and phone landscape with screenshots; `npm run e2e` drives accounts,
  ranked play, a test and a certificate against `wrangler dev`; twenty
  golden games must replay byte for byte.

### Changed

- The solitaire engine is generic (`engine/`): any deck of two or more suits
  valued Ace to King, in the deck's own words, with house rules. The
  Australian deck is config in `modules/au/`. The table lays out for any
  number of suits, ready for the UK's four.

### Fixed

- A double-click moved two cards.
- Toolbar icons vanished on hover in light mode.
- The Navy's Admiral is ADML, not ADM.
- The hint no longer loops on the stock under draw three.
- Playing cards no longer replaces your saved new-game choices, gets a fresh
  deal on first load, and stays out of the rank record and the win dialog's
  Rank guide (pre-release sweep).
- The rank test refused unknown levels by `in`, which let `toString` and
  the like through as a level with no clock and no pass mark (it then
  failed with a 500, so no certificate). It now checks the level itself.
- If the solver's Web Worker failed to load, the game sat on "Dealing…"
  until a reload. Anything waiting is now answered on the page instead.
- When the solver finds no line, the hint says it could not find one rather
  than that none exists: its search skips some legal moves, so "lost" is not
  a proof.

### Deploy steps (done)

- Migrations 0001 to 0005 applied to both D1s (production: 0001–0002 on
  20261204, 0003–0004 on 20261205, 0005 on 20261206), each before its ff.
- `BETTER_AUTH_SECRET` and `GOOGLE_CLIENT_SECRET` set in both environments.
