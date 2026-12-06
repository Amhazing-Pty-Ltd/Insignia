# United States: rank research

Licence: CC BY-SA 4.0 (Amhazing Pty Ltd), like all research in this repo.
The rank tables below draw on English Wikipedia's rank templates by their
contributors (CC BY-SA 4.0); each template is linked in the sources. The
Commons insignia images were viewed for checking only and are not copied.

Status: **recommendations proposed, awaiting Harry's rulings.** Harry's
"Go with your recommendations" (6 December 2026) was given for Chile; the
US services question (Question 1) goes to him before the US build. The
deck in `module.draft.json` and `ranks.draft2.json` is drawn from the table
under "The deck". Everything was read on 6 December 2026. Items marked
**[unconfirmed]** have no source read yet and must be checked before the
deck ships. `ranks.draft.json` is the machine extract this research started
from; it is kept for reference.

## Sources

| # | Source | Date | Used for | How it was read |
|---|---|---|---|---|
| S1 | [37 U.S.C. § 201, "Pay grades: assignment to; general rules"](https://www.law.cornell.edu/uscode/text/37/201) (Cornell LII) | current to Pub. L. 119–60, 18 Dec 2025 | Officer pay grades O-1 to O-10 and their titles in every service; warrant grades W-1 to W-5 | Subsections (a) and (b) in full |
| S2 | [10 U.S.C. § 741, "Rank: commissioned officers of the armed forces"](https://www.law.cornell.edu/uscode/text/10/741) | current | The statutory equivalence of officer grades between the services (Army, Air Force, Marine Corps and Space Force against Navy and Coast Guard) | Subsection (a) in full |
| S3 | [10 U.S.C. § 101(a)(4)](https://www.law.cornell.edu/uscode/text/10/101) | current | The six armed forces: Army, Navy, Air Force, Marine Corps, Space Force and Coast Guard | The definition |
| S4 | [14 U.S.C. § 103](https://www.law.cornell.edu/uscode/text/14/103) | current | The Coast Guard is in the Department of Homeland Security except when operating as a service in the Navy | Subsections (a) and (b) |
| S5 | [Military OneSource, "Military Insignia: What Are Those Stripes and Bars?"](https://www.militaryonesource.mil/military-basics/new-to-the-military/military-insignia-what-are-those-stripes-and-bars/) (Department of Defense) | 17 Jun 2026 | Officer devices by grade (gold bar, silver bar, two silver bars, gold and silver oak leaves, silver eagle, one to four stars); Army Corporal and Specialist both E-4; E-1 titles; Space Force enlisted titles; Coast Guard chiefs E-7 to E-9 | In full |
| S6 | Wikipedia rank templates (raw wikitext): [US Army Enlisted](https://en.wikipedia.org/wiki/Template:US_Army_Enlisted), [US Army Officer](https://en.wikipedia.org/wiki/Template:US_Army_Officer), [US Army Warrant Officer](https://en.wikipedia.org/wiki/Template:US_Army_Warrant_Officer), [USMC enlisted ranks](https://en.wikipedia.org/wiki/Template:USMC_enlisted_ranks), [USMC officer](https://en.wikipedia.org/wiki/Template:USMC_officer), [USMC Warrant Officer](https://en.wikipedia.org/wiki/Template:USMC_Warrant_Officer), [USN Enlisted](https://en.wikipedia.org/wiki/Template:USN_Enlisted), [USN Officer](https://en.wikipedia.org/wiki/Template:USN_Officer), [USN Warrant Officer](https://en.wikipedia.org/wiki/Template:USN_Warrant_Officer), [USAF Enlisted](https://en.wikipedia.org/wiki/Template:USAF_Enlisted), [USAF Officer](https://en.wikipedia.org/wiki/Template:USAF_Officer), [USAF Warrant Officer](https://en.wikipedia.org/wiki/Template:USAF_Warrant_Officer), [USSF Enlisted](https://en.wikipedia.org/wiki/Template:USSF_Enlisted), [USSF Officer](https://en.wikipedia.org/wiki/Template:USSF_Officer), [USCG Enlisted](https://en.wikipedia.org/wiki/Template:USCG_Enlisted), [USCG Officer](https://en.wikipedia.org/wiki/Template:USCG_Officer), [USCG Warrant Officer](https://en.wikipedia.org/wiki/Template:USCG_Warrant_Officer) | revisions current 6 Dec 2026 | Enlisted titles by pay grade, every abbreviation, NATO codes, the Commons file of each badge | In full |
| S7 | Wikipedia, ["United States Space Force rank insignia"](https://en.wikipedia.org/wiki/United_States_Space_Force_rank_insignia) | revision current 6 Dec 2026 | The 2020 attempt to give the Space Force naval ranks, dropped from the final FY2021 NDAA | History section |
| S8 | The NATO comparative templates in `ranks.draft.json` (Wikipedia, extracted 6 Dec 2026) | 6 Dec 2026 | Cross-check of NATO codes; Commons file names | The extract |
| S9 | Wikimedia Commons insignia images (listed under "Insignia drawn") | viewed 6 Dec 2026 | What each badge looks like, checked by eye | 85 images at 300 px; reference only |
| S10 | [18 U.S.C. § 701](https://www.law.cornell.edu/uscode/text/18/701) and [§ 713](https://www.law.cornell.edu/uscode/text/18/713); [32 CFR part 507](https://www.ecfr.gov/current/title-32/subtitle-A/chapter-V/subchapter-B/part-507) (eCFR) | current | Emblem triage (below) | § 701 in full; § 713(a); part 507 §§ 507.1, 507.4, 507.5 |
| S11 | Web search results naming Air & Space Forces Magazine, "Space Force to Adopt 'Specialist,' Other New Ranks Feb. 1" and spaceforce.mil, "Space Force releases service-specific rank names" | 2021 | Date of the Space Force's own enlisted titles (1 Feb 2021) | Search summary only; the articles were not opened |

**Unreachable.** Every `.mil` site the brief named refused the build
environment with an Akamai "Access Denied" (HTTP 403), by `curl` and by the
web-fetch tool alike: defense.gov/Resources/Insignia (and its new home,
war.gov/Resources/Insignias, which S5 links as "the War Department's
display"), army.mil/ranks, navy.mil, marines.mil/Ranks, af.mil,
spaceforce.mil, uscg.mil, dfas.mil (pay tables), esd.whs.mil (DoD Manual
5110.04, which carries the DoD's rank-abbreviation tables),
media.defense.gov, afpc.af.mil and mynavyhr.navy.mil. web.archive.org reset
the connection. The recruiting sites (goarmy.com, navy.com, airforce.com,
spaceforce.com, gocoastguard.com, marines.com) answered, but no rank page
was found at the addresses tried. So the **abbreviations and enlisted titles
rest on S6** (whose templates cite army.mil, marines.mil and the DFAS pay
tables) with S5 as a partial official check, and the officer titles and
equivalences rest on statute (S1, S2). Reading defense.gov's insignia
display from a normal browser is the first check before the deck ships.

## The six services

The United States has six armed forces (S3). Equivalence between them is
by **pay grade**: the same grade draws the same basic pay in every service
(S5), and statute sets the officer grades side by side (S1, S2). The pay
grade is the code this module uses (E-1 to E-9, W-1 to W-5, O-1 to O-10),
the way Australia uses the ADF's own codes. The NATO code follows the pay
grade exactly for enlisted ranks (E-*n* is OR-*n*); for officers O-1 and
O-2 are both OF-1, then O-*n* is OF-(*n*−1) (S6, S8). Warrant officers rank
above all enlisted members and below every commissioned officer; NATO codes
them WO-1 to WO-5 (S6).

Each service writes its abbreviations its own way (S6): the **Army in
capitals** (SSG, CPT, LTC), the **Marine Corps in run-together mixed case**
(SSgt, LtCol, BGen), the **Navy and Coast Guard in capitals** (PO1, LCDR,
RDML), and the **Air Force and Space Force in spaced mixed case** (SSgt,
Lt Col, Brig Gen). The Air Force uses no full stops in grade abbreviations
(S6, citing the DoD captioning style guide).

### United States Army (S6; officer titles S1)

| Rank | Abbr | Grade | NATO | Badge |
|---|---|---|---|---|
| Private | PV1 | E-1 | OR-1 | None |
| Private | PV2 | E-2 | OR-2 | One chevron |
| Private First Class | PFC | E-3 | OR-3 | One chevron over one rocker |
| Specialist | SPC | E-4 | OR-4 | An eagle on a shield-shaped patch |
| Corporal | CPL | E-4 | OR-4 | Two chevrons |
| Sergeant | SGT | E-5 | OR-5 | Three chevrons |
| Staff Sergeant | SSG | E-6 | OR-6 | Three chevrons, one rocker |
| Sergeant First Class | SFC | E-7 | OR-7 | Three chevrons, two rockers |
| Master Sergeant | MSG | E-8 | OR-8 | Three chevrons, three rockers |
| First Sergeant | 1SG | E-8 | OR-8 | Three and three, with a diamond between |
| Sergeant Major | SGM | E-9 | OR-9 | Three and three, with a star between |
| Command Sergeant Major | CSM | E-9 | OR-9 | Three and three, with a star in a wreath |
| Sergeant Major of the Army | SMA | E-9 | OR-9 | Three and three, with an eagle between two stars (unique pay) |
| Warrant Officer 1 | WO1 | W-1 | WO-1 | Silver bar, one black square |
| Chief Warrant Officer 2 | CW2 | W-2 | WO-2 | Silver bar, two black squares |
| Chief Warrant Officer 3 | CW3 | W-3 | WO-3 | Silver bar, three black squares [image not viewed] |
| Chief Warrant Officer 4 | CW4 | W-4 | WO-4 | Silver bar, four black squares [image not viewed] |
| Chief Warrant Officer 5 | CW5 | W-5 | WO-5 | Silver bar, black line along it |
| Second Lieutenant | 2LT | O-1 | OF-1 | Gold bar |
| First Lieutenant | 1LT | O-2 | OF-1 | Silver bar |
| Captain | CPT | O-3 | OF-2 | Two silver bars |
| Major | MAJ | O-4 | OF-3 | Gold oak leaf |
| Lieutenant Colonel | LTC | O-5 | OF-4 | Silver oak leaf |
| Colonel | COL | O-6 | OF-5 | Silver eagle |
| Brigadier General | BG | O-7 | OF-6 | One silver star |
| Major General | MG | O-8 | OF-7 | Two stars |
| Lieutenant General | LTG | O-9 | OF-8 | Three stars |
| General | GEN | O-10 | OF-9 | Four stars |
| General of the Army | GA | special grade | OF-10 | Five stars in a ring; wartime only, none serving |

Enlisted chevrons are gold on a dark blue patch and point up; rockers curve
under them (S9). Officers' metal insignia sit near the outer end of the
shoulder loop of the Army Green Service Uniform, a dark olive-brown loop
with a button (S9). PVT is used for both private grades when the grade does
not matter (S6).

### United States Marine Corps (S6; officer titles S1)

| Rank | Abbr | Grade | NATO | Badge |
|---|---|---|---|---|
| Private | Pvt | E-1 | OR-1 | None |
| Private First Class | PFC | E-2 | OR-2 | One chevron |
| Lance Corporal | LCpl | E-3 | OR-3 | One chevron, crossed rifles |
| Corporal | Cpl | E-4 | OR-4 | Two chevrons, crossed rifles |
| Sergeant | Sgt | E-5 | OR-5 | Three chevrons, crossed rifles |
| Staff Sergeant | SSgt | E-6 | OR-6 | Three chevrons, one rocker, crossed rifles |
| Gunnery Sergeant | GySgt | E-7 | OR-7 | Three chevrons, two rockers, crossed rifles |
| Master Sergeant | MSgt | E-8 | OR-8 | Three chevrons, three rockers, crossed rifles |
| First Sergeant | 1stSgt | E-8 | OR-8 | Three and three, with a diamond |
| Master Gunnery Sergeant | MGySgt | E-9 | OR-9 | Three chevrons, four rockers, a bursting bomb |
| Sergeant Major | SgtMaj | E-9 | OR-9 | Three chevrons, four rockers, a star |
| Sergeant Major of the Marine Corps | SMMC | E-9 | OR-9 | Three and four, with the Marine Corps emblem between two stars (unique pay) |
| Warrant Officer | WO | W-1 | WO-1 | Gold bar, two scarlet squares |
| Chief Warrant Officer 2 | CWO2 | W-2 | WO-2 | Gold bar, three scarlet squares |
| Chief Warrant Officer 3 | CWO3 | W-3 | WO-3 | Silver bar, two scarlet squares [image not viewed] |
| Chief Warrant Officer 4 | CWO4 | W-4 | WO-4 | Silver bar, three scarlet squares [image not viewed] |
| Chief Warrant Officer 5 | CWO5 | W-5 | WO-5 | Silver bar, scarlet line |
| Second Lieutenant | 2ndLt | O-1 | OF-1 | Gold bar |
| First Lieutenant | 1stLt | O-2 | OF-1 | Silver bar |
| Captain | Capt | O-3 | OF-2 | Two silver bars |
| Major | Maj | O-4 | OF-3 | Gold oak leaf |
| Lieutenant Colonel | LtCol | O-5 | OF-4 | Silver oak leaf |
| Colonel | Col | O-6 | OF-5 | Silver eagle |
| Brigadier General | BGen | O-7 | OF-6 | One star |
| Major General | MajGen | O-8 | OF-7 | Two stars |
| Lieutenant General | LtGen | O-9 | OF-8 | Three stars |
| General | Gen | O-10 | OF-9 | Four stars |

The Marine Corps has no five-star grade. Dress blue chevrons are gold on
scarlet; service chevrons are green on khaki (S6, S9). The Marine Corps is a
separate service within the Department of the Navy [unconfirmed: from
memory]; S1 and S2 group its officer titles with the Army's.

### United States Navy (S6; officer titles S1)

| Rank | Abbr | Grade | NATO | Badge (sleeve rating badge; officers' shoulder boards) |
|---|---|---|---|---|
| Seaman Recruit | SR | E-1 | OR-1 | None |
| Seaman Apprentice | SA | E-2 | OR-2 | Two diagonal stripes |
| Seaman | SN | E-3 | OR-3 | Three diagonal stripes |
| Petty Officer Third Class | PO3 | E-4 | OR-4 | Eagle, rating mark, one chevron (pointing down) |
| Petty Officer Second Class | PO2 | E-5 | OR-5 | Eagle, rating mark, two chevrons |
| Petty Officer First Class | PO1 | E-6 | OR-6 | Eagle, rating mark, three chevrons |
| Chief Petty Officer | CPO | E-7 | OR-7 | Eagle, an arc over the rating mark, three chevrons |
| Senior Chief Petty Officer | SCPO | E-8 | OR-8 | As CPO, one star above the eagle |
| Command Senior Chief | CMDCS | E-8 | OR-8 | (Command badge variant) |
| Master Chief Petty Officer | MCPO | E-9 | OR-9 | As CPO, two stars above the eagle |
| Command / Fleet / Force Master Chief | CMDCM, FLTCM, FORCM | E-9 | OR-9 | (Command badge variants) |
| Master Chief Petty Officer of the Navy | MCPON | E-9 | OR-9 | Own badge [image not viewed] (unique pay) |
| Warrant Officer 1 | WO-1 | W-1 | WO-1 | Gold bar, two blue squares |
| Chief Warrant Officer 2 | CWO-2 | W-2 | WO-2 | Gold bar, three blue squares |
| Chief Warrant Officer 3 | CWO-3 | W-3 | WO-3 | Silver bar, two blue squares [image not viewed] |
| Chief Warrant Officer 4 | CWO-4 | W-4 | WO-4 | Silver bar, three blue squares [image not viewed] |
| Chief Warrant Officer 5 | CWO-5 | W-5 | WO-5 | Silver bar, blue line |
| Ensign | ENS | O-1 | OF-1 | One stripe under a gold star |
| Lieutenant (junior grade) | LTJG | O-2 | OF-1 | One stripe and a thin one above, under the star |
| Lieutenant | LT | O-3 | OF-2 | Two stripes, star |
| Lieutenant Commander | LCDR | O-4 | OF-3 | Two stripes with a thin one between, star |
| Commander | CDR | O-5 | OF-4 | Three stripes, star |
| Captain | CAPT | O-6 | OF-5 | Four stripes, star |
| Rear Admiral (lower half) | RDML | O-7 | OF-6 | Gold board: silver fouled anchor, one silver star |
| Rear Admiral | RADM | O-8 | OF-7 | Anchor, two stars |
| Vice Admiral | VADM | O-9 | OF-8 | Anchor, three stars in a triangle |
| Admiral | ADM | O-10 | OF-9 | Anchor, four stars |
| Fleet Admiral | FADM | special grade | OF-10 | Five stars; wartime only, none serving |

Petty officers' chevrons are scarlet, or gold after twelve years' good
conduct; chiefs' badges in S9 are the gold form (S6, S9). The mark between
the eagle and the chevrons is the sailor's rating (trade); Wikipedia's
images use the Boatswain's Mate's crossed anchors (S6). The line officer's
star on the shoulder board is replaced by a corps device for staff officers
[unconfirmed: from memory].

### United States Air Force (S6; officer titles S1)

| Rank | Abbr | Grade | NATO | Badge |
|---|---|---|---|---|
| Airman Basic | AB | E-1 | OR-1 | None |
| Airman | Amn | E-2 | OR-2 | One stripe each side of a star in a circle |
| Airman First Class | A1C | E-3 | OR-3 | Two stripes each side |
| Senior Airman | SrA | E-4 | OR-4 | Three stripes each side |
| Staff Sergeant | SSgt | E-5 | OR-5 | Three each side, one curving below the star |
| Technical Sergeant | TSgt | E-6 | OR-6 | Three each side, two below |
| Master Sergeant | MSgt | E-7 | OR-7 | Five below, one above pointing up |
| Senior Master Sergeant | SMSgt | E-8 | OR-8 | Five below, two above |
| Chief Master Sergeant | CMSgt | E-9 | OR-9 | Five below, three above |
| Command Chief Master Sergeant | CCM | E-9 | OR-9 | (Variant) |
| Chief Master Sergeant of the Air Force | CMSAF | E-9 | OR-9 | (Unique pay) |
| First Sergeant | — | E-7 to E-9 | OR-7 to OR-9 | Adds a diamond; temporary and lateral |
| Warrant Officer 1 | WO1 | W-1 | WO-1 | Silver bar, one light blue square (2024 pattern) |
| Chief Warrant Officer 2 | CW2 | W-2 | WO-2 | Silver bar, two light blue squares |
| Chief Warrant Officer 3 | CW3 | W-3 | WO-3 | Three squares [image not viewed] |
| Chief Warrant Officer 4 | CW4 | W-4 | WO-4 | Four squares [image not viewed] |
| Chief Warrant Officer 5 | CW5 | W-5 | WO-5 | Silver bar, light blue line |
| Second Lieutenant | 2d Lt | O-1 | OF-1 | Gold bar |
| First Lieutenant | 1st Lt | O-2 | OF-1 | Silver bar |
| Captain | Capt | O-3 | OF-2 | Two silver bars |
| Major | Maj | O-4 | OF-3 | Gold oak leaf |
| Lieutenant Colonel | Lt Col | O-5 | OF-4 | Silver oak leaf |
| Colonel | Col | O-6 | OF-5 | Silver eagle |
| Brigadier General | Brig Gen | O-7 | OF-6 | One star |
| Major General | Maj Gen | O-8 | OF-7 | Two stars |
| Lieutenant General | Lt Gen | O-9 | OF-8 | Three stars |
| General | Gen | O-10 | OF-9 | Four stars |
| General of the Air Force | GAF | special grade | OF-10 | Five stars; wartime only, none serving |

Air Force stripes are white edged in blue, around a blue roundel carrying a
white star (S9). Officers wear metal insignia on blue shoulder boards (S9).
The Air Force had no warrant officers for decades and reinstated them in
2024 for cyber and IT specialists (S6's 2024 insignia files; the date of
the decision is [unconfirmed]).

### United States Space Force (brief; S5, S6, S7, S11)

Officers: the Air Force's titles, abbreviations and metal insignia (S1 lists
the Space Force with the Army, Air Force and Marine Corps). Enlisted, since
1 February 2021 (S11): Specialist 1 to 4 (Spc1–Spc4, E-1 to E-4), Sergeant
(Sgt, E-5), Technical Sergeant (TSgt), Master Sergeant (MSgt), Senior Master
Sergeant (SMSgt), Chief Master Sergeant (CMSgt, E-9), and the Chief Master
Sergeant of the Space Force (CMSSF). The enlisted badges are the Space
Force's own: a dark blue hexagon carrying a silver delta, with a globe and
orbit from Sergeant up, and chevrons below (S9). No warrant officers. A 2020
House bill would have given it naval ranks; the final FY2021 NDAA dropped
that (S7).

### United States Coast Guard (brief; S4, S5, S6)

In the Department of Homeland Security except when operating as a service
in the Navy (S4). The Navy's titles and abbreviations at every grade (S1,
S2, S6), with no W-1 or W-5 (CWO-2 to CWO-4 only); its senior enlisted
member is the Master Chief Petty Officer of the Coast Guard (MCPOCG). Enlisted
rating badges follow the Navy's pattern with the Coast Guard shield on the
sleeve (S9, PO3 viewed); chiefs wear anchors on cap and collar (S5).
Officers wear the Navy's grades of lace with the Coast Guard shield in
place of the star [image not viewed].

## The deck: 18 rows a suit (72 cards)

Suits, in this order: Army, Marine Corps, Navy, Air Force. Row 1 is the
Ace. Codes are pay grades.

| Card | Grade | Army | Marine Corps | Navy | Air Force |
|---|---|---|---|---|---|
| A | E-2 | PV2 | PFC | SA | Amn |
| 2 | E-3 | PFC | LCpl | SN | A1C |
| 3 | E-4 | SPC | Cpl | PO3 | SrA |
| 4 | E-5 | SGT | Sgt | PO2 | SSgt |
| 5 | E-6 | SSG | SSgt | PO1 | TSgt |
| 6 | E-7 | SFC | GySgt | CPO | MSgt |
| 7 | E-8 | MSG | MSgt | SCPO | SMSgt |
| 8 | E-9 | SGM | SgtMaj | MCPO | CMSgt |
| 9 | O-1 | 2LT | 2ndLt | ENS | 2d Lt |
| 10 | O-2 | 1LT | 1stLt | LTJG | 1st Lt |
| 11 | O-3 | CPT | Capt | LT | Capt |
| 12 | O-4 | MAJ | Maj | LCDR | Maj |
| 13 | O-5 | LTC | LtCol | CDR | Lt Col |
| 14 | O-6 | COL | Col | CAPT | Col |
| 15 | O-7 | BG | BGen | RDML | Brig Gen |
| 16 | O-8 | MG | MajGen | RADM | Maj Gen |
| 17 | O-9 | LTG | LtGen | VADM | Lt Gen |
| 18 | O-10 | GEN | Gen | ADM | Gen |

Why these rows:

- **Every pay grade from E-2 to O-10 once, in all four services.** Unlike
  Australia and the UK, no row needs a ruling to fill a gap: every service
  has every grade, and statute sets them equal (S1, S2, S5). 18 rows is
  Australia's count.
- **E-1 is left out**: recruits, with no badge in any of the four. The Ace
  is E-2, which in every service carries a badge (unlike the AU and UK Aces).
- **Warrant officers are left out** (ruling 3): a separate technical track
  between the enlisted and the officers, not a step on either ladder, and
  five more rows would make 23.
- **The traps worth the game's attention.** Same name, different grade:
  an Army Private First Class is E-3 but a Marine one is E-2; a Staff
  Sergeant is E-6 in the Army and Marines but E-5 in the Air Force; a Master
  Sergeant is E-8 in the Army and Marines but E-7 in the Air Force; and a
  Navy Captain (O-6) is three grades above every other Captain (O-3). The
  last is the trap Australia and the UK share.
- **Five-star grades are left out**: wartime only, none serving, and the
  Marine Corps has none.

## Insignia parts

Every badge is our own simplified drawing, as for Australia and the UK. The
existing parts cover none of the US enlisted badges and only the Navy's
officer lace, so the US needs new parts. Each is drawn in board space
(100 wide × 250 tall, button end at the top), plain fill attributes, no
`<style>`, no ids.

**New shared parts**

- **`Star5`**: a five-pointed star, point up, outer radius *r*, inner
  radius 0.38*r*, in a given fill (silver `#d9dde3` edged `#7d8590`, gold
  `#e4b736` edged `GOLD_DARK`, or white).
- **`Eagle`** (national emblem, **low detail**): a front-facing spread
  eagle in one colour. Body: an ellipse 0.18*w* wide, 0.4*w* tall. Head: a
  circle 0.12*w* above the body, offset 0.05*w* to the viewer's left, with a
  small triangular beak pointing left. Wings: two raised wings, each a
  four-point polygon from the shoulder out and up to a tip at 0.5*w* to the
  side and 0.35*w* above the shoulder, the lower edge cut into three shallow
  feather steps. Tail: a short fan (triangle) under the body. Legs, shield,
  arrows and olive branch are left out. Used, in different sizes and
  colours, for the Colonel's eagle, the Specialist and the Navy rating
  badge. It must not resemble the Great Seal: no shield, no scroll, no
  arrows, no stars over the head.
- **`Rifles`** (USMC): two rifles crossed at ±25° from horizontal, each a
  thin bar 44 long and 2.5 thick with a wider stock (8 long, 5 thick) at the
  lower end, the stocks at the bottom outer ends, in black on the gold-on-
  scarlet patch.

**New insignia kinds (proposed additions to `InsigniaSpec`)**

1. **`{ kind: 'us-officer'; device: 'bar' | 'leaf' | 'eagle' | 'star'; metal: 'gold' | 'silver'; count: number }`**
   for the Army, Marine Corps and Air Force officers (S5's rule: O-1 gold
   bar, O-2 silver bar, O-3 two silver bars, O-4 gold oak leaf, O-5 silver
   oak leaf, O-6 silver eagle, O-7 to O-10 one to four silver stars).
   Drawn on the suit's board near the outer end, as on the real loop (S9):
   - *bar*: a rectangle 46 × 15 lying across the board, centre y 196, metal
     fill with a 2-unit darker edge and a lighter 4-unit band along the
     top edge. Two bars: centres y 182 and 208, joined by two 4-wide
     struts at x 34 and 66.
   - *leaf*: an oak leaf 48 tall, stem down at y 214: a symmetric outline
     of seven rounded lobes (top lobe, then three pairs, each pair wider
     and lower), a 3 × 10 stem, and a darker centre vein.
   - *eagle*: `Eagle` at w 60, centre y 186, in silver.
   - *star*: `Star5` r 15, stacked lengthwise from the bottom (y 200,
     166, 132, 98).
2. **`{ kind: 'us-chevrons'; up: number; rockers: number; device?: 'rifles' | 'star' | 'diamond' | 'star-wreath' | 'bomb' }`**
   for Army and Marine enlisted. A patch in the service's backing colour
   (Army dark blue `#1b2d4f`; Marines scarlet `#c8102e`), shaped to the
   stripes it carries, holding gold `#f1c24b` chevrons **pointing up**
   (the existing `Chevron` with the depth negated), spacing 14, depth 20,
   thickness 9, width 76. Rockers are arcs of the same thickness whose ends
   meet the lowest chevron's ends, bowing 16 downward, spaced 14. The
   device sits centred in the gap between the lowest chevron and the top
   rocker (or under the chevrons when there are no rockers): *rifles*
   (`Rifles`), *star* (`Star5` r 10 in the backing colour on gold, or gold
   on the backing colour as S9 shows), *diamond* (a lozenge 12 × 18),
   *star-wreath* (the star inside a two-branch wreath r 13), *bomb* (a
   circle r 6 under a five-tongue flame). Only *rifles* and *star* are in
   the deck.
3. **`{ kind: 'us-specialist' }`** (Army E-4): a dark blue `#1b2d4f` patch
   58 wide: a semicircular top (radius 29, centre y 160) running into a
   V-shaped bottom whose point is at y 214. A gold `Eagle` at w 40,
   centre y 166.
4. **`{ kind: 'usn-stripes'; count: 2 | 3 }`** (Navy E-2, E-3): white
   parallelograms 70 long and 8 thick, rising 18 from lower left to upper
   right, spaced 14, centred at y 170, on the black board.
5. **`{ kind: 'usn-rate'; chevrons: 1 | 2 | 3; arc?: boolean; stars?: 0 | 1 | 2 }`**
   (Navy E-4 to E-9), bottom up on the black board: scarlet `#c8102e`
   chevrons **pointing down** (the existing `Chevron`, as drawn), width 70,
   depth 16, thickness 8, spacing 13, the lowest at y 214; above them the
   rating mark, crossed anchors (`Anchor` h 34 twice, rotated ±28°, silver);
   above that a white `Eagle` w 52, wings raised, head to the viewer's left.
   *arc*: a scarlet arc of thickness 7 rising from the top chevron's ends
   over the rating mark, its crown 40 above the chevron. *stars*: one or two
   white `Star5` r 7 above the eagle's wings (one centred; two at x 30 and
   70). Recommended in scarlet for every rate (ruling 6), not the gold of
   long good conduct.
6. **`{ kind: 'usaf-stripes'; lower: 1 | 2 | 3 | 4 | 5; upper: 0 | 1 | 2 | 3 }`**
   (Air Force E-2 to E-9), on the blue board: a blue `#1b3a6b` roundel
   r 15 at (50, 190) with a white `Star5` r 12 and a blue dot r 3.5 at its
   centre. Stripes are white, 8 thick, edged 1.5 in the roundel blue.
   The first three lower stripes are "wings": a pair of bars each rising
   from the roundel's side to the board edge at 28° above horizontal,
   spaced 12, so stripe 1 is the lowest pair. Stripes 4 and 5 are curves
   under the roundel, a shallow U from edge to edge passing 4 below the
   roundel and then 12 lower. The upper stripes are chevrons **pointing
   up**, width 80, depth 20, the lowest 30 above the roundel, spaced 12.
7. **`{ kind: 'us-warrant'; metal: 'gold' | 'silver'; marks: 1 | 2 | 3 | 4 | 'line'; enamel: string }`**
   (non-deck ranks only): a bar 16 wide and 48 long lying along the board,
   with square enamel marks (12 × 12, evenly spaced) or a 5-wide line along
   it. Not needed for the first deck.

**Extensions to existing kinds**

8. **`navy-lace` gains `device?: 'curl' | 'star'`** (default `'curl'`).
   With `'star'`, no curl is drawn; a gold `Star5` r 12 sits 20 above the
   top stripe: the US line officer's shoulder board (S9). The US Navy's
   thin stripe is the existing `'t'`. US boards are black with a gold
   button; the `navy` board style already draws that.
9. **`navy-board` gains `crown?: boolean` (default true) and
   `starShape?: 'eight' | 'five'` (default `'eight'`).** US flag boards are
   gold with a silver fouled anchor near the button and silver five-pointed
   stars below; no crown (S9). Star layouts as today's: one; two stacked;
   three in a triangle (one above two, as on the VADM board in S9); four
   as a diamond.

**Telling equal officers apart.** An Army, Marine and Air Force Captain
wear the same two silver bars, and the same holds at every officer grade
from O-1 to O-10. In this game the board tells them apart: a dark
olive-brown Army loop (`#4a4232`), a green Marine loop (`#3a4a2e`), an Air
Force blue board (`#2a3a6e`), plus the suit's colour band and the
service-styled abbreviation (CPT, Capt, Capt). The Army and Marine boards
are the nearest pair; the suit band (Army gold, Marines scarlet) carries the
difference. Nothing more should be needed, but the rank sheet screenshot is
the check. The Marine Corps' real service loop is close to the Army's;
choosing a greener shade is a game choice, said here so it is not mistaken
for a fact.

**Emblem flags.** The eagle (Colonel, Specialist, Navy rate badges) is a
national emblem and is drawn in low detail with nothing taken from the
Great Seal. The Marine Corps emblem (eagle, globe and anchor) appears only
on the Sergeant Major of the Marine Corps' badge and the Marine officers'
buttons; neither is drawn. No service seal or logo is drawn.

## Emblems (triage, not legal advice)

- US federal works are generally public domain, but rank insignia are
  regulated separately. 18 U.S.C. § 701 makes it an offence to manufacture,
  sell or possess an insignia of a design prescribed by a department, or a
  "colorable imitation", or to make a print or impression in its likeness,
  "except as authorized under regulations" (S10). For the Army, those
  regulations are 32 CFR part 507, under which The Institute of Heraldry
  controls the manufacture of heraldic items and service emblems are
  licensed through the Army Trademark Licensing Program (S10). The other
  services have their own trademark offices [unconfirmed].
- 18 U.S.C. § 713 restricts the Great Seal's likeness where it suggests
  government sponsorship (S10): another reason the eagle stays generic.
- So, as for Australia and the UK: original simplified drawings, no traced
  artwork, no service seals or logos, nothing implying endorsement, and the
  existing "not produced or endorsed by" line naming the Department of
  Defense. Rank charts and educational drawings are published widely, but
  that is not a legal conclusion: **ask the services' trademark and
  licensing offices (and TIOH) before the US deck is ever sold.**

## Questions for Harry (Question 1 open: see Rulings)

1. **Which services are suits?** All six are armed forces (S3).
   (a) **Four: Army, Marine Corps, Navy, Air Force**, the four that have
   been the Department of Defense's services for generations. A four-suit
   deck is what the engine does today and what a playing-card deck is.
   (b) Five, adding the Space Force. Its officers have the Air Force's
   titles, abbreviations and metal insignia, so its officer cards would
   duplicate the Air Force's in everything but board colour; only its nine
   enlisted ranks are new. A five-suit deck is new to the engine: a fifth
   foundation pile, a different column count and fresh deal-size and
   win-rate measurement, and a narrower table on phones.
   (c) Six, adding the Coast Guard: the Navy's titles at every grade and
   no W-1 or W-5; in DHS except in war (S4). Six suits would need all of
   (b) again plus a sixth pile, and 108 cards at 18 rows.
   **Recommended: (a), four.** The Space Force and Coast Guard keep their
   research here, ready for single-service decks or an Allies mode.
2. **Suit ids.** `usa` is the Army's own suffix, but it reads as the
   country and sits one letter from the nation id `us`, so a card id like
   `usa-5` invites a misreading. **Recommended: `usarmy`, `usmc`, `usn`,
   `usaf`** (and `ussf`, `uscg` reserved). None clashes with the ids in use
   or proposed (navy, army, raaf, rn, rm, ba, raf, rcn, cda, rcaf, ach, ech,
   fach).
3. **Warrant officers.** Every one of the four has W-1 to W-5 (S6), so a
   warrant suit-row set is possible, but it is a separate track and would
   take the deck to 23 rows, with a badge per service that differs only in
   enamel colour. **Recommended: out of the first deck**, listed in the
   rank guide as non-deck ranks.
4. **Grades with two or more ranks.** Take the base rank, not the
   appointment or the specialist track:
   - Army E-4: **Specialist** (the badge most E-4 soldiers wear
     [unconfirmed]; Corporal is the E-4 NCO). Corporal is listed as a
     non-deck rank. Alternative: Corporal, which would need no eagle.
   - Army E-8: **Master Sergeant**; First Sergeant is a lateral post (S6).
   - Army E-9: **Sergeant Major**; Command Sergeant Major and the SMA are
     appointments.
   - Marine E-8: **Master Sergeant**; Marine E-9: **Sergeant Major**,
     matching the Army's title (Master Gunnery Sergeant is the technical
     E-9).
   - Navy E-8/E-9: **Senior Chief** and **Master Chief**, not the command
     variants. Air Force: the base ranks, not First Sergeant or Command
     Chief.
   Precedent: the UK took Staff Sergeant with Colour Sergeant as an
   alternative name; Australia keeps appointments (E-10) only where each
   service has one.
5. **Ace and King.** **Recommended: the E-2 rank is the Ace** (PV2, PFC,
   SA, Amn), since E-1 has no badge anywhere; **four-star O-10 is the King**
   (GEN, Gen, ADM, Gen), as in Australia and the UK.
6. **The Navy's rating mark and chevron colour.** A real badge shows the
   sailor's trade. **Recommended: the Boatswain's Mate's crossed anchors on
   every Navy rate, in scarlet** (the plain form, so no badge claims twelve
   years' good conduct), with the guide saying the mark varies by trade.
7. **Codes and order.** **Recommended: pay grades as the codes** (they are
   the legal equivalence, S1, S5), with `codeOrder` E-1 … E-9, W-1 … W-5,
   O-1 … O-10. Rank ids are service-prefixed as in the UK.
8. **Authority line and words.** The Department of Defense also uses the
   secondary name "Department of War" (S5 links "the War Department's
   display"; the executive order itself was not read [unconfirmed]).
   **Recommended: name "the Department of Defense", the statutory name**, in
   `about.authority`, and US spelling for the module's own text (`lang`
   `en-US`): "solitaire", not "patience".
9. **Deal sizes.** 72 cards in four suits is the largest deck yet (the UK's
   is 64). **Recommended: start with the four-suit deal sizes (6, 7 and 8
   columns) and measure the bot's win rate** as for the UK
   (`docs/design.md`) before the deck ships.

## Rulings (proposed, pending Harry)

The recommendations above, as the deck drafts assume them. None is a
ruling until Harry confirms it; Question 1 (which services) must be
asked before the build:

1. **Four suits**: Army, Marine Corps, Navy, Air Force, in that order. The
   Space Force and Coast Guard are researched but not in the deck.
2. **Suit ids** `usarmy`, `usmc`, `usn`, `usaf`; `ussf` and `uscg`
   reserved.
3. **No warrant officers** in the first deck; they are non-deck ranks.
4. **Base ranks** at doubled grades: Specialist (E-4), Master Sergeant
   (E-8) and Sergeant Major (E-9) for the Army; Master Sergeant and
   Sergeant Major for the Marines; Senior Chief and Master Chief for the
   Navy; the base Air Force ranks.
5. **Ace E-2, King O-10.**
6. **Navy rate badges** carry crossed anchors in scarlet.
7. **Pay grades are the codes.**
8. **Authority**: "the Department of Defense"; US spelling in the
   module's own text.
9. **Deal sizes**: 6, 7 and 8 columns, measured before shipping.

## Insignia drawn

Viewed on Commons (S9), 6 December 2026: Army OR-02 to OR-09a/b/c and
officer loops O1, O3, O5, O6, O7, O10 (Army greens); USMC E2 to E9 (with
1SG, MGyS, SGMMC) and officer straps O1, O4, O7; Navy E2 and E3 seaman
stripes, BM3, BM2, PO1 (no good conduct), CPO, SCPO, MCPO (good conduct),
shoulder boards O1 to O4, O6 to O10 (O9 included); Air Force E2 to E9 and
boards O1, O6, O10; the generic US-O1 to O7, O10 and O11 devices; Space
Force Spc2, Sgt and CMSgt; Coast Guard PO3; warrant bars for Army WO1, CW2,
CW5, USMC WO1, CWO2, CWO5, Navy WO1, CWO2, CWO5 and Air Force WO1, CW2
(2024) and CW5. The descriptions and drawing instructions above come from
those images; nothing was traced.
