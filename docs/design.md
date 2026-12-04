# Insignia game design

## The deck

Three suits, one per service: Navy (RAN), Army and Air Force (RAAF). Thirteen
cards per suit, 39 in all. Each card value is one ADF equivalence code, so the
Ace of every suit is the same level of seniority, and so on up to the King.

| Card | Code | Navy | Army | Air Force |
|---|---|---|---|---|
| A | E-5 | Leading Seaman | Corporal | Corporal |
| 2 | E-6 | Petty Officer | Sergeant | Sergeant |
| 3 | E-8 | Chief Petty Officer | Warrant Officer Class 2 | Flight Sergeant |
| 4 | E-9 | Warrant Officer | Warrant Officer Class 1 | Warrant Officer |
| 5 | O-2 | Sub Lieutenant | Lieutenant | Flying Officer |
| 6 | O-3 | Lieutenant | Captain | Flight Lieutenant |
| 7 | O-4 | Lieutenant Commander | Major | Squadron Leader |
| 8 | O-5 | Commander | Lieutenant Colonel | Wing Commander |
| 9 | O-6 | Captain | Colonel | Group Captain |
| 10 | O-7 | Commodore | Brigadier | Air Commodore |
| J | O-8 | Rear Admiral | Major General | Air Vice-Marshal |
| Q | O-9 | Vice Admiral | Lieutenant General | Air Marshal |
| K | O-10 | Admiral | General | Air Chief Marshal |

### What is left out, and why

A card value needs a rank in all three services, or one suit has a hole in it.

- **E-2 to E-4** (Seaman, Able Seaman, Private, Lance Corporal, Aircraftman,
  Leading Aircraftman): the services do not line up cleanly here. The Navy and
  Air Force have no E-4, and Able Seaman and Leading Aircraftman sit at E-3 while
  Lance Corporal is E-4. Starting the deck at E-5 keeps every row a true
  three-way equivalence.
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
| 5 | 472 | 47% | Recruit |
| 6 | 251 | 25% | Standard (default) |
| 7 | 90 | 9% | Veteran |

Seven columns is classic Klondike's layout, but with only 39 cards it buries
most of the deck face down (28 dealt, 11 in the stock) and the bot won fewer
than one game in ten. Six columns deals 21 cards and leaves 18 in the stock. A
person plays better than the greedy bot, so real win rates should be higher;
the measurement is for comparing settings, not a promise.

The unit tests re-run a 300-deal playout at the default size on every
`npm test` and expect more than 45 wins (88 at the time of writing), so a rule
change that makes the game unwinnable fails the build.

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
  description and notes, plus a Cards view showing all 39 faces as they look in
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
2. Deck range: E-5 to O-10 (above). Should junior ranks (E-2 to E-4) appear in
   a variant, or officer cadets as a "Joker"?
3. Coat of Arms and Defence insignia: check whether permission is needed before
   public release (not legal advice).
4. Audience: ADF Cadets, recruits, families, defence industry? It changes the
   help text and whether to add scoring or leaderboards.
