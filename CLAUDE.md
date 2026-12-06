# CLAUDE.md: working notes for Insignia

Insignia is solitaire played with Australian Defence Force rank boards, built to
teach ADF rank and its equivalences across the Navy, Army and Air Force. It is an
installable, offline-first PWA. House conventions live in
[md-claude](https://github.com/Amhazing-Pty-Ltd/md-claude) `CLAUDE.md`; this file
holds only what is specific to this repo.

Address the user as "mate" at least once in every reply (the context canary).

## Repo class and workflow

- **App class: `dev` → `main`, two hosted environments** (md-claude "Games &
  apps"). `dev` deploys to the review site, `main` to production. Harry reviews
  the dev site, then says **"ff"**; **"cut"** releases. Never ff, cut or bump the
  version yourself.
- Shared zone, so the hosts are `insignia-dev.amhazing.com` (dev) and
  `insignia.amhazing.com` (production). Never link the dev site publicly.
- Worker names: `insignia` (production), `insignia-dev` (dev). Bare
  `wrangler deploy` is dev; `--env production` is production. Do not copy
  SpellRR's worker names.
- **No pull requests, ever.** Integrate by merge or fast-forward on the command
  line.
- Big features go on `feature/<name>` off `dev`.
- **Versions** start at v0.1.0 (Harry, 20261205). The number lives in
  `package.json` and `shared/version.ts` (a test keeps them equal) and moves
  only on a cut: bump both, consolidate the changelog under `[x.y.z]`, commit
  `Release vx.y.z`, ff, then tag (or a release branch if tags are blocked).
  Last cut: **v0.5.0** (20261206), the Chile deck (before it, v0.4.0: the United Kingdom and nations as config)
  (v0.3.0 before it, the Australia-only release). Next nations: New Zealand
  (v0.6), Canada (v0.7), the United States (v0.8); research and Harry's
  rulings are on `feature/nation-research`.

## Current state (20261206)

- **Both environments are live**, deployed by hand from the session (bare
  commands with the environment's Cloudflare token): dev at
  `insignia-dev.amhazing.com` (`npm run deploy:dev`) and production at
  `insignia.amhazing.com` (`npm run deploy:production`; first ff 20261204
  at e4a2972, then c31befc with accounts, 3efa552, a46a5eb on 20261205 with the 45-card deck, 5ec87fc the same day with the drawer menu, toasts and the generic engine, b9dc668 with mistakes and leaderboard sorting, 9c6eda2 with nation addresses, e19b3f4 with the AU module as config, e81e883 with nation/deck columns and per-nation stats, e5f815c with the four-suit table layout, 4fac836 on 20261206 with deck 3 and the new game screen, 3edcfed the same day with service and level boards, the solver, Deal again, the acting A and Playing cards, and 152601f the same day as the **v0.3.0 cut**, with History; the tag push is blocked, so `v0.3.0` is a release branch), then 20ec353 the same day with the complete solver, the ranked deal pool and the all-nations drafts, and 8ae96bf the same day as the **v0.4.0 cut** with the United Kingdom deck at `/uk`; release branch `v0.4.0`), then a17700b the same day with traditional Playing cards faces, then the **v0.5.0 cut** the same day with the Chile deck at `/cl` (release branch `v0.5.0`). Workers Builds is **not** connected, so a push deploys
  nothing: redeploy dev by hand after landing, and production by hand after
  each ff, both behind the ancestry gate. The steps are in
  `docs/changelog.md` → Deploy steps.
- GitHub's default branch is `dev`. The remote holds only `dev` and `main`
  (Harry deleted `d-v` and the session branch, 20261204).
- Uptime: dash watches production (`shared/monitors.ts`, live since dash's
  ff of 20261204; first check up, HTTP 200).
- **Accounts, ranked play, leaderboard and rank tests are live in both
  environments** with Google sign-in (health says `"accounts":true,
  "google":true`; Harry confirmed a real Google sign-in on production,
  20261204). Both D1s are migrated to 0005 (`run.play`, single-service boards; production on 20261206 before the ff of 3edcfed); `BETTER_AUTH_SECRET` and
  `GOOGLE_CLIENT_SECRET` are set in both. The Google client ID is public and
  sits in `wrangler.jsonc` vars.
- D1: `insignia-dev` (01e89263…) and `insignia` (6bc193c6…), both region OC.
  Migrations live in `worker/migrations`; `wrangler d1 migrations list
  <db> --remote [--env production]` is the only authority on what is applied.

## Stack (SpellRR pattern)

Vite + React 19 + TypeScript, Mantine 9, Tabler icons, TinyBase MergeableStore
persisted to IndexedDB, vite-plugin-pwa (autoUpdate), and a Hono Worker serving
the static assets with `/api/*` and `/certificate/*` run Worker-first. Accounts
are Better Auth 1.7.12 (Google only when deployed) on D1, the dash pattern:
per-request `createAuth(env)`, the kysely shim alias, `nodejs_compat`. Device
play stays in TinyBase and never needs the server; no sync yet (the store is a
MergeableStore so it can be added without a data migration).

| Path | What |
|---|---|
| `shared/schema.ts` | settings, label modes, deal sizes, plays (tri or one service), levels, house rules, `GameSetup`, game record type |
| `modules/au/` | the Australian module: `ranks.json`, `module.json` (suits, rows, words), `research.md` |
| `modules/uk/` | the United Kingdom module (`/uk`): four suits, 16 rows, Harry's rulings in `research.md` |
| `modules/cl/` | the Chile module (`/cl`): three suits (`ach`, `ech`, `fach`), 18 rows, Spanish names with English glosses in the notes, Harry's rulings in `research.md`; `ranks.draft.json` is the machine extract, kept as it was |
| `modules/nz/` | the New Zealand module (`/nz`): three suits (`rnzn`, `nza`, `rnzaf`), 15 rows (45 cards), Kings three-star, `"crown": "st-edward"`, Harry's rulings in `research.md`; `ranks.draft.json` is the machine extract |
| `shared/nations.ts` | every nation's config from its module: services, board styles, `servicesOf`, `nationOfService` |
| `src/data/ranks.ts` | reads `modules/au/ranks.json`: the `Rank` type, codes, services |
| `src/data/deck.ts` (`nationDeck(n)` for any nation) | the 18 deck rows (from `module.json`), the 54 cards, `AU_DECK` (the engine's view of them), and the single-service decks (`deckFor(play)`, `PIPS`) |
| `src/insignia/` | SVG insignia renderer (`Board`, full and sideways strip) |
| `engine/` | the generic engine: `createEngine(deck, rules)`, replay, `checkDeck`, rule variants; imports nothing from the app (a test pins it) |
| `src/game/engine.ts` | the engine bound to the Australian deck (`AU_ENGINE`, ranked play) and `gameEngine(play, rules)` for any setup |
| `engine/solver.ts` | the solver: proves a deal winnable, rates it easy/medium/hard, finds the winning line hints follow; a quick pass, then a complete one, so "lost" is a proof |
| `worker/pool.ts`, `worker/deal-pool.json` (`.uk.json`, `.cl.json`, `.nz.json`) | ranked deals proved ahead of time (1,000 a setup); `npm run pool:build` (`tools/deal-pool/build.ts`) after any deck or solver change, or `worker/pool.test.ts` fails |
| `src/game/dealer.ts`, `solver.worker.ts` | winnable deals and solver hints in a Web Worker; `FIRST_DEALS`, the proved first deals |
| `src/game/golden.test.ts` | the determinism gate: 20 recorded AU games must play out byte-identically |
| `src/game/useGame.ts` | game controller hook: undo, selection, timer, saving |
| `src/lib/progress.ts` | every store read and write (settings, saved game, stats) |
| `src/ui/` | table, card, rank guide, settings, how to play, the new game screen (`NewGamePanel.tsx`) |
| `src/game/replay.ts` | action log replay: the server's check of a ranked win |
| `src/quiz/quiz.ts` | rank test questions, levels, answer key (server-held) |
| `src/lib/api.ts`, `account.tsx` | API client and the signed-in context |
| `src/ui/Leaderboard.tsx`, `RankTest.tsx`, `AccountPanel.tsx` | the Ranked play modal |
| `shared/api.ts`, `shared/people.ts` | API types; names and countries |
| `worker/index.ts` | Hono routes: health, auth, me, profile, runs, leaderboard, tests, certificates |
| `worker/auth.ts`, `certificate.ts` | Better Auth config; the certificate page |
| `worker/migrations/` | D1 schema (0001 generated by `npm run auth:schema`) |

## Build, test, verify

```
npm run lint      # tsc -b --noEmit
npm test          # vitest: rank data, deck, rules, hint playouts over 300 deals
npm run build     # tsc -b && vite build
npx vite preview --port <fresh port> --strictPort &
BASE=http://localhost:<port> npm run shots    # browser checks + shots/*.png
```

`npm run shots` drives the built app at desktop, phone portrait and phone
landscape, checks dealing, stock, undo, hints, label modes and reload
persistence, and photographs every screen. It exits non-zero on a failed check
or page error. **Look at the pictures** before landing anything visual: the
checks cannot see layout. `shots/sheet-all-ranks.png` and
`shots/sheet-cards.png` show every insignia large for checking by eye.

`npm run shots` stands in for a server with accounts off (it answers `/api/*`
itself), so it needs no Worker. Accounts are covered by the end-to-end drive:

```
cp .dev.vars.example .dev.vars          # once; local secret + password sign-in
npm run db:migrate:local
npx wrangler dev --port 8787 &          # builds first; read its "Ready on" line
BASE=http://localhost:8787 npm run e2e  # VIEW=phone OUT=shots/phone for a phone
```

It signs up with the local password sign-in (`DEV_PASSWORD_LOGIN=1`, never set
when deployed), wins a ranked deal by clicking the cards, passes a test, opens
the certificate and deletes the account. A run that stops midway can leave a
win in the local D1; delete `.wrangler/state/v3/d1` and re-migrate.

Stop servers with `fuser -k <port>/tcp`, never `pkill -f`. `wrangler dev`
restarts its runtime when the port's holder dies, so stop it by PID
(`pgrep -f "wrangler-dist/cli.js dev"`).

## Rank data rules

- **Every nation is config, in `modules/<id>/`**, read through
  `shared/nations.ts`. Service ids are unique across nations, so a card id
  names its nation; rank ids are unique only within one. A four-suit deal
  (any single service, or the UK's four services) deals one more column
  (`extraColumns`).
- **The Australian deck is config, in `modules/au/`**: `ranks.json` (every
  rank, its code, insignia spec and description), `module.json` (services,
  code order, the 18 deck rows, deck version, the engine's words) and
  `research.md` (sources and rulings). `src/data/ranks.ts` and `deck.ts`
  read them; `src/data/module.test.ts` checks they are whole.
- **Chile is config, in `modules/cl/`**, the same three files. Its codes are
  Wikipedia's NATO placements (Chile is not in NATO); every row is a row of
  the statute's pay tables (DFL 1 of 1997, arts. 170 and 171), which is the
  real source of its equivalences. Names are Spanish as the services write
  them (accents and ordinals: `Teniente 1°`), so the abbreviations do the
  fitting on small cards. Its badges use seven kinds of their own
  (`star-lace`, `star-buttons`, `chevron-stack`, `braid-board`,
  `plaited-board`, `scalloped-board`, `star-bars`), all five-pointed stars.
- **New Zealand is config, in `modules/nz/`**: 15 rows, so its faces run A,
  2 to 12, J, Q, K, and its Kings are three-star. Nothing may assume 18 rows
  or a four-star King: words about the top card come from the module's
  `words.top` (and `rankExamples(n).topShort`, "three-star"). Its module's
  `crown: "st-edward"` makes `Board` draw every crown as the St Edward's
  (`CrownStyleContext` in `src/insignia/parts.tsx`); others default to the
  Tudor. Build a nation's pool in parallel: one `POOL_NATION=<n>
  POOL_OUT=<file> node node_modules/.cache/deal-pool.mjs <setup>` per setup
  (bundle once with `npm run pool:build` or esbuild), then merge the six.
- A rank's insignia, name or equivalence changes only with a source. Record it
  in the nation's `modules/<id>/research.md`.
- Codes are the ADF's own (E-2 … O-10). Same code means equivalent rank. The
  deck uses 16 of them (`DECK_CODES`); changing the rows changes the game, so
  bump `deckVersion`, re-record the golden games, and re-run the win-rate
  measurement in `docs/design.md`.
- Crowns are the Tudor Crown (from August 2025).
- The SVG parts use plain fill attributes, no `<style>` and no ids, so many
  boards can share a page.

## Hot shared files

`modules/au/*.json`, `src/game/engine.ts`, `src/index.css`, `shared/schema.ts`,
`package.json`, `docs/changelog.md`. Keep edits additive where you can.
Devlog entries are fragments in `docs/devlog/` (see its README), never direct
edits to `docs/devlog.md`'s Done section.

## Front-end guidance

Before writing HTML, CSS or client JS, grep
`.claude/skills/modern-web-guidance/guides/INDEX.md`, read the matching guide,
and name the guide ids in the devlog fragment. Baseline Widely Available is free
to use; newer features are progressive enhancement behind `@supports`. Never run
the upstream `npx modern-web-guidance@latest` CLI.

## Gotchas

- Mantine `Tooltip` gives no accessible name: icon-only buttons carry
  `aria-label` (see `ToolButton` in `App.tsx`).
- Mantine `SegmentedControl` is a `radiogroup`; give it `aria-label` so tests
  can target the right one ("Standard" appears in two of them).
- Mantine modals fade in: wait ~350 ms before a screenshot or you photograph the
  table through a half-transparent dialog.
- The table renders nothing until `useElementSize` has measured it, or every
  card animates in from a guessed layout on first paint.
- Stock cards are not in the DOM (the stock is one face-down slot), so count
  table cards plus the stock number when checking a deal.
- **The Worker entry module exports only its default.** Every named export of
  `worker/index.ts` is taken as an entrypoint, so `export const X` kills the
  Worker at start-up while tsc, the bundler and vitest all pass it.
  `worker/entry.test.ts` pins it.
- A `disabled` Mantine Button paints grey whatever its colour, which hid the
  rank test's green answer and red pick. Lock answered options with
  `aria-disabled` and no `onClick` instead; `e2e.mjs` compares the colours.
- Mantine's searchable `Select` is not a `textbox`: target it with
  `getByLabel(name, { exact: true }).first()`.
- `vite preview` inherits `server.proxy`, so `/api/*` goes to port 8787 there
  too; with no Worker running the browser logs 502s.
- **Never read `currentNation()` at module load.** The address is routed to
  a nation after the modules import, so a top-level `const NATION =
  currentNation()` is always Australia: `/uk` once dealt Australian cards.
  Read it at render or inside the function.
- Each nation has its own ranked pool (`worker/deal-pool.json`, `worker/deal-pool.<id>.json`): rebuild with `POOL_NATION=<id> npm run pool:build` after a deck change.
- `/api/me` answers `null` with a 200 when signed out, so a visitor's console
  carries no red 401. The drive fails on any console error.
