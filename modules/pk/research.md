# Pakistan: rank research (draft)

Licence: CC BY-SA 4.0. The draft is adapted from English Wikipedia's rank
tables by their contributors (CC BY-SA 4.0); each table's page, linked
below, carries its history and authors. Insignia images are on Wikimedia
Commons under their own licences and are referenced by name, not copied.

Status: **machine-extracted draft, 2026-12-06. Not reviewed.**
`ranks.draft.json` holds every rank Wikipedia's comparative tables list for
Pakistan, placed under its NATO code (STANAG 2116),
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
| [Ranks and Insignia of Non NATO Armies/OF/Pakistan](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/Pakistan) | army OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/Pakistan](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/Pakistan) | army OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/Pakistan (Federal Constabulary)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/Pakistan_(Federal_Constabulary)) | army ((Federal Constabulary)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/Pakistan (Federal Constabulary)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/Pakistan_(Federal_Constabulary)) | army ((Federal Constabulary)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/Pakistan (Frontier Constabulary)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/Pakistan_(Frontier_Constabulary)) | army ((Frontier Constabulary)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/Pakistan (Frontier Constabulary)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/Pakistan_(Frontier_Constabulary)) | army ((Frontier Constabulary)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/Pakistan (Gilgit−Baltistan Scouts)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/Pakistan_(Gilgit%E2%88%92Baltistan_Scouts)) | army ((Gilgit−Baltistan Scouts)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/Pakistan (Gilgit−Baltistan Scouts)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/Pakistan_(Gilgit%E2%88%92Baltistan_Scouts)) | army ((Gilgit−Baltistan Scouts)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/Pakistan Frontier Corps](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/Pakistan_Frontier_Corps) | army (Frontier Corps) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/Pakistan Frontier Corps](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/Pakistan_Frontier_Corps) | army (Frontier Corps) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/Pakistan Rangers](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/Pakistan_Rangers) | army (Rangers) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/Pakistan Rangers](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/Pakistan_Rangers) | army (Rangers) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OF/Pakistan](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OF/Pakistan) | navy OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OR/Pakistan](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OR/Pakistan) | navy OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OF/Pakistan (Coast Guard)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OF/Pakistan_(Coast_Guard)) | navy ((Coast Guard)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OF/Pakistan (Coast Guards)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OF/Pakistan_(Coast_Guards)) | navy ((Coast Guards)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OR/Pakistan (Coast Guards)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OR/Pakistan_(Coast_Guards)) | navy ((Coast Guards)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OF/Pakistan (Marines)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OF/Pakistan_(Marines)) | navy ((Marines)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OR/Pakistan (Marines)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OR/Pakistan_(Marines)) | navy ((Marines)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OF/Pakistan (MSA)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OF/Pakistan_(MSA)) | navy ((MSA)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OR/Pakistan (MSA)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OR/Pakistan_(MSA)) | navy ((MSA)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Air Forces/OF/Pakistan](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Air_Forces/OF/Pakistan) | air OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Air Forces/OR/Pakistan](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Air_Forces/OR/Pakistan) | air OR names and NATO codes | Raw wikitext, 2026-12-06 |

Cited by those tables (the nation's own sources, not yet read here):

- Pakistan Army Ranks with Salary and Insignia: <https://pakistanforces.com/pakistan-army-ranks/>
- Hierarchy: <https://fc.gov.pk/fc/kifayat>
- LIFE IN PN: RANKS: <https://www.paknavy.gov.pk/ranks.html>
- Role of smaller navies: a focus on Pakistan's maritime interests: <https://books.google.com/books?id=1pXfAAAAMAAJ&q=pakistan+maritime+security+agency+Navy+anti+smuggling>
