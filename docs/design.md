# Insignia game design

## The deck

Three suits, one per service: Navy (RAN), Army and Air Force (RAAF). Eighteen
cards per suit, 54 in all, numbered A, 2 … 15, J, Q, K. Each card value is one
row of equivalent ranks, so the Ace of every suit is the same level of
seniority, and so on up to the King.

| Card | Code | Navy | Army | Air Force |
|---|---|---|---|---|
| A | E-2 | Seaman | Private | Aircraftman |
| 2 | E-3 (Army E-4) | Able Seaman | Lance Corporal | Leading Aircraftman |
| 3 | E-5 | Leading Seaman | Corporal | Corporal |
| 4 | E-6 | Petty Officer | Sergeant | Sergeant |
| 5 | E-8 | Chief Petty Officer | Warrant Officer Class 2 | Flight Sergeant |
| 6 | E-9 | Warrant Officer | Warrant Officer Class 1 | Warrant Officer |
| 7 | E-10 | Warrant Officer of the Navy | Regimental Sergeant Major of the Army | Warrant Officer of the Air Force |
| 8 | O-0 | Midshipman | Officer Cadet | Officer Cadet |
| 9 | O-1 | Acting Sub Lieutenant | Second Lieutenant | Pilot Officer |
| 10 | O-2 | Sub Lieutenant | Lieutenant | Flying Officer |
| 11 | O-3 | Lieutenant | Captain | Flight Lieutenant |
| 12 | O-4 | Lieutenant Commander | Major | Squadron Leader |
| 13 | O-5 | Commander | Lieutenant Colonel | Wing Commander |
| 14 | O-6 | Captain | Colonel | Group Captain |
| 15 | O-7 | Commodore | Brigadier | Air Commodore |
| J | O-8 | Rear Admiral | Major General | Air Vice-Marshal |
| Q | O-9 | Vice Admiral | Lieutenant General | Air Marshal |
| K | O-10 | Admiral | General | Air Chief Marshal |

### The two junior rows (added 20261205, Harry's ask)

The deck first started at E-5, because below it the services do not line up
cleanly. Harry asked for the Private and Able ranks, so two rows were added:

- **A, E-2: Seaman, Private, Aircraftman.** A true three-way row. None of the
  three wears a rank badge, so a blank board is an Ace in every service.
- **2: Able Seaman, Lance Corporal, Leading Aircraftman.** Able Seaman and
  Leading Aircraftman are E-3. The Army has no E-3 rank: Defence's pay table
  sets "Private Proficient" beside them at E03, but that is a pay point with no
  badge, so it would look exactly like the Army's Ace. Defence's
  skill-recognition guide lists Lance Corporal as the Able Seaman and Leading
  Aircraftman equivalent, and it has its own badge (one chevron, like Leading
  Aircraftman), so it takes the Army's 2 though it is coded E-4. Ruling: Harry,
  20261205. The rank guide's "In the deck" view shows this row together and
  says "E-3 (Army E-4)"; "All ranks" keeps every rank at its own code.

### The E-10, O-0 and O-1 rows (deck 3, added 20261205, Harry's play-test ask)

Play-testing asked for the "two missing officer ranks" and the E-10
appointments, so three rows went in between E-9 and O-2: the Warrant Officer
of the Navy, RSM of the Army and Warrant Officer of the Air Force (7); the
midshipman and officer cadets (8); and the Acting Sub Lieutenant, Second
Lieutenant and Pilot Officer (9). Every later card moves up three, so the
officers run 10 to 15, then J, Q, K.

One look-alike: the Navy's Acting Sub Lieutenant (9) and Sub Lieutenant (10)
wear the same shoulder board. The game draws an A for acting above the Acting
Sub Lieutenant's stripe (Harry, 20261206), so they can be told apart in
Insignia only. The real board carries no A, and the rank guide says so.

### What is left out, and why

A card value needs a rank in all three services, or one suit has a hole in it.

- **E-7** (Staff Sergeant): Army only, and no longer promoted to.
E-10, O-0 and O-1 were left out until deck 3 (above). It still appears in the Rank guide under "All ranks".

## Rules

Klondike-style patience, adapted for three suits.

- **Columns** build downwards: a card goes on the next rank **up**, from a
  **different** service. Moving a run of face-up cards is allowed when its top
  card fits.
- **Empty columns** take a King (four-star) only.
- **Service piles** build upwards from the Ace, one service each.
- **Stock**: turn one card at a time, unlimited passes back through the waste.
- Undo, hints and auto-finish (when every card is face up and the stock is
  empty) are always available. This is a training game, not a scored contest.

"Different service" replaces Klondike's alternating colours. With three suits it
is easier to satisfy than red-on-black, which is one reason the deal needed
tuning (below).

## Difficulty: deal size

A greedy hint-following bot played 1,000 random deals at each column count
(draw one, unlimited passes):

| Columns | Bot wins | Rate | Name in Settings |
|---|---|---|---|
| 5 | 384 | 38% | Recruit |
| 6 | 189 | 19% | Standard (default) |
| 7 | 68 | 7% | Veteran |
| 8 | 10 | 1% | (not offered) |

Measured again on 20261205 for the 54-card deck 3 (deck 2's 45 cards gave
43%, 22% and 7%; the 39-card deck 47%, 25% and 9%). Three more rows made the
game a little harder at five and six columns and left seven where it was.
Seven columns is classic Klondike's layout; with 54 cards it deals 28 and
leaves 26 in the stock. Six columns deals 21 and leaves 33. A person plays
better than the greedy bot, so real win rates should be higher; the
measurement is for comparing settings, not a promise.

The unit tests re-run a 300-deal playout at the default size on every
`npm test` and expect more than 45 wins (58 with the 54-card deck, 67 with
the 45-card one, 88 with the 39-card one), so a rule change that makes the
game unwinnable fails the build.

## Levels (20261205, Harry's play-test ask)

The new game screen offers five levels and Custom. Each level sets the deal,
the card labels and the house rules; the bot's tri-service win rate over 1,000
deals (300 for the house rules) is the step between them.

| Level | Columns | Labels | House rules | Bot wins | Ranked |
|---|---|---|---|---|---|
| 1 Recruit | 5 | Training | any card into an empty column | 88% | no |
| 2 Trained | 5 | Training | standard | 38% | yes, 5-column board |
| 3 Standard | 6 | Standard | standard | 19% | yes, 6-column board |
| 4 Veteran | 7 | Standard | standard | 7% | yes, 7-column board |
| 5 Elite | 7 | Insignia only | standard | 7% | yes, 7-column board |

Elite plays Veteran's deal with the labels gone, so its extra difficulty is the
reading, which a bot cannot measure. Insignia only also drops tap-twice, so
the player has to find each card's place. A new player starts at Trained;
after that the screen opens on the last game's choices.

Custom sets columns (5 to 8), labels and three house rules. The bot's rates
with them, 300 deals each:

| House rule | 5 columns | 6 columns | 7 columns |
|---|---|---|---|
| Any card into an empty column | 88% | 81% | 68% |
| Three cards from the stock, unlimited passes | 2% | 2% | 1% |
| Three cards, three passes | | 0% | |

Draw three is brutal with 54 cards in three suits: the greedy bot almost never
wins, though people do better than the bot. It stays in Custom rather than in
a level. Only the standard rules are ranked, and the Worker replays every
ranked win under them, so a forged client cannot rank a relaxed game.

The draw-three measurement first hung: the hint said "turn the stock" for ever
when the cards that could play never surfaced in threes. The hint now turns
the stock on a copy, two full passes at most, and suggests it only when a
playable card actually comes up (`stockHasPlay` in `engine/engine.ts`).

### Single-service games (Harry's idea, 20261205)

Navy, Army or Air Force alone: the service's eighteen ranks in each of the
four playing-card suits, 72 cards, stacked red on black as in ordinary
patience. It teaches one service's ladder where tri-service teaches
equivalence. The engine needed one addition, a suit `group`, shared with the
planned classic deck: each military suit is its own group, so the Australian
game and its golden games are unchanged.

| Columns | Tri-service (54 cards) | Single-service (72 cards) |
|---|---|---|
| 5 | 38% | 61% |
| 6 | 19% | 46% |
| 7 | 7% | 23% |
| 8 | 1% | 10% |

Four suits play easier, so a single-service game deals one column more than
the same tri-service level, which puts it close to the tri-service rate (Trained
46% against 38%, Standard 23% against 19%, Veteran 10% against 7%). Each
service has its own leaderboards at 6, 7 and 8 columns (Harry, 20261206); the
run records what it was played with (`run.play`) and the Worker replays the
win on that deck.

In Insignia only, a single-service card keeps a small index band with its suit
symbol, because the suit is part of what decides where it goes.

### Four suits (measured 20261205, for the UK's Royal Marines)

The same bot, 1,000 deals each, on a toy deck of 15 values a suit. With three
suits the toy deck scores exactly what the Australian deck does, so it is a
fair stand-in for a deck that does not exist yet.

| Columns | 3 suits (AU) | 4 suits |
|---|---|---|
| 5 | 43% | 77% |
| 6 | 22% | 58% |
| 7 | 7% | 39% |
| 8 | 2% | 16% |

A fourth suit makes the game far easier: every card has three suits to go on
instead of two, and 60 cards leave more of the deck in the stock. On the
Australian sizes a UK game would be a walkover at Recruit and easy at
Standard. Shifting a column puts it back in the same range: 6 / 7 / 8 columns
give 58% / 39% / 16% against Australia's 43% / 22% / 7%. So a deck should name
its own deal sizes (a decision for Harry before v0.4).

Eight columns fit every phone, with smaller cards: 43 px wide on a 390 px
phone and 35 px on a 320 px one, under the 40 px the table otherwise keeps as
a minimum. The layout gives the minimum up before it lets a card fall off the
edge (`src/ui/layout.ts`).

## Leaderboards by level (20261206, Harry's ask)

A ranked win goes on one board: the hardest level whose deal and card labels
it matched or beat, counting columns from the tri-service deal (single
service deals one more). Elite: 7 columns, insignia only. Veteran: 7
columns, abbreviations or better. Standard: 6 or more, abbreviations or
better. Trained: everything else. `boardLevel` in `shared/schema.ts`, and
the same rule in SQL in `worker/boards.ts`; a test runs both over every
combination.

## Winnable deals and difficulty (20261206, Harry's ask)

Every deal is searched before it is dealt, and only deals the solver proves
winnable go on the table (`engine/solver.ts`). The search is depth first,
remembers every position it has seen, sends a card home whenever nothing
could still need it on the table, and stops after a budget of 5,000
positions. Its legality checks answer yes or no without the engine's
explanations, which made it about 50 times faster than the first version.

Budget against deals proved winnable, 30 deals of seven tri-service columns:

| Budget | Proved | Time (avg / worst) |
|---|---|---|
| 1,000 | 13 | 11 ms / 22 ms |
| 5,000 | 14 | 58 ms / 128 ms |
| 20,000 | 17 | 191 ms / 539 ms |

The unproved deals are mostly not lost, only unproved, so a deal that does
not solve is rerolled. Dealing 40 games per setup (laptop, Node):

| Setup | Easy | Medium | Hard | Tries (avg / worst) | Time (avg / worst) |
|---|---|---|---|---|---|
| Recruit, 5 | 31 | 9 | 0 | 1.0 / 1 | 25 / 62 ms |
| Tri, 5 | 24 | 10 | 6 | 1.4 / 4 | 59 / 208 ms |
| Tri, 6 | 17 | 16 | 7 | 1.8 / 5 | 100 / 338 ms |
| Tri, 7 | 4 | 29 | 7 | 2.3 / 15 | 153 ms / 1.3 s |
| Navy, 8 | 13 | 23 | 4 | 3.8 / 18 | 400 ms / 2.2 s |
| Tri, 6, draw three | 0 | 20 | 20 | 2.8 / 11 | 194 / 902 ms |
| Tri, 6, one pass | none proved in 30 tries | | | | 2.6 s |

The rating: **easy** when following the plain hints wins the deal, **medium**
when the solver needed at most 1,000 positions, otherwise **hard**. On the
phone the search runs in a Web Worker and gives up after three seconds,
dealing the last deal tried with a note that it may not come out; the server
tries up to 20 seeds (about 150 ms of CPU at seven columns).

**One pass through the stock is close to unwinnable.** A five-column deal
leaves 39 of the 54 cards in the stock; with one pass the solver proved none
of 20 deals winnable even at 20,000 positions, against 9 with three passes
and 19 with no limit. It stays in Custom as a challenge, with the warning
deal message.

Hints use the same search from the position in play: the next step of a
winning line, kept while the player follows it.

## Learning design

- **Label modes** fade the help: Training shows names, codes, card values and
  lights up legal targets; Standard shows abbreviations; Insignia only shows the
  badge alone.
- **Messages explain, never just refuse.** A wrong move says why in rank terms
  ("A Captain (Army, O-3) goes on the next rank up in another service:
  Lieutenant Commander (Navy) or Squadron Leader (Air Force). That card is a
  Captain (Navy, O-6)."), and a double-tap with no legal move says where the
  card will go once it can.
- **Same-service moves are the classic mistake** and get their own message,
  because they are the move that tests whether the player knows equivalence
  rather than order within one service.
- **The Rank guide** lines every rank up by code, with insignia, abbreviation,
  description and notes, plus a Cards view showing all 54 faces as they look in
  play.

## Card face

A card shows, top to bottom: an index band (card value in the service colour,
then the abbreviation), the rank board laid on its side, then the full name and
service. When a card is covered in a column, the index band and the sideways
board stay visible, so a column can be read without uncovering anything. In
Insignia-only mode the index band is dropped and only the board shows.

Card width comes from the table width (columns plus gaps, capped at 140 px),
except on a short screen such as a phone on its side, where the height decides
so the top row and a dealt column still fit. Below 76 px wide the face switches
to a compact layout: a larger index and the code only, with the service carried
by the border colour.

## Open questions for Harry

1. Domain: the brief said `Insignia.amazing.com`; the build assumes
   `insignia.amhazing.com`.
2. Deck range: settled 20261205, E-2 to O-10 with Lance Corporal as the Army's
   2 (above). Officer cadets as a "Joker" is still open.
3. Coat of Arms and Defence insignia: check whether permission is needed before
   public release (not legal advice).
4. Audience: ADF Cadets, recruits, families, defence industry? It changes the
   help text and whether to add scoring or leaderboards.
