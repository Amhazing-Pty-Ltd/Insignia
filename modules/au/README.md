# Australia (`/au`)

The Australian Defence Force deck: Navy, Army and Air Force, eighteen cards
each, Ace (no badge) to King (four-star officer). Amhazing Pty Ltd's first
module, and the model for the United Kingdom and Canada.

| File | What it holds |
|---|---|
| `module.json` | id and address, deck version, the three services (name, short name, colour), the seniority order of the ADF codes, the eighteen deck rows (one rank id per service, Ace first), and the words the engine explains moves with |
| `ranks.json` | every rank, in the deck or not: id, service, name, abbreviation, ADF code, insignia spec (drawn by `src/insignia/`), a description of the badge, and notes |
| `research.md` | the sources and rulings behind every name, code, equivalence and badge |

Change a rank only with a source recorded in `research.md`. Changing the
`rows` changes the game: bump `deckVersion` (saved games from the old deck
are dropped rather than reloaded scrambled), re-record the golden games
(`RECORD=1 npx vitest run src/game/golden.test.ts`) and re-measure the win
rate (`docs/design.md`). `npm test` runs `src/data/module.test.ts`, which
checks every file here is whole.

Code: GPL-3.0. Research: CC BY-SA 4.0. See `docs/licences.md`.
