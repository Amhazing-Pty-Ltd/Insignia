# India: rank research (draft)

Licence: CC BY-SA 4.0. The draft is adapted from English Wikipedia's rank
tables by their contributors (CC BY-SA 4.0); each table's page, linked
below, carries its history and authors. Insignia images are on Wikimedia
Commons under their own licences and are referenced by name, not copied.

Status: **machine-extracted draft, 2026-12-06. Not reviewed.**
`ranks.draft.json` holds every rank Wikipedia's comparative tables list for
India, placed under its NATO code (STANAG 2116),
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
| [Ranks and Insignia of Non NATO Armies/OF/India](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/India) | army OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/India](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/India) | army OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/India (Assam Rifles)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/India_(Assam_Rifles)) | army ((Assam Rifles)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/India (Assam Rifles)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/India_(Assam_Rifles)) | army ((Assam Rifles)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/India (BRO)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/India_(BRO)) | army ((BRO)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/India (BRO)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/India_(BRO)) | army ((BRO)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/India (BSF)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/India_(BSF)) | army ((BSF)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/India (BSF)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/India_(BSF)) | army ((BSF)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/India (CISF)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/India_(CISF)) | army ((CISF)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/India (CISF)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/India_(CISF)) | army ((CISF)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/India (CRPF)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/India_(CRPF)) | army ((CRPF)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/India (CRPF)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/India_(CRPF)) | army ((CRPF)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/India (ITBP)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/India_(ITBP)) | army ((ITBP)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/India (ITBP)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/India_(ITBP)) | army ((ITBP)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/India (NSG)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/India_(NSG)) | army ((NSG)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/India (NSG)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/India_(NSG)) | army ((NSG)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/India (RPF)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/India_(RPF)) | army ((RPF)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/India (RPF)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/India_(RPF)) | army ((RPF)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/India (Sashastra Seema Bal)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/India_(Sashastra_Seema_Bal)) | army ((Sashastra Seema Bal)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/India (Sashastra Seema Bal)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/India_(Sashastra_Seema_Bal)) | army ((Sashastra Seema Bal)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/India (Special Frontier Force)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/India_(Special_Frontier_Force)) | army ((Special Frontier Force)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/India (Special Frontier Force)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/India_(Special_Frontier_Force)) | army ((Special Frontier Force)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OF/India](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OF/India) | navy OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OR/India](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OR/India) | navy OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OF/India (Coast Guard)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OF/India_(Coast_Guard)) | navy ((Coast Guard)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OR/India (Coast Guard)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OR/India_(Coast_Guard)) | navy ((Coast Guard)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Air Forces/OF/India](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Air_Forces/OF/India) | air OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Air Forces/OR/India](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Air_Forces/OR/India) | air OR names and NATO codes | Raw wikitext, 2026-12-06 |

Cited by those tables (the nation's own sources, not yet read here):

- Indian Army Rank Badges: <https://www.indianarmy.nic.in/Site/FormTemplete/frmTempSimple.aspx?MnId=eONNmmCN+tNKI1W4lLePYA==&ParentID=07brfiSEictrT4pH/Ap2MDmEuFrOV7w+937sVMAJv7E=>
- असम राइफल्स विनियमन 2016 - Assam Rifles Regulation 2016: <https://www.assamrifles.gov.in/DOCS/POLICY%20ACTS/Assam%20Rifles%20Regulation%202016(1).pdf>
- Two Hundred Thirteenth Report - Security Situation in the North Eastern States of India: <https://rajyasabha.nic.in/rsnew/Committee_site/Committee_File/ReportFile/15/107/214_2018_12_15.pdf>
- Re-defining of Badges of Rank in Respect of GREF Subordinates: <http://bro.gov.in/WriteReadData/linkimages/1518319455-Rank%20and%20Bad%2029%20Jan%202016.pdf>
- All ranks inclusive annual governing body meeting: <https://www.facebook.com/official.CISFHQrs/posts/all-ranks-inclusive-annual-governing-body-meeting-to-discuss-welfare-related-iss/2235336726751579/>
- The Central Industrial Security Force Act, 1968 (50 of 1968): (As Modified Vide Act No.14 of 1983, 20 of 1989, 40 of 1999 and 22 of 2009): <https://www.cisf.gov.in/cisfeng/wp-content/uploads/2013/07/cisfact1.pdf>
- The Central Industrial Security Force Rank Structure: <https://hindi.news18.com/news/jobs/cisf-officers-ranks-stars-badges-organizational-structure-ips-paramilitary-forces-capf-nodakm-4158984.html>
- The Central Reserve Police Force Rules/Regulations/Scheme,1955.: <https://www.mha.gov.in/sites/default/files/crpf_rules1955_0.pdf>
- Career Prospects: <https://crpf.gov.in/career-prospects.htm>
- The Indo-Tibetan Border Police Force Act, 1992: <https://www.mha.gov.in/sites/default/files/2023-01/ITBP-Act1992_0%5B1%5D_1%5B1%5D.pdf>
- The National Security Guard Act, 1986 (47 of 1986): <http://home.bih.nic.in/acts_rule/national_security_guard_act.pdf>
- Sashastra Seema Bal Rules, 2009: <https://www.mha.gov.in/sites/default/files/SSB-Rule2009_2.pdf>
- Ranks & Insignia: <https://www.joinindiannavy.gov.in/en/about-us/ranks-insignia.html>
- Forwarding Nomenclature of Ranks in Navy: <https://desanavy.files.wordpress.com/2016/03/nomenclature-of-ranks-in-indian-navy.pdf>
- For Officers: <http://www.careerairforce.nic.in/life_airforce/lifeair_cargraph_officers.html>
- For Airmen: <http://careerairforce.nic.in/life_airforce/lifeair_cargraph_airmen.html>
