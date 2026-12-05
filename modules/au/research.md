# Australia: rank research

Licence: CC BY-SA 4.0 (Amhazing Pty Ltd), like all research in this repo.

Where the rank data in `ranks.json` and the deck rows in `module.json` come from, checked 4 December 2026
(abbreviations re-checked the same day against the services' own pages).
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
| [Navy, "Ranks"](https://www.navy.gov.au/about-navy/ranks) and [Navy, "Admiral"](https://www.navy.gov.au/ranks/admiral) | Every Navy abbreviation, including **ADML** for Admiral | Search-result extracts, 4 Dec 2026 (the site refused direct requests). The Navy Families Handbook (Aug 2025, navy.gov.au) carries the same set. |
| [Army, "Ranks"](https://www.army.gov.au/about-us/ranks) and [commissioned officer ranks](https://www.army.gov.au/our-people/ranks/commissioned-officer-ranks) | Every Army abbreviation; Officer Cadet is OCDT, and Staff Cadet (SCDT) at Duntroon | Search-result extracts, 4 Dec 2026. Defence's Military English "Ranks in the Australian Army" sheet (2024) agrees. |
| [Air Force, "Ranks"](https://www.airforce.gov.au/about-us/ranks) | Every RAAF abbreviation, and the women's forms ACW and LACW | Search-result extracts, 4 Dec 2026. The RAAF history house style guide (2022) says rank abbreviations take no full stops and corrects OCDT to OFFCDT for the Air Force. |
| [Defence, "Military skill recognition"](https://www.defence.gov.au/adf-members-families/military-life-cycle/transition/military-skill-recognition) | Lance Corporal listed as the equivalent of Able Seaman and Leading Aircraftman, which puts it on the deck's 2 (ruling: Harry, 20261205) | Search-result extract, 5 Dec 2026. The pay manual's 1.3.40 table (row above) sets Able Seaman, "[Private Proficient]\*" and Leading Aircraftman at E03, per the same search; Private Proficient is a pay point, not a rank, and has no badge. |
| [Defence, "Badges of rank"](https://www.defence.gov.au/sites/default/files/2020-11/Badges_of_rank.pdf) | Cross-check of the abbreviations | Search-result extracts only; the PDF refused direct requests. |

**Abbreviation check, 4 Dec 2026.** 53 of the 54 abbreviations matched the
services' own pages. The one error was Navy Admiral, written ADM here and ADML
by the Navy; it is fixed, and `src/data/ranks.test.ts` now pins all 54. No
rank was found renamed since 2023 (including the gender-specific RAAF titles).
The Style Manual's ADF page (stylemanual.gov.au/node/159) was down when
checked, so it is still worth a look.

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
- **Deck 3 (20261205, Harry's play-test ask)** puts E-10, O-0 and O-1 in the
  deck as cards 7, 8 and 9. E-10 is one row: WO-N, RSM-A and WOFF-AF hold one
  appointment each, and they are the senior warrant officer of their service,
  so they line up exactly. O-0 is MIDN, OCDT and OFFCDT. O-1 is ASLT, 2LT and
  PLTOFF. Because ASLT and SBLT share an insignia, cards 9 and 10 of the Navy
  looked the same in Insignia only.
- **The acting mark (Harry, 20261206):** the game draws an A above the
  Acting Sub Lieutenant's stripe so cards 9 and 10 can be told apart. It is
  the game's own mark, not part of the real board, and the rank guide's
  description says so.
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

1. The Commonwealth Coat of Arms: PM&C requires written permission to use
   it. The cards draw it in low detail (Harry, 20261205, after play-testing:
   "put back the coat of arms, just make it low detail"); the request to PM&C
   on the education ground is still to make. See `docs/licences.md`.
2. Exact star layout on Navy flag officer boards (two-by-two diamond versus a
   column) against current RAN kit.
3. RAAF lace colours: the drawings use black bands with a light blue line on a
   dark blue slide, from the reference images. Confirm against the RAAF's own
   page.
