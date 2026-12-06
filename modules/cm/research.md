# Cameroon: rank research (draft)

Licence: CC BY-SA 4.0. The draft is adapted from English Wikipedia's rank
tables by their contributors (CC BY-SA 4.0); each table's page, linked
below, carries its history and authors. Insignia images are on Wikimedia
Commons under their own licences and are referenced by name, not copied.

Status: **machine-extracted draft, 2026-12-06. Not reviewed.**
`ranks.draft.json` holds every rank Wikipedia's comparative tables list for
Cameroon, placed under its NATO code (STANAG 2116),
with the Commons file name of each insignia image for checking by eye. It was
written by `tools/research/rank-templates.mjs`; re-running the tool rewrites
the draft but never this file.

Before a deck can be drawn, this nation needs what Australia's module has:
the ranks checked against the nation's own sources, official abbreviations,
an insignia spec for every rank in the renderer's parts, the deck rows (one
rank per service per row, same code means equivalent), and Harry's review.
See `docs/plan-all-nations.md`.

## Sources

| Source | Used for | How it was read |
|---|---|---|
| [Ranks and Insignia of Non NATO Armies/OF/Cameroon](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/Cameroon) | army OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/Cameroon](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/Cameroon) | army OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/Cameroon (Gendarmerie)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/Cameroon_(Gendarmerie)) | army ((Gendarmerie)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/Cameroon (Gendarmerie)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/Cameroon_(Gendarmerie)) | army ((Gendarmerie)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OF/Cameroon](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OF/Cameroon) | navy OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OR/Cameroon](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OR/Cameroon) | navy OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Air Forces/OF/Cameroon](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Air_Forces/OF/Cameroon) | air OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Air Forces/OR/Cameroon](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Air_Forces/OR/Cameroon) | air OR names and NATO codes | Raw wikitext, 2026-12-06 |

Cited by those tables (the nation's own sources, not yet read here):

- Grades Et Appellations Officier Generaux Armee De Terre: <https://mindef.gov.cm/armee-de-terre/grades-et-appellations-officier-generaux-armee-de-terre/>
- Grades Et Appellations Officier Superieurs Armee De Terre: <https://mindef.gov.cm/armee-de-terre/grades-et-appellations-officier-superieurs-armee-de-terre/>
- Grades Et Appellations Officier Subalternes Armee De Terre: <https://mindef.gov.cm/armee-de-terre/grades-et-appellations-officiers-subalternes-armee-de-terre/>
- Grades Et Appellations Sous-Officier Superieurs Armee De Terre: <https://mindef.gov.cm/armee-de-terre/grades-et-appellations-sous-officier-superieurs-armee-de-terre/>
- Grades Et Appellations Sous-Officier Subalternes Armee De Terre: <https://mindef.gov.cm/armee-de-terre/grades-et-appellations-sous-officiers-subalternes-armee-de-terre/>
- Grades Et Appellations Militaires du Rang Armee De Terre: <https://mindef.gov.cm/armee-de-terre/grades-et-appellations-militaires-du-rang-armee-de-terre/>
- Grades designations: <https://mindef.gov.cm/gendarmerie-nationale/en/grades-designations/>
- Grades Et Appellations Officier Generaux Marine Nationale: <https://mindef.gov.cm/marine-nationale/2023/08/04/grades-et-appellations-officier-generaux-marine-nationale/>
- Grades Et Appellations Officier Superieurs Marine Nationale: <https://mindef.gov.cm/marine-nationale/2023/08/04/grades-et-appellations-officier-superieurs-marine-nationale/>
- Grades Et Appellations Officier Subalternes Marine Nationale: <https://mindef.gov.cm/marine-nationale/2023/08/04/grades-et-appellations-officiers-subalternes-marine-nationale/>
- Grades Et Appellations Sous-Officier Superieurs Marine Nationale: <https://mindef.gov.cm/marine-nationale/2023/08/04/grades-et-appellations-sous-officier-superieurs-marine-nationale/>
- Grades Et Appellations Sous-Officier Subalternes Marine Nationale: <https://mindef.gov.cm/marine-nationale/grades-et-appellations-sous-officiers-subalternes-marine-nationale/>
- Grades Et Appellations Militaires du Rang Marine Nationale: <https://mindef.gov.cm/marine-nationale/grades-et-appellations-militaires-du-rang-marine-nationale/>
- Grades Et Appellations Officier Generaux Armee De L'air: <https://mindef.gov.cm/armee-de-l-air/grades-et-appellations-officier-generaux-armee-de-lair/>
- Grades Et Appellations Officier Superieurs Armee De L'air: <https://mindef.gov.cm/armee-de-l-air/grades-et-appellations-officier-superieurs-armee-de-lair/>
- Grades Et Appellations Officier Subalternes Armee De L'air: <https://mindef.gov.cm/armee-de-l-air/grades-et-appellations-officiers-subalternes-armee-de-lair/>
- Grades Et Appellations Sous-Officier Superieurs Armee De L'air: <https://mindef.gov.cm/armee-de-l-air/grades-et-appellations-sous-officier-superieurs-armee-de-lair/>
- Grades Et Appellations Sous-Officier Subalternes Armee De L'air: <https://mindef.gov.cm/armee-de-l-air/grades-et-appellations-sous-officiers-subalternes-armee-de-lair/>
- Grades Et Appellations Militaires du Rang Armee De L'air: <https://mindef.gov.cm/armee-de-l-air/grades-et-appellations-militaires-du-rang-armee-de-lair/>
