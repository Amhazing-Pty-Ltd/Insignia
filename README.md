# Insignia

Solitaire played with Australian Defence Force rank boards. The three suits are
the Navy, the Army and the Air Force, and each runs from Ace (Seaman, Private,
Aircraftman) to King (Admiral, General, Air Chief Marshal), fifteen cards a suit. Building the columns
means stacking a rank on the next rank up from another service, so every move is
a question about rank equivalence.

An installable, offline-first web app by Amhazing Pty Ltd. It is an independent
training aid, not produced or endorsed by the Department of Defence.

- Production: <https://insignia.amhazing.com> (not yet deployed)
- Review: `insignia-dev.amhazing.com` (not linked publicly)

## Playing

- Tap a card to pick it up, then tap where it goes. Tap the table (or press
  Escape) to put it down again. Tap a card twice to send it
  to its best spot.
- In the columns, a card goes on the next rank up from a different service.
- Only a four-star officer goes into an empty column.
- Build each service's pile at the top from Ace to King.

Three label modes take the training wheels off in stages: **Training** (names,
codes and highlighted legal moves), **Standard** (abbreviations) and **Insignia
only**. Three deal sizes: Recruit (5 columns), Standard (6) and Veteran (7).

## Developing

```
npm install
npm run dev          # Vite dev server
npm run lint && npm test && npm run build
```

See `CLAUDE.md` for the workflow and verification steps, `docs/design.md` for
the game design and `modules/au/research.md` for where the rank data comes from.

## Licence

Insignia is public as part of Amhazing's 25th anniversary: paying it forward.
The code is GPL-3.0 (see `LICENSE`), and the written research is CC BY-SA 4.0.
The Amhazing name and logos are not licensed. `docs/licences.md` has the
detail, including the terms of every source we read. To report a security
problem, see `SECURITY.md`.
