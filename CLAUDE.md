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

## Current state (20261204)

- **Both environments are live**, deployed by hand from the session (bare
  commands with the environment's Cloudflare token): dev at
  `insignia-dev.amhazing.com` (`npm run deploy:dev`) and production at
  `insignia.amhazing.com` (`npm run deploy:production`, first ff 20261204,
  sha e4a2972). Workers Builds is **not** connected, so a push deploys
  nothing: redeploy dev by hand after landing, and production by hand after
  each ff, both behind the ancestry gate. The steps are in
  `docs/changelog.md` → Deploy steps.
- GitHub's default branch is `dev`. A stray `d-v` branch (the old `main`,
  2405f39, renamed in Settings) is left for Harry to delete; it holds nothing
  that `main` lacks.
- Uptime: dash's `shared/monitors.ts` carries the production entry (dash
  `dev` 1801543); it watches once dash is ff'd.

## Stack (SpellRR pattern)

Vite + React 19 + TypeScript, Mantine 9, Tabler icons, TinyBase MergeableStore
persisted to IndexedDB, vite-plugin-pwa (autoUpdate), and a Hono Worker serving
the static assets with `/api/*` run Worker-first. No auth, D1 or sync yet: the
store is a MergeableStore so sync can be added without a data migration.

| Path | What |
|---|---|
| `shared/schema.ts` | settings, label modes, deal sizes, game record type |
| `src/data/ranks.ts` | every ADF rank, its code, insignia spec and description |
| `src/data/deck.ts` | the 13 codes in the deck and the 39 cards |
| `src/insignia/` | SVG insignia renderer (`Board`, full and sideways strip) |
| `src/game/engine.ts` | pure game rules, hints, auto-finish (unit tested) |
| `src/game/useGame.ts` | game controller hook: undo, selection, timer, saving |
| `src/lib/progress.ts` | every store read and write (settings, saved game, stats) |
| `src/ui/` | table, card, rank guide, settings, how to play |
| `worker/index.ts` | Hono: `/api/health`, 404 for other `/api/*` |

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

Stop servers with `fuser -k <port>/tcp`, never `pkill -f`.

## Rank data rules

- A rank's insignia, name or equivalence changes only with a source. Record it
  in `docs/rank-research.md` and in the header comment of `src/data/ranks.ts`.
- Codes are the ADF's own (E-2 … O-10). Same code means equivalent rank. The
  deck uses 13 of them (`DECK_CODES`); changing that list changes the game, so
  re-run the win-rate measurement in `docs/design.md`.
- Crowns are the Tudor Crown (from August 2025).
- The SVG parts use plain fill attributes, no `<style>` and no ids, so many
  boards can share a page.

## Hot shared files

`src/data/ranks.ts`, `src/game/engine.ts`, `src/index.css`, `shared/schema.ts`,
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
