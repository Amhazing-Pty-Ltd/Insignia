# Chile: rank research

Licence: CC BY-SA 4.0 (Amhazing Pty Ltd), like all research in this repo.
Parts are adapted from English and Spanish Wikipedia (their contributors,
CC BY-SA 4.0); each page linked below carries its history and authors.
Insignia images are on Wikimedia Commons and armada.cl under their own terms.
They were looked at, never copied, and are named here only so a reviewer can
check our drawings against them.

Status: **researched 6 December 2026; Harry accepted every recommendation
the same day** (see Rulings). The deck is `module.json` and `ranks.json`;
`ranks.draft.json` is the machine extract this work started from
(`tools/research/rank-templates.mjs`), kept as it was. Items marked
**[unconfirmed]** have no source read yet; they ship as the best available
and stay on the list in "Still to check".

## Sources

| # | Source | Date | Used for | How it was read |
|---|---|---|---|---|
| S1 | DFL (G) N.º 1 de 1997, *Estatuto del Personal de las Fuerzas Armadas* (Ministerio de Defensa), copy hosted by ANEPE: <https://www.anepe.cl/gobierno_transparente/pdf/76465.pdf> | published 27 Oct 1997; this copy as amended to Ley 20.327 (2009) | **The statute.** Every grade of each service (arts. 5–10); the row-by-row equivalence across the three services (arts. 170 and 171, the pay-grade tables: "Coronel, Capitán de Navío y Coronel de Aviación: Grado 5" and so on); Brigadier and Comodoro as a title, not a grade (art. 60) | Full text (pdftotext), 6 Dec 2026 |
| S2 | DFL N.º 1 de 2009 (Ministerio de Defensa), amending S1, BCN Ley Chile idNorma 1002036 (read through the `nuevo.leychile.cl` JSON service) | 26 Mar 2009 | Navy "Marinero" renamed "Marinero 1° o Soldado 1°"; art. 171 now "cabo, marinero 1° y soldado 1°"; the new *tropa profesional* (art. 11 bis, art. 171 bis: Ejército Soldado, Armada Marino y Soldado, FACh Soldado, one grade, never promoted) | Full text, 6 Dec 2026 |
| S3 | Armada de Chile, ["Los grados jerárquicos de la Armada"](https://www.armada.cl/armada/nuestra-armada/los-grados-jerarquicos-de-la-armada/2017-08-29/095559.html) | page dated 1 Feb 2023 (images 29 Aug 2017) | Every Navy grade in order with what it is; Comodoro as a title; Almirante as the Commander-in-Chief only; **the official badge picture for every Navy grade** (18 images, each placed directly before its grade's heading) | Full text and all 18 images, 6 Dec 2026 |
| S4 | English Wikipedia rank templates "Ranks and Insignia of Non NATO Armies/Navies/Air Forces", OF and OR, Chile (six tables) | revisions current 6 Dec 2026 | NATO codes by column (Chile is not in NATO, so these are Wikipedia's placements); Commons file names | Raw wikitext |
| S5 | Spanish Wikipedia: "Escalafón militar de Chile"; "Anexo:Distintivos de grado de los oficiales del Ejército de Chile"; "Anexo:Distintivos de grado de los Oficiales de Marina de la Armada de Chile"; "Anexo:Distintivos de grado de los oficiales de la Fuerza Aérea de Chile" | revisions current 6 Dec 2026 | **Officer abbreviations** (each Anexo has an "Abreviatura" row, citing archived ejercito.cl and fach.cl pages); the comparative table of all three services; cadet and pupil grades | Raw wikitext |
| S6 | Wikimedia Commons insignia drawings named in S4 and S5 (army `SS.OO.*.EJER.*`, `PCP.EJER.*`, `Chile-Army-OF-7..9`; navy `GM.*`, `SS.OO.H.*`, `Generic-Navy-(star)-*`, `Chile-Navy-OF-*`; air `Chile-AirForce-*`, `PCP.* - *`) | as served 6 Dec 2026 | Badge shapes, colours and counts for the Army and Air Force, where the services' own sites could not be read; cross-check for the Navy | Downloaded as 300 px renders and viewed; stripe widths measured from pixels |

The services' own sites mostly refused the build environment:

- **ejercito.cl**: 403 on every page tried (the rank page `grados-y-distintivos.php`, the home page, a download link).
- **fach.mil.cl**: 403. **fach.cl** (the old domain Wikipedia cites): no answer.
- **web.archive.org**: no connection from here, so the archived ejercito.cl
  and fach.cl rank pages that S4 and S5 cite were not read.
- **armada.cl** answered (S3), as did its transparency site
  (pay scales, which confirm grade names but give no abbreviations).

So the Navy rests on its own page and the statute; the Army and the Air
Force rest on the statute for names and equivalence, and on Spanish
Wikipedia and Commons for abbreviations and badges. Reading
ejercito.cl/grados-y-distintivos.php and the FACh's grade page from a normal
browser is the obvious next check.

## What the statute says (S1, S2)

Chile is not in NATO and has no rank-code system of its own. What it has is
better for this game: **one law that pays equivalent grades the same**. S1
art. 170 (officers) and art. 171 (NCOs), with S2's renames:

| Pay grade | Ejército | Armada | Fuerza Aérea |
|---|---|---|---|
| 1 | General de Ejército | Almirante | General del Aire |
| 2 | General de División | Vicealmirante | General de Aviación |
| 3 | General de Brigada | Contraalmirante | General de Brigada Aérea |
| 5 | Coronel | Capitán de Navío | Coronel de Aviación |
| 7 | Teniente Coronel | Capitán de Fragata | Comandante de Grupo |
| 8 | Mayor | Capitán de Corbeta | Comandante de Escuadrilla |
| 9 | Capitán | Teniente 1° | Capitán de Bandada |
| 11 | Teniente | Teniente 2° | (Teniente) |
| 12 | Subteniente | (Subteniente) | (Subteniente) |
| 13 | Alférez | Guardiamarina | (Alférez) |
| 11 | Suboficial Mayor | Suboficial Mayor | Suboficial Mayor |
| 12 | Suboficial | Suboficial | Suboficial |
| 13 | Sargento 1° | Sargento 1° | Sargento 1° |
| 14 | Sargento 2° | Sargento 2° | Sargento 2° |
| 15 | Cabo 1° | Cabo 1° | Cabo 1° |
| 16 | Cabo 2° | Cabo 2° | Cabo 2° |
| 18 | Cabo | Marinero 1° (Soldado 1° in the naval infantry) | Cabo |
| 20 | Soldado (tropa profesional) | Marino y Soldado (tropa profesional) | Soldado (tropa profesional) |

Bracketed names are the same word in every service; the tables list each
word once. Officer and NCO pay scales are separate tables, so "Grado 11"
means different things in the two halves. Art. 60: "Los Oficiales Superiores
al cumplir cuatro años efectivos en el grado podrán recibir la denominación
de **Brigadier o Comodoro**, según corresponda … esta denominación no
constitutiva de grado jerárquico". The Armada's page (S3) says the same of
its Comodoro and adds the commands that carry the title.

The three services are therefore perfectly parallel: seven career NCO
grades, ten officer grades and one title, with the same NCO names in all
three. Career NCOs start at Cabo in the Army and the Air Force (S1 arts. 8,
10) and at Marinero 1° in the Navy (art. 9). *Tropa profesional* is a single
contract grade outside the escalafones, with no promotion (S2, art. 11 bis
and art. 40).

## The three services

Codes in the "Wiki code" column are S4's NATO placements (S5 agrees for
officers except where noted). The "Deck code" is what the game would show
(see the deck and Question 3). English glosses are ours.

### Armada de Chile (S3 for names, order and badges; S1 for equivalence)

Badges as drawn on the Armada's own page (S3): gold on a black ground.
Officers wear the same pattern on the shoulder strap (*presilla*, S6
`SS.OO.H.*`: a black pointed strap) and as cuff lace (*bocamanga*).

| Grado | Abbr (S5) | Wiki code | Deck code | Gloss | Badge |
|---|---|---|---|---|---|
| Grumete | none | OR-1 (labelled "Marinero segundo") | not in deck | Pupil, Escuela de Grumetes | Anchor over one bar (S6 only) |
| Marino (tropa profesional) | none | none | not in deck | Contract sailor | None found |
| Marinero 1° / Soldado 1° | [unconfirmed] MN1 | OR-2 | OR-2 | Able seaman | Fouled anchor over two horizontal bars |
| Cabo 2° | [unconfirmed] CB2 | OR-3 | OR-3 | Second corporal | Fouled anchor over one chevron (point down) |
| Cabo 1° | [unconfirmed] CB1 | OR-4 | OR-4 | First corporal | Fouled anchor over two narrow chevrons |
| Sargento 2° | [unconfirmed] SG2 | OR-5 | OR-5 | Second sergeant | Fouled anchor over a narrow chevron above a broad one |
| Sargento 1° | [unconfirmed] SG1 | OR-7 | OR-7 | First sergeant | Fouled anchor over two broad chevrons |
| Suboficial | [unconfirmed] SOF | OR-8 | OR-8 | Warrant officer | Fouled anchor over one chevron, point **up** |
| Suboficial Mayor | [unconfirmed] SOM | OR-9 | OR-9 | Senior warrant officer | **Star** (no anchor) over one broad chevron, point up |
| Guardiamarina | GAMA | OF-1 | OF-1 | Midshipman (a commissioned grade, first year) | Star over three gilt buttons |
| Subteniente | ST | OF-1 | OF-1 | Sub-lieutenant | Star over one narrow stripe |
| Teniente 2° | T2 | OF-1 | OF-1 | Lieutenant (junior grade) | Star over two narrow stripes |
| Teniente 1° | T1 | OF-2 | OF-2 | Lieutenant | Star over three narrow stripes |
| Capitán de Corbeta | CC | OF-3 | OF-3 | Lieutenant commander | Star over two stripes with a thin one between |
| Capitán de Fragata | CF | OF-4 | OF-4 | Commander | Star over three stripes |
| Capitán de Navío | CN | OF-5 | OF-5 | Captain | Star over four stripes |
| Comodoro (title) | CM | OF-6 | OF-6 | Commodore | Star over one broad band |
| Contraalmirante | CA | OF-7 | OF-7 | Rear admiral | Star over a broad band and one stripe |
| Vicealmirante | VA | OF-8 | OF-8 | Vice admiral | Star over a broad band and two stripes |
| Almirante | A | OF-9 | OF-9 | Admiral (Commander-in-Chief only) | Star over a broad band and three stripes |

Stripe widths, measured on S3's images (300 px wide): junior officers'
stripes about 33 px; Capitanes' about 52 px, with Corbeta's thin middle
stripe 23 px; flag officers' broad band about 106 px and the stripes above
it about 41 px. So **Subteniente to Teniente 1° wear narrower lace than
the Capitanes**; S6's navy drawings agree. S6's enlisted drawings
(`GM.*`) leave the anchor off every grade from Cabo 2° to Suboficial;
the Armada's own pictures (S3) carry it, and S3 wins.

S5 names Suboficial Mayor "o Condestable"; S3 says the grade's first year
is the Curso de Condestable Mayor, after which it serves as Condestable
Mayor. Infantería de Marina shares these grades and badges (Soldado 1°
for Marinero 1°) and is not a separate suit.

### Ejército de Chile (S1 for names and equivalence; S5 for officer abbreviations; S6 for badges)

Officers wear Prussian-style shoulder boards in three families (S6). NCO
badges are S6's field-dress sleeve patches (a grey shield, point down).

| Grado | Abbr | Wiki code | Deck code | Gloss | Badge |
|---|---|---|---|---|---|
| Soldado (tropa profesional) | none | OR-1 | not in deck | Contract soldier | S6 file exists; not downloaded (rate limit) |
| Cabo | [unconfirmed] CBO | OR-3 | OR-2 | Corporal | One plain dark-blue chevron |
| Cabo 2° | [unconfirmed] CB2 | OR-3 | OR-3 | Second corporal | One red chevron edged dark blue |
| Cabo 1° | [unconfirmed] CB1 | OR-4 | OR-4 | First corporal | Two red chevrons edged dark blue |
| Sargento 2° | [unconfirmed] SG2 | OR-5 | OR-5 | Second sergeant | One gold chevron edged red |
| Sargento 1° | [unconfirmed] SG1 | OR-7 | OR-7 | First sergeant | Two gold chevrons edged red |
| Suboficial | [unconfirmed] SOF | OR-8 | OR-8 | Warrant officer | Gold star over two gold chevrons edged red |
| Suboficial Mayor | [unconfirmed] SOM | OR-9 | OR-9 | Senior warrant officer | A red-edged grey strap with three gold chevrons edged red, point up, at its foot |
| Alférez | ALF | OF-1 (S5: OF-D) | OF-1 | Ensign | Braid board, no star |
| Subteniente | STE | OF-1 | OF-1 | Second lieutenant | Braid board, one silver star |
| Teniente | TTE | OF-1 | OF-1 | Lieutenant | Braid board, two stars |
| Capitán | CAP | OF-2 | OF-2 | Captain | Braid board, three stars |
| Mayor | MAY | OF-3 | OF-3 | Major | Plaited board, one star [unconfirmed: image not downloaded; inferred from the series] |
| Teniente Coronel | TCL | OF-4 | OF-4 | Lieutenant colonel | Plaited board, two stars |
| Coronel | CRL | OF-5 | OF-5 | Colonel | Plaited board, three stars |
| Brigadier (title) | BGR | OF-6 | OF-6 | Brigadier | Plaited board, **four** stars |
| General de Brigada | GDB | OF-7 | OF-7 | Brigade general | Scalloped general's board, two stars |
| General de División | GDD | OF-8 | OF-8 | Divisional general | Scalloped board, three stars |
| General de Ejército | GDE | OF-9 | OF-9 | Army general (Commander-in-Chief only) | Scalloped board, four stars |

The three officer boards, from S6:

- **Braid board** (Alférez to Capitán): a round-topped board edged red,
  filled with vertical gold cords; across the cords run small red, white
  and blue chevrons (the flag's colours). Silver five-pointed stars sit in
  a column up the centre.
- **Plaited board** (Mayor to Brigadier): a gold-and-white cord plaited in
  overlapping loops (Prussian style) on a red underlay, small tricolour
  chevrons showing between the loops, and a gilt button at the top bearing
  an emblem too small to read in the drawing. Silver stars in a column
  over the plait.
- **General's board**: red, with a gold border of semicircular scallops
  (oak-leaf style) inside a double gold line, and large silver stars.
  S6 draws it as a horizontal patch; on our upright card the stars go in a
  column.

Historic: **Capitán General** (five stars) was held by O'Higgins, Freire and
Pinochet and is not in today's law (S5). Cadets: Cadete and Subalférez
(Escuela Militar); NCO pupils Soldado and Cabo Dragoneante (S5). None go in
the deck.

### Fuerza Aérea de Chile (S1 for names and equivalence; S5 for officer abbreviations; S6 for badges)

Silver on FACh blue. Officers' boards copy the Navy's pattern exactly,
in silver lace edged black (S6, measured: junior stripes about 9 px,
Capitanes-level 14 px, the broad band 52 px, on a 330 px render).

| Grado | Abbr | Wiki code | Deck code | Gloss | Badge |
|---|---|---|---|---|---|
| Alumno | none | OR-1 | not in deck | NCO-school pupil | S6 file exists; not downloaded |
| Soldado (tropa profesional) | none | OR-2 | not in deck | Contract airman | None (S4: "No insignia") |
| Cabo | CBO (S6 file name) | OR-3 | OR-2 | Corporal | A small horizontal tab: silver star between two short bars on each side |
| Cabo 2° | CB2 (S6) | OR-3 | OR-3 | Second corporal | Star over one chevron |
| Cabo 1° | CB1 (S6) | OR-4 | OR-4 | First corporal | Star over two chevrons |
| Sargento 2° | SG2 (S6) | OR-5 | OR-5 | Second sergeant | Star over three narrow chevrons |
| Sargento 1° | SG1 (S6) | OR-7 | OR-7 | First sergeant | Star over two narrow chevrons and a broad one |
| Suboficial | SOF (S6) | OR-8 | OR-8 | Warrant officer | Star over three broad chevrons |
| Suboficial Mayor | SOM (S6) | OR-9 | OR-9 | Senior warrant officer | Star over one broad chevron, point up |
| Alférez | ALF | OF-1 | OF-1 | Ensign | Star alone |
| Subteniente | STE | OF-1 | OF-1 | Second lieutenant | Star over one narrow stripe |
| Teniente | TTE | OF-1 | OF-1 | Lieutenant | Star over two narrow stripes |
| Capitán de Bandada | CDB | OF-2 | OF-2 | Flight captain | Star over three narrow stripes |
| Comandante de Escuadrilla | CDE | OF-3 | OF-3 | Squadron commander | Star over two stripes with a thin one between |
| Comandante de Grupo | CDG | OF-4 | OF-4 | Group commander | Star over three stripes |
| Coronel de Aviación | CDA | OF-5 | OF-5 | Aviation colonel | Star over four stripes |
| Comodoro (title) | CDO (S5; S6's file names say COM) | OF-6 | OF-6 | Commodore | Star over one broad band |
| General de Brigada Aérea | GBA | OF-7 | OF-7 | Air brigade general | Star over a broad band and one stripe |
| General de Aviación | GAV | OF-8 | OF-8 | Aviation general | Broad band and two stripes |
| General del Aire | GDA | OF-9 | OF-9 | Air general (Commander-in-Chief only) | Broad band and three stripes |

The enlisted abbreviations come from S6's file names (`PCP.2 - B.SOF.svg`,
`PCP.7 - CBO.svg` and so on), which look like the FACh's own short forms
but are not a source in themselves. The NCO chevrons are S6 only; the
sergeants' chevron widths in particular (which is broad, which narrow)
were read from pixels and want checking against a real badge.

## The deck: 18 rows a suit (54 cards)

Suits, in this order: Armada, Ejército, Fuerza Aérea. Row 1 is the Ace.
Every row is a row of S1's pay tables, so every row's equivalence is
statutory.

| Card | Deck code | Armada | Ejército | FACh |
|---|---|---|---|---|
| A | OR-2 | Marinero 1° (MN1) | Cabo (CBO) | Cabo (CBO) |
| 2 | OR-3 | Cabo 2° | Cabo 2° | Cabo 2° |
| 3 | OR-4 | Cabo 1° | Cabo 1° | Cabo 1° |
| 4 | OR-5 | Sargento 2° | Sargento 2° | Sargento 2° |
| 5 | OR-7 | Sargento 1° | Sargento 1° | Sargento 1° |
| 6 | OR-8 | Suboficial | Suboficial | Suboficial |
| 7 | OR-9 | Suboficial Mayor | Suboficial Mayor | Suboficial Mayor |
| 8 | OF-1 (junior) | Guardiamarina (GAMA) | Alférez (ALF) | Alférez (ALF) |
| 9 | OF-1 | Subteniente (ST) | Subteniente (STE) | Subteniente (STE) |
| 10 | OF-1 (senior) | Teniente 2° (T2) | Teniente (TTE) | Teniente (TTE) |
| 11 | OF-2 | Teniente 1° (T1) | Capitán (CAP) | Capitán de Bandada (CDB) |
| 12 | OF-3 | Capitán de Corbeta (CC) | Mayor (MAY) | Comandante de Escuadrilla (CDE) |
| 13 | OF-4 | Capitán de Fragata (CF) | Teniente Coronel (TCL) | Comandante de Grupo (CDG) |
| 14 | OF-5 | Capitán de Navío (CN) | Coronel (CRL) | Coronel de Aviación (CDA) |
| 15 | OF-6 | Comodoro (CM) | Brigadier (BGR) | Comodoro (CDO) |
| 16 | OF-7 | Contraalmirante (CA) | General de Brigada (GDB) | General de Brigada Aérea (GBA) |
| 17 | OF-8 | Vicealmirante (VA) | General de División (GDD) | General de Aviación (GAV) |
| 18 | OF-9 | Almirante (A) | General de Ejército (GDE) | General del Aire (GDA) |

Why these rows:

- **Eighteen rows, three suits, like Australia**, so Chile deals at
  Australia's sizes (5–7 columns) with no new deal sizes.
- **Every row is in the law** (S1 arts. 170–171), which is a firmer footing
  than any NATO table: Chile is not a NATO member and its "codes" are
  Wikipedia's placements.
- **The traps the game can teach**: the Navy's Teniente 1° is an Army
  Capitán (card 11), not a Teniente; the Army's **Brigadier wears four
  stars and the General de Brigada above him only two** (cards 15 and 16);
  and the Navy's and Air Force's boards are the same pattern in different
  metal, so Teniente 1° and Capitán de Bandada look alike in all but colour.
- **No OR-6**: S4 leaves OR-6 empty for all three services, so Sargento 1°
  sits at OR-7. Codes never fall down the deck, which is all the engine
  needs.

## Insignia drawn: parts needed

Every badge will be our own simplified vector, as for Australia and the UK.
None of the existing parts fits a Chilean board: the British curl, the
RAAF's blue-centred lace, the Bath-star pips and the crowns are all wrong
here. Six new kinds, all built from plain shapes:

1. **`star-lace`** `{ stripes: Lace[] }`: Navy and Air Force officers.
   A five-pointed star centred above horizontal lace stripes at the foot of
   the board; stripes listed bottom to top with the existing `Lace` widths:
   `t` narrow (the junior officers' and the thin middle stripe of
   Corbeta and Escuadrilla), `n` normal (Capitanes and the stripes above a
   flag officer's band), `b` the broad band (about twice `n`). An empty list
   is the star alone (FACh Alférez). Colour from the suit's `board` style:
   on `navy`, gold star and gold lace on near-black; on `air`, silver star
   and silver lace with a thin black edge on each stripe, on FACh blue. The
   star is solid, about a third of the board's width.
2. **`star-buttons`** `{ buttons: number }`: Guardiamarina. A gold star
   above a row of three small gilt buttons (circles with a darker ring)
   near the foot of the board.
3. **`chevron-stack`** `{ chevrons: ('n' | 'b')[]; point: 'down' | 'up' | 'flat'; fill: 'gold' | 'silver' | 'red' | 'blue'; edge?: 'red' | 'blue' | 'black'; above?: 'anchor' | 'star' }`:
   every NCO in all three services. Chevrons listed top to bottom; `n`
   narrow, `b` about one and a half times as deep. `point: 'flat'` draws
   straight horizontal bars (Marinero 1°, Grumete). `edge` draws a thin
   border round each chevron (Army: gold edged red for sergeants, red edged
   blue for corporals; Air Force: silver edged black). `above` places a
   fouled anchor (Navy; the existing `anchor` part fits) or a star (the
   service's metal) over the stack.
4. **`braid-board`** `{ stars: number }`: Army Alférez to Capitán. Fill
   the board with five or six vertical gold cords, a red edge round it, and
   a regular lattice of tiny chevrons in red, white and blue across the
   cords (three short strokes, one of each colour); 0–3 silver stars in a
   column up the middle.
5. **`plaited-board`** `{ stars: number }`: Army Mayor to Brigadier. A red
   board; on it, two cords (gold and white, gold-outlined) looping over each
   other down the board in four or five overlapping ovals; a gilt disc at
   the top (draw it **plain**: the real button carries an emblem, see
   Emblems); 1–4 silver stars in a column over the plait.
6. **`scalloped-board`** `{ stars: number }`: Army generals. A crimson
   board inside a double gold border line, with a row of gold semicircles
   (scallops) round the inside edge; 2–4 large silver stars in a column.

Plus one small one, **`star-bars`** `{ bars: number }`, for the FACh Cabo:
a small horizontal tab on the board, a silver star in the middle and two
short silver bars either side.

The Army's NCO badges are sleeve patches on grey cloth; drawn on the
`army` board with `boardFill` grey (`#80868f`), they read the same.

## As drawn (6 December 2026)

Our own simplified vectors in `src/insignia/` (plain fills, no `<style>`,
no ids), checked by eye against S3 and S6 in `shots/cl-sheet-all-ranks.png`
and `shots/cl-sheet-cards.png`. Where they knowingly differ from the
references:

- **`star-lace`**: Armada gold stripes with the star high on the board, as
  S3; FACh silver stripes edged black with the star just above them, as S6.
  The gold is the house navy gold, brighter than the Armada's champagne.
- **`star-buttons`**: the buttons are plain gilt rings, no device.
- **`chevron-stack`**: the Armada's anchor is the app's existing simplified
  fouled anchor, smaller than S3's. The FACh's NCO badges sit on the plain
  FACh board, not S6's round-topped patch. The Army's Suboficial Mayor is
  three chevrons on the grey patch, without S6's red-edged strap.
- **`braid-board`**: blue and red zigzags, as S6 draws them (no white
  stroke), two orange cords looped over the top and one up the centre.
- **`plaited-board`**: the plait is a run of overlapping white loops in
  gold cord, two columns offset, under a big loop round a **plain** gilt
  button (see Emblems); tricolour chevrons show between the loops.
- **`scalloped-board`**: S6 draws the generals' board as a horizontal
  patch; ours stands upright with the stars in a column, and the gold
  border stops above the foot so the full board can print EJÉRCITO.
- **`star-bars`**: a tab with a star and two short bars a side, as S6.

## Emblems (triage, not legal advice)

- Chile's national symbols (the flag, the coat of arms with condor and
  huemul, the seal) are protected by Chilean law; the services' emblems
  are their own. **[unconfirmed]**: no Chilean source on their use was
  read. Treat them as the UK and Australian ones: never reproduce.
- **The only emblem in the deck is the gilt button on the Army's plaited
  boards** (Mayor to Brigadier), which carries a device too small to read
  in S6. Draw a **plain gilt disc**, no device.
- The tricolour chevrons on the Army braid are the flag's colours as a
  pattern, not the flag; keep them as abstract strokes.
- No service crest, condor, wings or cap badge appears anywhere. As for
  the other nations: original simplified drawings, no traced artwork, and
  a "not produced or endorsed by" line naming the Ministerio de Defensa
  Nacional and the Fuerzas Armadas (the `about.authority` fields in
  `module.json`).

## Rulings (Harry, 6 December 2026)

Harry accepted every recommendation below ("Go with your recommendations"):

1. **The Ace** is Marinero 1°, Cabo and Cabo (the law's pay grade 18).
   Tropa profesional, Grumete and the Air Force's Alumno stay in the rank
   guide, not the deck.
2. **Spanish names on the cards**, as the services write them, with the
   English gloss in each rank's note. The UI words stay English, and the
   module's `about.lang` is `en-GB` on purpose: the certificate is in English.
3. **The Ace's code is OR-2** for the whole row, with a note on each Cabo
   that Wikipedia codes it OR-3.
4. **Brigadier and Comodoro keep their row** (card 15, OF-6), each noted as
   a title, not a grade (S1 art. 60).
5. **Three OF-1 rows**, junior to senior: Guardiamarina / Alférez,
   Subteniente, Teniente 2° / Teniente.
6. **The Kings are the four-stars**: Almirante, General de Ejército and
   General del Aire, each held only by the Commander-in-Chief.
7. **No cadets.**
8. **Abbreviations**: Spanish Wikipedia's for officers (S5), including the
   Navy's **A** and **GAMA**; SOM, SOF, SG1, SG2, CB1, CB2, CBO and MN1 for the
   NCOs as the best available (still unconfirmed for the Army and Navy); the
   Air Force's Comodoro is **CDO**.
9. **Suit ids** `ach`, `ech` and `fach`.
10. **The Army's NCO badges** are drawn as the grey field-dress sleeve
    patches, on a grey board.

The Army Mayor's single star stays inferred and **[unconfirmed]**; its note
says so.

## Questions for Harry (answered: see Rulings)

1. **The Ace.** The law's lowest career grade pairs Marinero 1° with the
   Army's and Air Force's Cabo (S1 art. 171, pay grade 18). Below them is
   *tropa profesional* (Soldado, Marino), one contract grade outside the
   career scale, with no badge in the Navy or Air Force.
   **Recommend: Ace = Marinero 1° / Cabo / Cabo.** Tropa profesional,
   Grumete and the Air Force's Alumno stay in the rank guide with a note.
2. **Names on cards: Spanish or English?** **Recommend Spanish**, exactly
   as the services write them (Teniente 1°, Capitán de Navío, General del
   Aire), with the English gloss in each rank's note. There is no official
   English, and English glosses would hide the very traps the deck teaches
   (an English "Captain" for both Capitán and Capitán de Navío).
   It would be the app's first non-English deck: the UI words stay English.
3. **The Ace's code.** S4 codes the Army and Air Force Cabo OR-3 (with Cabo
   2°) and the Navy's Marinero 1° OR-2. One has to move to share a card.
   **Recommend OR-2 for the whole row**, with a note on each Cabo, so cards
   1 and 2 show different codes. (Or OR-3 for the row, giving two OR-3
   cards, as the UK has two OF-1s.)
4. **Brigadier and Comodoro: a row?** The law says they are titles, not
   grades (S1 art. 60), worn by senior Coroneles and Capitanes de Navío;
   but each has its own badge and S4 codes all three OF-6.
   **Recommend: keep the row** (card 15), with a note on each saying it is a
   title. It makes 18 rows like Australia and keeps the four-star Brigadier
   trap. Without it the deck is 17 rows and there is no OF-6.
5. **Three OF-1 rows** (Guardiamarina/Alférez, Subteniente, Teniente 2°/
   Teniente). S5 codes the Army's Alférez OF-D. **Recommend: OF-1 for all
   three, junior to senior**, as the UK's Midshipman took OF-1: the law
   makes Alférez and Guardiamarina commissioned grades, not cadets.
6. **The King**: Almirante, General de Ejército and General del Aire are each
   held only by the service's Commander-in-Chief. **Recommend: King, as
   Australia's four-stars.**
7. **Cadets** (Cadete, Subalférez, the Navy's cadet "Brigadier"):
   **recommend out**, as for the UK.
8. **Abbreviations.** Officers: Spanish Wikipedia's (S5), which cite the
   archived service pages; recommend using them as given, including the
   Navy's one-letter **A** for Almirante and **GAMA** for Guardiamarina.
   NCOs: SOM, SOF, SG1, SG2, CB1, CB2, CBO (from S6's Air Force file
   names) and MN1 for Marinero 1° are **[unconfirmed]** for the Army and
   Navy; no source for them was read. Recommend shipping them as the best
   available and asking a Chilean reviewer, or checking ejercito.cl from a
   browser. The Air Force's Comodoro is CDO (S5) or COM (S6 file names):
   recommend CDO.
9. **Suit ids** `ach`, `ech`, `fach`: Armada de Chile, Ejército de Chile,
   and the FACh's own acronym. They read as Chilean, cannot collide with
   Australia's or the UK's, and leave the natural ids of other
   Spanish-speaking nations free (Argentina's ARA, EA and FAA, for
   instance). `arm` and `ejc` were rejected: `arm` reads as "army" in
   English, and card ids are `<suit>-<n>`, so the suit id is seen in
   debugging and saved games.
10. **The Army's NCO badges**: Commons draws them as grey field-dress
    sleeve patches. Recommend drawing them on a grey Army board, as above,
    rather than inventing a dress-uniform version we have no source for.

## Still to check

- Army: the Mayor's star count and the Soldado's badge (the Commons files
  could not be downloaded); every NCO abbreviation; ideally the whole page
  at ejercito.cl/grados-y-distintivos.php.
- Air Force: the sergeants' chevron widths; the Alumno badge; the NCO
  abbreviations against a FACh source.
- Navy: the NCO abbreviations; whether Marinero 1° has a short form at all.
- Whether S1 has been amended since 2009 in a way that touches grades
  (the copy read is as amended to 2009; S2 is the 2009 amendment itself).
  The current consolidated text on leychile.cl is the check.
