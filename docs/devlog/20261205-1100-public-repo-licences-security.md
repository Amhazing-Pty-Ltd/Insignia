- 20261205 @1100 — Harry confirmed Insignia is public on purpose (Amhazing's
  25th anniversary, paying it forward) and left the licence to Claude. Code
  stays GPL-3.0 (the first commit's licence); the research and docs are CC
  BY-SA 4.0. New `docs/licences.md` sets out what is licensed, the excluded
  Amhazing marks, and the terms of every source we read: Wikipedia CC BY-SA,
  and Defence sites © Commonwealth with all rights reserved, so we take facts
  only. It also raises the open question of the Commonwealth Coat of Arms:
  PM&C wants written permission, and education is one ground.
  Security sweep of the public repo:
  - no secrets in the tree or history;
  - no email addresses;
  - `.dev.vars` ignored;
  - `npm audit` clean;
  - the Actions workflow is read-only.
  Added `SECURITY.md`. Private vulnerability reporting is OFF; it, secret
  scanning with push protection, Dependabot alerts and a main/dev ruleset are
  Harry's clicks (the session token gets 403 on repo settings).
  The plan now records the decisions: a public list through GitHub (topic tag
  `insignia-solitaire-module`, a "Share a module" issue form,
  `docs/community-modules.md`), a clean-wins board, and `npm run init` for
  clones.
