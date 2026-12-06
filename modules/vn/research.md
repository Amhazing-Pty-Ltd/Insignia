# Vietnam: rank research (draft)

Licence: CC BY-SA 4.0. The draft is adapted from English Wikipedia's rank
tables by their contributors (CC BY-SA 4.0); each table's page, linked
below, carries its history and authors. Insignia images are on Wikimedia
Commons under their own licences and are referenced by name, not copied.

Status: **machine-extracted draft, 2026-12-06. Not reviewed.**
`ranks.draft.json` holds every rank Wikipedia's comparative tables list for
Vietnam, placed under its NATO code (STANAG 2116),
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
| [Ranks and Insignia of Non NATO Armies/OF/Vietnam](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/Vietnam) | army OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/Vietnam](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/Vietnam) | army OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/Vietnam (Border Guard)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/Vietnam_(Border_Guard)) | army ((Border Guard)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/Vietnam (Border Guard)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/Vietnam_(Border_Guard)) | army ((Border Guard)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/Vietnam (Cyberspace Operations)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/Vietnam_(Cyberspace_Operations)) | army ((Cyberspace Operations)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/Vietnam (Mausoleum Defence Force)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/Vietnam_(Mausoleum_Defence_Force)) | army ((Mausoleum Defence Force)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/Vietnam (Mausoleum Defence Force)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/Vietnam_(Mausoleum_Defence_Force)) | army ((Mausoleum Defence Force)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OF/Vietnam (Police)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OF/Vietnam_(Police)) | army ((Police)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Armies/OR/Vietnam (Police)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Armies/OR/Vietnam_(Police)) | army ((Police)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OF/Vietnam](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OF/Vietnam) | navy OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OR/Vietnam](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OR/Vietnam) | navy OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OF/Vietnam (Coast Guard)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OF/Vietnam_(Coast_Guard)) | navy ((Coast Guard)) OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Navies/OR/Vietnam (Coast Guard)](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Navies/OR/Vietnam_(Coast_Guard)) | navy ((Coast Guard)) OR names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Air Forces/OF/Vietnam](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Air_Forces/OF/Vietnam) | air OF names and NATO codes | Raw wikitext, 2026-12-06 |
| [Ranks and Insignia of Non NATO Air Forces/OR/Vietnam](https://en.wikipedia.org/wiki/Template:Ranks_and_Insignia_of_Non_NATO_Air_Forces/OR/Vietnam) | air OR names and NATO codes | Raw wikitext, 2026-12-06 |

Cited by those tables (the nation's own sources, not yet read here):

- Quy định quân hiệu, cấp hiệu, phù hiệu và lễ phục của Quân đội nhân dân Việt Nam: <http://www.mod.gov.vn/wps/portal/!ut/p/b1/vZTbcqJAEIafJQ9gMcOZSxiOg6AcBW4sEVSECEEU5OmXbLJbm9RuvMk6fdVVf9fX_c_0EAkREclpcy32m66oT5vqNU_YtSraLi9BEQDgMcCgRDOYC1MicpMgngRIE3WamwPAz7VJIOqBKzgUBUTqY_2C0_mpHiGGCikIJECsiOgY0wM6W70i-ruynFfb1fYQX7ZNdtn5qHA8c6zP5WWtN7JZeulq7Id0jm6zQejicQQsiZnxbA4Q57NTs-r7sKUaVLQlv5USsiPHDjJShYe9dkQvriL39cy8OujA12x08P2QCfHIXDr1KPJw3aZRs1ueQ_tk1k_vs4F_HBHcm-2t_gvBHW9XRPJRoomhCgzsARFxDIlo7l3wlf0_BV_MEE8C7o8mfZ6bujBCgZZpCESW8IkI0GvveGuMsRzdI-iBPzrQBh0GXGhZnB7YQYXtbAE9ObRgG_RWig3Lx5Y3BqQn6MssdANJlOTL3r_eA3KPBjL_G6gt9Ndb8zHjLRwS0NSDJ3TobwdiItlXdTp9EGESU5JcG72ieOtDsFh6TK4Vy7piTSpNvZtbVTG5P_HXbTEfbE3I8eGUsfDs3MJcRU1WvTi52SWXoj-uFptwE0eD1SaoWy27ss1UyzsBf5fBgyr07TEdcUpK82dnN-SoyGZNv0CIXxou1HKc-HzKIoVLcXNBNuhNeNhYAPdT3oc2ZexMrbAYdqf6oTq-bBF5fiJsvX7OP9v3aRGdvz2QwVb6wR-xAUswWEHr2r5yswTJ9mXlBgJoW21meWUNvbIxz538yz4v4oToDpClHwx0uP8N_LwC4NGWst8ObJ6DqzlnXX2MfkeuXZ_fYv_0AytYOeM!/dl4/d5/L2dBISEvZ0FBIS9nQSEh/>
