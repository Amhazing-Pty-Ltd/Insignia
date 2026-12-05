# Licences and sources

Insignia is public on purpose: Amhazing shares it as part of its 25th
anniversary, paying it forward. This page sets out what you may reuse and on
what terms, and the terms of the material we read to build it. It is a plain
summary, not legal advice.

## What this repo licenses

| What | Licence |
|---|---|
| The code: the app, the engine, the Worker, the tools and tests | [GPL-3.0](../LICENSE). You can clone it, change it and run your own game. If you distribute a changed copy, share its source under the same licence. |
| The written research and docs (`docs/`, and each deck's `research.md` once decks become modules) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): reuse them with credit to Amhazing Pty Ltd, under the same licence. |
| The insignia drawings (`src/insignia/`) | GPL-3.0, as code. They are our own vector drawings made from written descriptions and checked by eye against reference images. No official artwork or image files were copied. The emblems they depict have their own rules: see below. |

**Not licensed:** the Amhazing name and logos (the bulb mark and the
"Amhazing!" wordmark, a registered trade mark) in `public/`. A copy of the
game must use its own name and icons.

**Third-party material inside the repo** keeps its own licence:
`.claude/skills/modern-web-guidance/` is Google Chrome's Modern Web Guidance,
Apache-2.0 (its `LICENSE` and `UPSTREAM.json` are kept with it). npm packages
are installed, not committed, and carry their own licences.

## The sources we read

We take **facts** from these sources: rank names, abbreviations, codes, which
ranks are equivalent, and what an insignia looks like. Facts are not
copyright, and we reproduce no text or images from any of them. Every source is
credited in each module's research, for Australia [`modules/au/research.md`](../modules/au/research.md).

| Source | Its terms | How we use it |
|---|---|---|
| Wikipedia articles on ADF ranks and insignia | Text CC BY-SA 4.0; images on Wikimedia Commons each carry their own licence | Facts only, credited. The Commons images were viewed to check our drawings, never copied into the repo. |
| defence.gov.au, navy.gov.au, army.gov.au, airforce.gov.au, the Pay and Conditions Manual | Commonwealth copyright, all rights reserved, apart from uses the Copyright Act 1968 permits ([defence.gov.au/copyright](https://defence.gov.au/copyright)) | Facts only, credited. No text, images or PDFs copied. |
| The Army Research Centre journal | Commonwealth copyright, all rights reserved | One fact (Second Lieutenant kept for the reserve), credited. |

## Emblems

The insignia include emblems whose **use** is controlled, whoever draws them:

- **The Commonwealth Coat of Arms** (the real badge of the warrant officers).
  The Department of the Prime Minister and Cabinet's guidelines say others
  need written permission to use the Arms, granted at its discretion, with
  education among the listed grounds
  ([PM&C: Commonwealth Coat of Arms](https://pmc.gov.au/cca)). The cards
  first drew it simply, were then given a star-over-shield mark instead, and
  now carry the Arms again in **low detail**: the star, the six-part shield,
  and the kangaroo and emu as silhouettes, with no state badges or ribbon
  (`CoatOfArms` in `src/insignia/parts.tsx`; decision: Harry, 20261205, after
  play-testing). The permission request to PM&C on the education ground is
  still Harry's to make.
- **The Tudor Crown.** Australian rank insignia use it from 2025. Each new
  nation's research must record its own country's rules on crowns and arms
  (the UK's royal emblems, for one, are controlled: [royal.uk](https://www.royal.uk/use-of-royal-arms)).

The game is an independent training aid. It is not produced or endorsed by
the Department of Defence or any other armed force.
