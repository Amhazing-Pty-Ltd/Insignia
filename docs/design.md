# Insignia game design

## The deck

Three suits, one per service: Navy (RAN), Army and Air Force (RAAF). Fifteen
cards per suit, 45 in all, numbered A, 2 … 12, J, Q, K. Each card value is one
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
| 7 | O-2 | Sub Lieutenant | Lieutenant | Flying Officer |
| 8 | O-3 | Lieutenant | Captain | Flight Lieutenant |
| 9 | O-4 | Lieutenant Commander | Major | Squadron Leader |
| 10 | O-5 | Commander | Lieutenant Colonel | Wing Commander |
| 11 | O-6 | Captain | Colonel | Group Captain |
| 12 | O-7 | Commodore | Brigadier | Air Commodore |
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

### What is left out, and why

A card value needs a rank in all three services, or one suit has a hole in it.

- **E-7** (Staff Sergeant): Army only, and no longer promoted to.
- **E-10** (Warrant Officer of the Navy, RSM of the Army, Warrant Officer of the
  Air Force): appointments held by one person at a time, not ranks a learner
  will meet.
- **O-0 and O-1** (officer cadets, midshipmen, second lieutenants, pilot
  officers): training ranks, and Second Lieutenant is rarely used now (Duntroon
  graduates are commissioned as Lieutenants).

All of these still appear in the Rank guide under "All ranks".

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
| 5 | 431 | 43% | Recruit |
| 6 | 215 | 22% | Standard (default) |
| 7 | 72 | 7% | Veteran |

Measured again on 20261205 for the 45-card deck (the 39-card deck gave 47%,
25% and 9%). Seven columns is classic Klondike's layout, but with only 45 cards
it buries most of the deck face down (28 dealt, 17 in the stock) and the bot
won fewer than one game in ten. Six columns deals 21 cards and leaves 24 in the
stock. A
person plays better than the greedy bot, so real win rates should be higher;
the measurement is for comparing settings, not a promise.

The unit tests re-run a 300-deal playout at the default size on every
`npm test` and expect more than 45 wins (67 with the 45-card deck; 88 with the 39-card one), so a rule
change that makes the game unwinnable fails the build.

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
  description and notes, plus a Cards view showing all 45 faces as they look in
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
