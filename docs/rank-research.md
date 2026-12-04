# Rank research

Where the rank data in `src/data/ranks.ts` comes from, checked 4 December 2026.
Any change to a rank's name, code, equivalence or insignia needs a source added
here.

## Sources

| Source | Used for | How it was read |
|---|---|---|
| [Defence Pay and Conditions Manual 1.3.40, "Equivalent ranks and classifications"](https://pay-conditions.defence.gov.au/node/238) | The equivalence table, the O-10 ranks, and the rule that an Army rank reference covers its Navy and RAAF equivalents | Search-result extract. The site refused direct requests from the build environment. |
| [Wikipedia, "Australian Defence Force ranks"](https://en.wikipedia.org/wiki/Australian_Defence_Force_ranks) | Rank names, abbreviations, ADF codes, and the insignia images shown in its tables | Fetched in full; the Commons images in its tables were downloaded and compared by eye with the drawings. |
| [Wikipedia, "Australian Army officer rank insignia"](https://en.wikipedia.org/wiki/Australian_Army_officer_rank_insignia) | Army officer insignia: pip, crown and sword-and-baton layouts (Brigadier's triangle of pips, Major General's pip above the sword and baton) | Fetched in full. |
| [Defence news, 1 Aug 2025, "Defence emblems reflect new reign"](https://www.defence.gov.au/news-events/news/2025-08-01/defence-emblems-reflect-new-reign) | St Edward's Crown replaced by King Charles III's Tudor Crown on emblems and insignia | Search-result extract (direct requests refused); the same story is syndicated at [National Tribune](https://www.nationaltribune.com.au/defence-emblems-reflect-new-reign/). |
| [Australian Army, "Changes to Army emblems 2025"](https://www.army.gov.au/about-us/who-we-are/army-brand/changes-army-emblems-2025) | Army roll-out of the Tudor Crown | Search-result extract. |
| [Australian Army Journal, "Opinion piece: 2nd Lieutenant, a necessary development pathway for part-time officers"](https://researchcentre.army.gov.au/library/australian-army-journal-aaj/volume-16-number-1/opinion-piece-2nd-lieutenant-necessary-development-pathway-part-time-officers) | Second Lieutenant being phased out of the regular Army, kept for the reserve | Search-result extract. |

Also seen but not relied on: the Navy, Army and Air Force "ranks" pages on
navy.gov.au, army.gov.au and airforce.gov.au, and Defence's "Badges of rank"
PDF. All refused direct requests from the build environment. Fetching them from
a normal browser is the obvious next check.

## Decisions taken from the sources

- **Codes** are the ADF's own (E-2 … E-10, O-0 … O-10), not NATO codes.
  Ranks sharing a code are equivalent.
- **Crowns** are drawn as the Tudor Crown throughout, because insignia are
  moving to it from August 2025. Older kit still carries St Edward's Crown.
- **Army Captain (O-3) equals Navy Lieutenant**, and **Navy Captain (O-6)
  equals Army Colonel and Group Captain**. This catches out most learners and is
  pinned by a unit test.
- **Staff Sergeant (E-7)** is shown in the guide with a note that the Army no
  longer promotes to it.
- **Second Lieutenant (O-1)** is shown with a note that it is rarely used now,
  because Duntroon graduates are commissioned as Lieutenants.
- **Acting Sub Lieutenant (O-1)** and **Sub Lieutenant (O-2)** are separate
  ranks with separate codes and the same insignia (one gold stripe with the
  curl); the guide shows both.
- **E-10 appointments** (Warrant Officer of the Navy, RSM of the Army, Warrant
  Officer of the Air Force) are shown as appointments, not ranks.
- **O-11** (Admiral of the Fleet, Field Marshal, Marshal of the RAAF) is left
  out: honorary or ceremonial, never in a learner's chain of command.

## Insignia, as drawn

Simplified drawings for learning. Each is described in words in the rank guide
so the drawing is never the only cue.

- **Navy sailors**: Able Seaman figure-of-eight knot; Leading Seaman fouled
  anchor; Petty Officer crossed anchors under a crown; Chief Petty Officer
  anchor in a wreath under a crown; Warrant Officer the Commonwealth Coat of
  Arms; Warrant Officer of the Navy the Arms in a wreath.
- **Navy officers**: gold lace stripes with the executive curl on black
  (Midshipman a white patch and button). Flag officers wear gold shoulder
  boards: Commodore a crown, fouled anchor and one star; Rear, Vice and full
  Admiral a crown, crossed sword and baton, and two, three or four stars.
- **Army soldiers**: gold chevrons (Lance Corporal one, Corporal two, Sergeant
  three), a crown above three chevrons for Staff Sergeant, a crown for Warrant
  Officer Class 2, the Arms for Class 1, the Arms in a wreath for RSM-A.
- **Army officers**: Officer Cadet a white band; then pips, crown, and sword
  and baton, as in the Army officer insignia article above.
- **Air Force airmen**: white chevrons (Leading Aircraftman one, Corporal two,
  Sergeant three), Flight Sergeant three under a crown, Warrant Officer the
  Arms, Warrant Officer of the Air Force the Arms in a wreath.
- **Air Force officers**: black lace with a light blue centre line on dark
  blue: Pilot Officer a thin stripe, Flying Officer one, Flight Lieutenant two,
  Squadron Leader two with a thin one between, Wing Commander three, Group
  Captain four, Air Commodore one broad, then a broad stripe plus one, two or
  three for Air Vice-Marshal, Air Marshal and Air Chief Marshal. Officer Cadet a
  white tab.

## Still to check against an official source

1. The Commonwealth Coat of Arms is drawn as a simplified emblem. Check whether
   using even a simplified Arms in a published game needs permission (the
   Department of the Prime Minister and Cabinet administers its use). Not legal
   advice.
2. Exact star layout on Navy flag officer boards (two-by-two diamond versus a
   column) against current RAN kit.
3. RAAF lace colours: the drawings use black bands with a light blue line on a
   dark blue slide, from the reference images. Confirm against the RAAF's own
   page.
