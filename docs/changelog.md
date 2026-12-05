# Changelog

All notable changes to Insignia. Format:
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), newest first.

## [Unreleased]

### Deploy steps

- Nothing pending.

### Deploy steps (done)

- Migration 0005 (`run.play`) applied to `insignia-dev` and then to
  production on 20261206, before the ff of 3edcfed.

- Migration 0004 (nation, deck and rules columns) applied to `insignia-dev`
  and then to production on 20261205, before the ff of e81e883. Nothing
  pending.
- Migration 0003 (`run.mistakes` and the clean-board index) applied to
  both on 20261205, before the ff of b9dc668.

### Added

- **History** (Harry, 20261206, #27): a menu item showing this device's
  games for the nation in play. A weekly table covers the last eight weeks,
  with games won of played, a bar for each week (its green part is the
  wins), the fastest win and mistakes a game. Below it are the latest 40
  games: level and service, won or left, date, time, moves, mistakes, hints
  and the deal's rating. A Games filter narrows both to one kind of game.
  After fifteen games, a line compares the last ten with the ten before.

- **Playing cards** (Harry, 20261206): a menu item that deals classic
  patience with an ordinary 52-card deck: seven columns, Ace to King in
  spades, hearts, diamonds and clubs, red on black, the standard rules. The
  solver proves each deal winnable and rates it, and the hints follow its
  line, as in the rank games. Practice only, with no leaderboard. New game's
  Deal again offers it again; its choices start from a rank game.

- **An A on the Acting Sub Lieutenant** (Harry, 20261206): the Navy's card 9
  wore exactly the board of card 10 (Sub Lieutenant), so in Insignia only the
  two could not be told apart. The game now draws a gold A above the acting
  rank's stripe. The real board has no A, and the rank guide says so. A test
  checks that no two cards of one service share a board.

- **Leaderboards by level** (Harry, 20261206): boards are Trained, Standard,
  Veteran and Elite, for tri-service and each service, in place of deal
  sizes. A win goes on the hardest level its deal and card labels reach, so
  switching Training labels on in a Veteran game puts the win on Trained,
  and seven columns from the badges alone is Elite. Worked out from the
  columns and labels already recorded: no migration, and every past win
  lands on its board. The card-mode filter is gone (the level says it);
  the account lists bests by level. The API takes `level=2..5`, and still
  answers an older app's `columns=` with the matching level.

- **Deal again** (Harry, 20261206): the top of the New game window offers
  the last game again in one tap, above the choices. The level descriptions
  no longer name a column count, which was wrong for single-service games
  (each level's card shows its columns).

- **Winnable deals and solver hints** (Harry, 20261206). A solver
  (`engine/solver.ts`) searches each deal before it is dealt, and only deals
  it can prove winnable go on the table: practice deals are picked on the
  device in a Web Worker, ranked deals by the server. Each deal is rated
  easy (the plain hints win it), medium or hard, and the rating shows in the
  deal message, the menu, the win dialog and the game record. The Hint
  button now gives the next step of a line the solver has proved wins, so
  following the hints plays a game through; when the search runs out of time
  it falls back to the plain hint. A device's first deal comes from a list
  of proved deals, as the worker cannot answer before the table is drawn.

- **Navy, Army and Air Force leaderboards** (Harry, 20261206). Single-service
  games at Trained to Elite are now ranked, each service on its own boards at
  6, 7 and 8 columns (one more than tri-service, as the levels deal). The
  server records what each ranked deal was played with and replays the win on
  that deck. The leaderboard window gains a Services choice; the account
  lists single-service bests after the tri-service ones. Recruit and Custom
  house rules stay practice.

- **New game screen** (menu → New game): country, services and level, and it
  remembers your last choice. **Services**: tri-service as before, or Navy,
  Army or Air Force alone, one service's ranks in spades, hearts, diamonds
  and clubs, stacked red on black. **Levels**: Recruit (five columns, every
  card labelled, any card into an empty column), Trained, Standard, Veteran
  and Elite (seven columns, insignia only), plus **Custom** with 5 to 8
  columns, the card labels and three house rules: draw three (the waste fans
  out), one or three passes, and any card into an empty column. Tri-service
  games on the standard rules are ranked as before; Recruit, single-service
  and house-rule games are practice, and the deal says why.
- The deal size has moved from Settings to the new game screen. Settings still
  changes the card labels mid-game. A player who had chosen a deal size starts
  at the nearest level.

- Ranked games, rank tests and certificates now record their nation, and a
  ranked game its deck version and rules. Each leaderboard is one nation's
  board on that nation's current deck, so a deck change starts fresh boards
  instead of mixing old wins with new (the old wins stay recorded). A ranked
  deal from an older deck is refused at submission with a plain message.
- Your record on this device (games played, wins, best time and moves, clean
  wins, recent mistakes) is kept per nation. Games from before nations
  existed count as Australian.

- Each nation has its own address: the Australian game is at `/au`. The bare
  address opens your default nation, chosen under Settings → Nation
  (Australia is the only one until the United Kingdom arrives), and an
  address naming no nation goes there too, keeping its query so Google
  sign-in still returns to the right place. A game in progress is kept per
  nation; Australia keeps the store key it always had, so saved games load.
- Mistakes count. A mistake is a move the rules refuse (putting a card down
  is not one, and undo does not take one back). The win dialog says how many
  mistakes and hints a game took, Settings shows clean wins and mistakes a
  game over the last ten, and ranked games send them to the server. The log
  carries each mistake (`{ t: 'x' }`) and the server's replay checks every
  one really was refused, so nobody is charged a mistake they did not make;
  it keeps the higher of that count and the app's own (an undo takes the
  moves after it, mistakes included, out of the log).
- The leaderboard sorts by time, moves or mistakes (each player's best game
  for that order, ties to the faster win), filters by card mode (Training,
  Standard or Insignia only, replacing the "Insignia only games" switch), and
  has a Clean wins board: no hints and no mistakes, with a note that the
  server can check the mistakes it is sent but not see one left out. A
  Mistakes column sits beside Time and Moves; wins from before the count
  show a dash and never qualify as clean. The v0.1 `insignia=1` query still
  works.

- The solitaire engine is now generic (`engine/`): it takes any deck of two
  or more suits valued Ace to King, explains moves in the deck's own words,
  and supports house rules (draw three, a limit on redeals, any card into an
  empty column). The Australian game runs on it unchanged: twenty recorded
  games (the golden games) replay byte for byte, from deal to hint wording.
  First step of the module engine in `docs/plan-nations-engine.md`.

- Version numbers, starting at v0.1.0. Settings shows the version beside the
  build stamp, the dev ribbon reads "DEV · v0.1.0 · <sha>", and
  `/api/health` carries `version`. The number lives in `shared/version.ts`
  and a unit test keeps it equal to `package.json`; it moves only on a cut.

### Fixed

- A double-click moved two cards: the second tap sent the card home, then the
  browser's double-click sent whatever that move uncovered. Tapping twice still
  sends a card to its best spot; the double-click handler is gone.
- In Insignia only, tapping the picked-up card again puts it down instead of
  moving it for you: finding the spot is the test.
- Finish plays the cards home one at a time, so you see each one slide to its
  pile, and taps wait until it is done.
- The Finish button in the message no longer gets squashed by a long message.
- The end-to-end drive's answer key picked the first rank wearing a badge,
  which is not always the deck's rank when two share one; at the deck level
  it now matches the rank by its name.

- A picked-up card can be put down: tap the bare table or press Escape. Before,
  the only way to change your mind was to try another move, which could count
  as a mistake.

- The end-to-end drive's answer key paired ranks by code, so a deck-level
  question about Lance Corporal (paired by card row with Able Seaman) could
  stop the drive. It now pairs by row at the deck level.

### Changed

- The leaderboards are named by deal size ("6 columns"), since the level names
  now mean something else. The hint no longer asks you to turn the stock when
  nothing in it can come up and play (it used to loop for ever under draw
  three).

- **Deck 3: 54 cards, 18 a suit.** Play-testing asked for the missing officer
  ranks and the E-10 appointments, so three rows sit between E-9 and O-2:
  the senior warrant officer appointments (7), midshipman and officer cadets
  (8), and Acting Sub Lieutenant, Second Lieutenant and Pilot Officer (9).
  The officers now run 10 to 15, J, Q, K. The leaderboards start fresh on
  deck 3 (deck-2 wins stay recorded, off the boards), and a ranked deal
  dealt before the change is refused with the "older deck" message. The
  greedy bot now wins 38% / 19% / 7% at 5 / 6 / 7 columns.

- Leaderboard, Rank test and Account are each their own window. Leaderboard
  and Rank test are menu items; the account is a person icon at the top right
  of the header (your Google picture once signed in). The "Ranked play" window
  with its three tabs is gone.
- Warrant officers' cards carry the Commonwealth Coat of Arms again, drawn in
  low detail (star, shield, kangaroo and emu) so it reads at card size, in
  place of the star-over-shield mark.
- The table's layout counts the deck's suits, ready for a four-suit deck (the
  UK with its Royal Marines): the top row holds the stock, the waste and one
  pile per suit, and when that is wider than the deal the cards size to the
  top row and the columns centre beneath it. Australia's table is unchanged
  (a test pins it to the old layout).
- The Australian deck is now a module of config files, `modules/au/`:
  `ranks.json` (every rank and its insignia), `module.json` (services, code
  order, the fifteen deck rows, the engine's words) and `research.md` (moved
  from `docs/rank-research.md`). Nothing a player sees changes: the data
  read back from the files is identical to the old TypeScript, and the
  twenty recorded games replay byte for byte. `src/data/module.test.ts`
  checks the files are whole.
- The menu moved into a left drawer behind a hamburger button (SpellRR's
  pattern): New game, Rank guide, Ranked play, How to play and Settings, with
  the version at its foot. The header keeps only the bulb, the title, the
  moves and clock, Undo and Hint, so the table gains the room.
- Game messages are a toast instead of a bar under the header: at the foot of
  the screen, or in the header's empty middle on a phone held sideways (there
  a bottom toast sat on the very card a hint named). Messages clear
  themselves after a few seconds, have a close button, and are still read
  out by a live region. The Finish offer keeps the toast up and also appears
  in the menu.
- The header carries the Amhazing bulb as the app logo during play.
- Warrant officers' cards show a simplified mark, the Commonwealth Star over a
  plain shield, in place of a drawing of the Commonwealth Coat of Arms. Using
  the Arms needs written permission from PM&C, which we haven't asked for yet.
  The rank guide still names the real badge.
- Cards wear a neutral stone frame with the service colour as a band across
  the top, instead of a frame in the service colour. The Air Force's light
  blue frame read as one more rank stripe, worst under a Flying Officer's
  single pale-blue lace (Harry chose the neutral frame, 20261205).

### Changed

- The deck grows to fifteen cards a suit, 45 in all, numbered A, 2 … 12, J, Q,
  K. The new Ace is Seaman, Private and Aircraftman (E-2, no badge in any
  service); the new 2 is Able Seaman, Lance Corporal and Leading Aircraftman.
  The Army has no E-3 rank, so Lance Corporal (E-4) takes the Army's 2, as
  Defence's skill-recognition guide pairs them (ruling: Harry, 20261205).
  Every other rank moves up two values. The rank guide's "In the deck" view
  shows one row per card value; the deck-level rank test pairs ranks by card
  row. A game saved on the old deck is dropped rather than reloaded with the
  wrong ranks.

### Changed

- A covered card in a column turns its rank board on its side, so the whole
  badge shows in the strip that stays visible. Columns of face-up cards sit
  closer together as a result (covered cards now overlap like the horizontal
  setting's).

### Added

- Solitaire with ADF rank boards: three suits (Navy, Army, Air Force) of 13
  cards, Ace (E-5) to King (O-10), columns built down in alternating services,
  service piles built up from the Ace.
- Every ADF rank from E-2 to O-10 with its code, abbreviation, insignia drawing
  and a description in words, Tudor Crown throughout.
- Three label modes (Training, Standard, Insignia only) and three deal sizes
  (Recruit 5 columns, Standard 6, Veteran 7).
- Undo, hints that explain themselves, double-tap to auto-move, auto-finish.
- Rank guide: ranks in the deck, all ranks, and all 39 cards as they look in
  play.
- Saved game, settings and a won/played record on the device (IndexedDB).
- Installable PWA with offline play and Amhazing icons.
- Cloudflare Worker serving the app, with `/api/health`, and two environments:
  `insignia-dev.amhazing.com` and `insignia.amhazing.com`.
- Browser harness (`npm run shots`) checking the built app at desktop, phone
  portrait and phone landscape, with screenshots.
- Every rank abbreviation fits its card at 46 to 108 px wide; the browser
  harness measures all 39.
- Rank board setting: Vertical (the default, the board as it is worn) or
  Horizontal (on its side). The harness checks every board stays inside the
  visible part of a covered card in both.
- The rank guide shows the Air Force women's forms with their abbreviations
  (ACW, LACW).
- Accounts (optional): Google sign-in on Better Auth with a Cloudflare D1
  database in Oceania. The game never needs one. Signing out, deleting the
  account (everything goes, certificate links included) and a privacy page.
- Ranked play while signed in and online: the server deals the game, times it
  from the deal and replays the moves before recording a win. Wins under
  250 ms a move are kept but never shown.
- International leaderboard for each deal size: each player's best verified
  time, filtered by country and by insignia-only games, with your own place
  shown when you are outside the top 50.
- Rank equivalency tests (deck ranks, and all ranks from the badge alone): 20
  questions, 30 seconds each, marked by the server, with the right answer and
  why after each one. A pass (18 of 20) earns a certificate with a shareable,
  unlisted link.
- End-to-end browser drive (`npm run e2e`) against `wrangler dev`: signs up,
  wins a ranked deal by clicking the cards, checks the leaderboard, passes a
  test, opens the certificate and deletes the account.

### Changed

- The rank board fills the card. The foot line (full name, service and code)
  is gone: the border colour carries the service, and the full name and code
  stay in each card's accessible label and in the rank guide. (Covered cards
  first shrank their board upright; they now lie it sideways, above.)

### Fixed

- Toolbar icons vanished on hover in light mode: the hover painted a
  near-white wash behind a near-white icon. The hover is now a light wash
  over the dark header in both schemes, and `npm run shots` checks the
  contrast (3:1 or better).
- The Navy's Admiral is abbreviated ADML, not ADM. A unit test now pins all
  54 abbreviations to the services' official lists.

### Deploy steps

- Both environments are live since 20261204 and deployed by hand: Workers
  Builds is not connected, so pushing `dev` or `main` deploys nothing.
- **Every ff to `main`:** fast-forward (`git push origin origin/dev:main`),
  run the deploy-time gate (`git fetch origin dev && git merge-base
  --is-ancestor origin/dev HEAD`, with HEAD at `origin/main` and a clean
  tree), then `npm run deploy:production` as a bare command. Before the ff,
  `npx wrangler d1 migrations list insignia --remote --env production` and
  apply anything unapplied. Check
  `https://insignia.amhazing.com/api/health` answers `"env":"production"` and
  the bundle carries the `main` sha, then run `npm run shots` against it.
- Uptime: dash watches production since its ff of 20261204 (first check up).
- Accounts went to production on the 20261204 ff (c31befc): migrations
  0001 and 0002 applied, `BETTER_AUTH_SECRET` set from a file,
  `GOOGLE_CLIENT_SECRET` set by Harry in both environments. Health answers
  `"accounts":true,"google":true`.
