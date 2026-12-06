# United Kingdom: rank research

Licence: CC BY-SA 4.0 (Amhazing Pty Ltd), like all research in this repo.

Status: **reviewed by Harry, 6 December 2026.** He agreed every
recommendation in the open questions below (rulings recorded at the end), and
the deck in `module.json` and `ranks.json` is drawn from the table under
"The deck".
Everything was read on 5 December 2026. Items marked **[unconfirmed]** have
no source read yet and must be checked before the deck ships.

## Sources

| # | Source | Date | Used for | How it was read |
|---|---|---|---|---|
| S1 | [MOD, "Tri-service glossary of terms and abbreviations"](https://www.gov.uk/government/publications/armed-forces-monthly-service-personnel-statistics-supplementary-documents/tri-service-glossary-of-terms-and-abbreviations), NATO rank codes table and notes | updated 16 Sep 2026 | NATO codes for every rank; the 1999 mergers (Ordinary Seaman into AB, Marine classes); RM officers aligned with the Army from 1 Jul 1999; RM Lance Corporal coded OR-3 from 2008; RAF Regiment Lance Corporal from 2010 | In full |
| S2 | [Armed Forces Act 2006, Explanatory Notes, Annex B "Table of comparative ranks"](https://www.legislation.gov.uk/ukpga/2006/52/notes/annex/2) | 2006 | The statutory row-by-row equivalence, including Midshipman beside 2Lt and Pilot Officer | In full |
| S3 | [MOD, "Key to rank codes April 2020"](https://www.gov.uk/government/publications/tri-service-pension-codes-april-2020/key-to-rank-codes-april-2020) | Apr 2020 | Cross-check: "Lt (RN), Capt (RM)" | In full |
| S4 | [Defence Clothing Catalogue AT3-6, "Badges and Insignia of the Royal Navy"](https://assets.publishing.service.gov.uk/media/5feca4c8e90e0712003eee24/s_3-6.pdf) (includes the Royal Marines) | Jul 2020 | RN and RM badges: rate badges, rings and their widths, Royal Arms, crown in wreath | Full text |
| S5 | [Defence Clothing Catalogue AT3-3, "Army Rank Insignia"](https://assets.publishing.service.gov.uk/media/5feca474d3bf7f089f9998ed/s_3-3.pdf) | Jul 2020 | Army rank slides, WO badges, Field Marshal | Full text |
| S6 | [Defence Clothing Catalogue AT3-5, "Badges and Insignia of the RAF"](https://assets.publishing.service.gov.uk/media/5feca4acd3bf7f0898e0779f/s_3-5.pdf) | Jul 2020 (before the 2022 renames) | RAF badges, officer cadet gorget patches | Full text |
| S7 | Wikipedia (wikitext): the British Army, RAF and RN rank and insignia articles, "Rates and insignia of the ratings of the Royal Navy", "Warrant officer (United Kingdom)", "Tudor Crown", "Air specialist", and the rank templates for all four services | revisions current 5 Dec 2026 | Abbreviations (the templates cite the services' own sites), the 2022 RAF names, insignia layouts, the Tudor Crown's adoption | In full |
| S8 | Forces News, "Military cap badges: everything you need to know" | 31 Mar 2023 | Tudor Crown on forces badges from 30 Mar 2023; gradual replacement over several years | In full |
| S9 | [GOV.UK, "Guidance on the licensing of MOD names, logos and insignia on merchandise"](https://www.gov.uk/government/publications/guidance-on-the-licensing-of-mod-names-logos-and-insignia-on-merchandise) | updated 5 Jun 2026 | Emblem use (below) | In full |
| S10 | [royal.uk, "Use of Royal Arms, Names and Images"](https://www.royal.uk/use-royal-arms-names-and-images) | n.d. | Emblem use: the Lord Chamberlain's Office guidance | Landing page only; the "Blue Booklet" itself not read |

The services' own sites (royalnavy.mod.uk, army.mod.uk, raf.mod.uk) refused
requests from the build environment, as the ADF's did. Reading their rank
pages from a normal browser is the obvious next check, above all for the
abbreviations, which rest on S7 only. JSP 101 (Defence Writing Guide) was
looked for; no copy with a rank-abbreviation table was found.

## The four services

Codes are NATO's (STANAG 2116) as the MOD prints them in S1. Unlike the ADF,
the UK has no national code system of its own, so the NATO code is the code.
Nobody in the UK has an OR-5: Sergeant and Petty Officer are OR-6.

### Royal Navy (S4 for badges)

| Rank | Abbr | Code | Badge (rank slide) |
|---|---|---|---|
| Able Rating | AB | OR-2 | None ("ROYAL NAVY" lettering only) |
| Leading Rating | LH | OR-4 | A fouled anchor |
| Petty Officer | PO | OR-6 | Crossed fouled anchors under a crown |
| Chief Petty Officer | CPO | OR-7 | A fouled anchor in a laurel wreath, under a crown |
| Warrant Officer Class 2 | WO2 | OR-8 | A crown in a laurel wreath (created 2004, phased out 2014, reinstated 2021: S7) |
| Warrant Officer Class 1 | WO1 | OR-9 | The Royal Arms |
| Midshipman | Mid | OF(D) in S1; beside 2Lt in S2 | A white patch with a gilt button |
| Sub-Lieutenant | SLt | OF-1 | One gold ring with the executive curl |
| Lieutenant | Lt | OF-2 | Two rings, curl |
| Lieutenant Commander | Lt Cdr | OF-3 | Two rings with a thin ring between, curl |
| Commander | Cdr | OF-4 | Three rings, curl |
| Captain | Capt | OF-5 | Four rings, curl |
| Commodore | Cdre | OF-6 | One broad band carrying the curl |
| Rear Admiral | RAdm | OF-7 | Broad band and one ring, curl |
| Vice Admiral | VAdm | OF-8 | Broad band and two rings, curl |
| Admiral | Adm | OF-9 | Broad band and three rings, curl |
| Admiral of the Fleet | AdmF | OF-10 | Broad band and four rings [unconfirmed]; honorary |

### Royal Marines (S1, S4; Army-pattern insignia)

| Rank | Abbr | Code | Badge |
|---|---|---|---|
| Marine | Mne | OR-2 | None |
| Lance Corporal | LCpl | OR-3 | One chevron |
| Corporal | Cpl | OR-4 | Two chevrons |
| Sergeant | Sgt | OR-6 | Three chevrons |
| Colour Sergeant | CSgt | OR-7 | Three chevrons under a crown |
| Warrant Officer Class 2 | WO2 | OR-8 | A crown in a wreath (all RM WO2s) |
| Warrant Officer Class 1 | WO1 | OR-9 | The Royal Arms |
| Officer Cadet | OCdt | not coded | [unconfirmed] |
| Second Lieutenant | 2Lt | OF-1 | One pip (the Bath star) |
| Lieutenant | Lt | OF-1 | Two pips |
| Captain | Capt | OF-2 | Three pips |
| Major | Maj | OF-3 | A crown |
| Lieutenant Colonel | Lt Col | OF-4 | Crown over one pip |
| Colonel | Col | OF-5 | Crown over two pips |
| Brigadier | Brig | OF-6 | Crown over three pips |
| Major General | Maj Gen | OF-7 | Pip over crossed sword and baton |
| Lieutenant General | Lt Gen | OF-8 | Crown over crossed sword and baton |
| General | Gen | OF-9 | Crown and pip over crossed sword and baton |

The RM has no Staff Sergeant (Colour Sergeant instead), no Lance Sergeant and
no OF-10.

### British Army (S5)

| Rank | Abbr | Code | Badge |
|---|---|---|---|
| Private (Gunner, Sapper, Trooper …) | Pte | OR-2 (OR-1 for juniors) | None |
| Lance Corporal | LCpl | OR-3 | One chevron |
| Corporal | Cpl | OR-4 | Two chevrons |
| Sergeant | Sgt | OR-6 | Three chevrons |
| Staff Sergeant (Colour Sergeant in infantry) | SSgt | OR-7 | Three chevrons under a crown |
| Warrant Officer Class 2 | WO2 | OR-8 | A crown (in a wreath for some appointments) |
| Warrant Officer Class 1 | WO1 | OR-9 | The Royal Arms |
| Officer Cadet | OCdt | OF(D) ("Officer Designate") | A slide with a straight band of tape |
| Second Lieutenant | 2Lt | OF-1 | One pip |
| Lieutenant | Lt | OF-1 | Two pips |
| Captain | Capt | OF-2 | Three pips |
| Major | Maj | OF-3 | A crown |
| Lieutenant Colonel | Lt Col | OF-4 | Crown and one pip |
| Colonel | Col | OF-5 | Crown and two pips |
| Brigadier | Brig | OF-6 | Crown and three pips |
| Major General | Maj Gen | OF-7 | Pip and crossed sword and baton |
| Lieutenant General | Lt Gen | OF-8 | Crown and crossed sword and baton |
| General | Gen | OF-9 | Crown, pip, crossed sword and baton |
| Field Marshal | FM | OF-10 | Crown over crossed batons in a wreath; honorary |

### Royal Air Force (2022 names: S7; codes: S1)

| Rank | Abbr | Code | Badge |
|---|---|---|---|
| Air Recruit (was Aircraftman) | AR | OR-1 | None |
| Air Specialist (Class 2) (was Leading Aircraftman) | AS2 | OR-2 | A two-bladed propeller |
| Air Specialist (Class 1) (was Senior Aircraftman) | AS1 | OR-2 | A three-bladed propeller |
| Air Specialist (Class 1) Technician | AS1(T) | OR-2 | A three-bladed propeller in a circle |
| Lance Corporal (RAF Regiment only) | LCpl | OR-3 | One chevron |
| Corporal | Cpl | OR-4 | Two chevrons |
| Sergeant | Sgt | OR-6 | Three chevrons |
| Chief Technician | Chf Tech | OR-7 | Three chevrons under a four-bladed propeller |
| Flight Sergeant | FS | OR-7 | Three chevrons under a crown |
| Warrant Officer | WO | OR-9 | The Royal Arms |
| Officer Cadet | Off Cdt | OF(D) | White gorget patches (S6); slide [unconfirmed] |
| Pilot Officer | Plt Off | OF-1 | One thin stripe |
| Flying Officer | Fg Off | OF-1 | One stripe |
| Flight Lieutenant | Flt Lt | OF-2 | Two stripes |
| Squadron Leader | Sqn Ldr | OF-3 | Two stripes with a thin one between |
| Wing Commander | Wg Cdr | OF-4 | Three stripes |
| Group Captain | Gp Capt | OF-5 | Four stripes |
| Air Commodore | Air Cdre | OF-6 | One broad band |
| Air Vice-Marshal | AVM | OF-7 | Broad band and one stripe |
| Air Marshal | Air Mshl | OF-8 | Broad band and two stripes |
| Air Chief Marshal | Air Chf Mshl | OF-9 | Broad band and three stripes |
| Marshal of the Royal Air Force | MRAF | OF-10 | Broad band and four stripes [unconfirmed]; honorary |

The RAF has no OR-8. Junior Technician is being run out (no promotions since
2005) and is left out.

## The deck: 16 rows a suit (64 cards)

Suits, in this order: Royal Navy, Royal Marines, British Army, Royal Air
Force. Row 1 is the Ace.

| Card | Code | RN | RM | Army | RAF |
|---|---|---|---|---|---|
| A | OR-2 | AB | Mne | Pte | AS2 |
| 2 | OR-4 | LH | Cpl | Cpl | Cpl |
| 3 | OR-6 | PO | Sgt | Sgt | Sgt |
| 4 | OR-7 | CPO | CSgt | SSgt | Chf Tech |
| 5 | OR-8 | WO2 | WO2 | WO2 | FS (OR-7, ruling 1) |
| 6 | OR-9 | WO1 | WO1 | WO1 | WO |
| 7 | OF-1 (junior) | Mid | 2Lt | 2Lt | Plt Off |
| 8 | OF-1 | SLt | Lt | Lt | Fg Off |
| 9 | OF-2 | Lt | Capt | Capt | Flt Lt |
| 10 | OF-3 | Lt Cdr | Maj | Maj | Sqn Ldr |
| 11 | OF-4 | Cdr | Lt Col | Lt Col | Wg Cdr |
| 12 | OF-5 | Capt | Col | Col | Gp Capt |
| 13 | OF-6 | Cdre | Brig | Brig | Air Cdre |
| 14 | OF-7 | RAdm | Maj Gen | Maj Gen | AVM |
| 15 | OF-8 | VAdm | Lt Gen | Lt Gen | Air Mshl |
| 16 | OF-9 | Adm | Gen | Gen | Air Chf Mshl |

Why these rows:

- **OR-3 is left out** because the Royal Navy has no OR-3, so Lance Corporal
  has no naval partner. S2 notes a Leading Rating ranks below an Army
  Corporal, but both are OR-4, so they share card 2.
- **OF-1 is two rows**, as the Armed Forces Act lays it out (S2):
  Midshipman, Second Lieutenant and Pilot Officer, then Sub-Lieutenant,
  Lieutenant and Flying Officer. It mirrors Australia's O-1 and O-2 rows.
- **Two traps worth the game's attention**: a Navy Lieutenant equals an
  Army or Marines Captain (card 9), and a Navy Captain equals a Colonel and
  a Group Captain (card 12). Australia has the same pair.
- **Four suits** were Harry's ruling (20261205). They make the deal much
  easier (the bot wins 58% at six columns against Australia's 22%;
  `docs/design.md`, "Four suits"), so the UK wants its own deal sizes
  (plan, decision 9).
- **OF-10 is left out**: the Royal Marines have no five-star rank, and the
  other three are honorary.

## Crown

Draw the **Tudor Crown**. King Charles III adopted it in 2022, and forces
badges carrying it were announced on 30 March 2023, with old stock kept in
use for several years (S8, S7). No official schedule for rank slides was
found. It is the crown Australia already draws, so the part exists.

## Emblems (triage, not legal advice)

- MOD treats its arms, crests, badges and insignia as protected (copyright,
  trade marks and the law of heraldry), and licenses them through its
  intellectual property team (DIPR) on commercial terms (S9). S9 covers
  merchandise and says nothing about rank insignia in software or
  education.
- Royal crowns: the Trade Marks Act 1994 bars them from trade marks without
  permission and bars use suggesting royal custom (ss. 4, 99, via S7). The
  Lord Chamberlain's Office guidance (S10) was not read in full.
- So, as for Australia: original simplified drawings, no traced artwork, no
  service logos or cap badges, no crown in Insignia's own branding, and the
  existing "not produced or endorsed by" line naming the MOD. Ask DIPR
  before the UK deck is ever sold.

## Questions put to Harry (all answered: see Rulings)

1. **Card 5 for the RAF.** The RAF has no OR-8. Choices:
   (a) put Flight Sergeant on card 5 and Chief Technician on card 4 (both
   are OR-7, so one card breaks "same code, same rank");
   (b) drop card 5 and lose WO2, making a 15-row deck;
   (c) leave the RAF's card 5 as a gap, which the engine does not support.
   Recommended: (a), with the guide saying plainly that the RAF has no OR-8
   and Flight Sergeant is the nearest rank.
2. **The Midshipman's code.** S1 codes Midshipman OF(D), with officer
   cadets; S2 sets it beside 2Lt and Pilot Officer. Recommended: keep the
   row (S2 is the statute) and show the code as OF-1 with a note.
3. **Should officer cadets get a row?** Australia has one (O-0). The UK's
   cadet badges are not well sourced, and the RN's cadet rank is unclear.
   Recommended: no, not in the first deck.
4. **A senior-appointment row, like Australia's E-10?** That would be the
   Warrant Officer to the Royal Navy, the Corps RSM, the Army Sergeant
   Major and the Warrant Officer of the RAF. No source for the RN badge was
   found. Recommended: not in the first deck.
5. **Air Specialist (Class 2) as the RAF's Ace.** AS2, AS1 and AS1(T) are
   all OR-2. AS2 is the first trained rank, so it pairs with AB, Marine and
   Private. Agree?
6. **Abbreviations to confirm from the services' sites:** SLt or Sub Lt;
   LH (Leading Hand) or LR; Chf Tech; Air Chf Mshl.
7. **Deal sizes:** 6, 7 and 8 columns for the UK (plan, decision 9).

## Rulings (Harry, 6 December 2026)

Harry agreed every recommendation above ("Agree and you check proceed"):

1. **Card 5 for the RAF**: Flight Sergeant on card 5, Chief Technician on
   card 4. Both are OR-7; the rank guide and Flight Sergeant's note say the
   RAF has no OR-8 and Flight Sergeant is the nearest rank.
2. **Midshipman**: the row stays, shown as OF-1 with a note that the MOD
   codes it OF(D) and the Armed Forces Act sets it beside Second Lieutenant
   and Pilot Officer.
3. **No officer cadet row** in the first deck.
4. **No senior-appointment row** in the first deck.
5. **Air Specialist (Class 2)** is the RAF's Ace.
6. **Abbreviations**: checked, as Harry asked. The services' own sites
   (royalnavy.mod.uk, army.mod.uk, raf.mod.uk) answered the build
   environment with 403 again, so these rest on S7, whose rank templates
   cite those sites: **SLt** (not Sub Lt), **LH** for Leading Rating (from
   the rate's old name, Leading Hand), **Chf Tech** and **Air Chf Mshl**.
   Also confirmed from S7: Mid, RAdm, VAdm, Lt Cdr, Cdre, WO2, AS2, FS,
   Plt Off, Fg Off, Air Mshl, AVM, Mne, CSgt. Still worth a look from a
   normal browser on the services' sites before the deck is sold.
7. **Deal sizes**: 6, 7 and 8 columns, as for any four-suit deck.

## Insignia drawn

Every badge is our own simplified drawing (`src/insignia`), as for
Australia. Two parts are new for the UK: the **Royal Arms** (warrant
officers: the crown, a quartered shield, and the lion and unicorn as plain
silhouettes, with no motto, garter or charges) and the **RAF propeller**
(two or three blades, ringed for the technician; four blades over Chief
Technician's chevrons). The naval WO2's crown sits in a laurel wreath. The
Royal Marines and the Army share the Army's board shapes; the Marines' board
is drawn in dark blue to tell the suits apart.

## Saluting (the Who salutes? game)

Who salutes? deals two cards and asks who salutes first. Its rules are config
(`salute` in `module.json`), read by `src/salute/salute.ts`, and follow
Australia's (see `modules/au/research.md` → Saluting), which inherited them.

| Source | Used for | How it was read |
|---|---|---|
| [Wikipedia, "Warrant officer (United Kingdom)"](https://en.wikipedia.org/wiki/Warrant_officer_(United_Kingdom)) | Warrant officers are not saluted: they hold no King's commission | Search-result extract, 6 Dec 2026 |
| [Wikipedia, "Officer cadet (British Armed Forces)"](https://en.wikipedia.org/wiki/Officer_cadet_(British_Armed_Forces)) | Officer cadets in all three services are not saluted, holding no commission (the RAF line cites an archived 2010 RAF FAQ) | Fetched, 6 Dec 2026 |

What the game takes from them:

1. **Only commissioned officers are saluted**; a wrong salute to a rating, a
   marine, a soldier, an airman or a warrant officer gets **"Don't salute me!
   I work for a living!"** (Harry, 20261206).
2. **The junior salutes first**, by the deck's rows; equals do not.
3. **The Midshipman is left out of any pair its answer turns on.** S1 codes
   it OF(D), as an officer cadet, and no source found says whether a
   midshipman holds a commission or is saluted. A Midshipman meeting a
   Lieutenant Commander or above (who is saluted either way) is dealt.
4. **Two junior officers are never dealt** (OF-1 and OF-2 on different rows),
   as for Australia: no UK source was found on junior officers saluting each
   other.

Still to confirm from BR 2 (Queen's/King's Regulations for the Royal Navy)
or the Army's drill manual: the Midshipman, and junior officers.
