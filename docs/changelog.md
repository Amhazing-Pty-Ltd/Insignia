# Changelog

All notable changes to Insignia. Format:
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), newest first.

## [Unreleased]

### Added

- Solitaire with ADF rank boards: three suits (Navy, Army, Air Force) of 13
  cards, Ace (E-5) to King (O-10), columns built down in alternating services,
  service piles built up from the Ace.
- Every ADF rank from E-2 to O-10 with its code, abbreviation, insignia drawing
  and a description in words, Tudor Crown throughout.
- Three label modes (Training, Standard, Insignia only) and three deal sizes
  (Recruit 5 columns, Standard 6, Veteran 7).
- Undo, hints that explain themselves, double-tap to auto-move, auto-finish.
- Rank guide: ranks in the deck, all ranks, and all 39 cards as they look in
  play.
- Saved game, settings and a won/played record on the device (IndexedDB).
- Installable PWA with offline play and Amhazing icons.
- Cloudflare Worker serving the app, with `/api/health`, and two environments:
  `insignia-dev.amhazing.com` and `insignia.amhazing.com`.
- Browser harness (`npm run shots`) checking the built app at desktop, phone
  portrait and phone landscape, with screenshots.
- Every rank abbreviation fits its card at 46 to 108 px wide; the browser
  harness measures all 39.
- Rank board setting: Vertical (the default, the board as it is worn) or
  Horizontal (on its side). The harness checks every board stays inside the
  visible part of a covered card in both.
- The rank guide shows the Air Force women's forms with their abbreviations
  (ACW, LACW).
- Accounts (optional): Google sign-in on Better Auth with a Cloudflare D1
  database in Oceania. The game never needs one. Signing out, deleting the
  account (everything goes, certificate links included) and a privacy page.
- Ranked play while signed in and online: the server deals the game, times it
  from the deal and replays the moves before recording a win. Wins under
  250 ms a move are kept but never shown.
- International leaderboard for each deal size: each player's best verified
  time, filtered by country and by insignia-only games, with your own place
  shown when you are outside the top 50.
- Rank equivalency tests (deck ranks, and all ranks from the badge alone): 20
  questions, 30 seconds each, marked by the server, with the right answer and
  why after each one. A pass (18 of 20) earns a certificate with a shareable,
  unlisted link.
- End-to-end browser drive (`npm run e2e`) against `wrangler dev`: signs up,
  wins a ranked deal by clicking the cards, checks the leaderboard, passes a
  test, opens the certificate and deletes the account.

### Fixed

- The Navy's Admiral is abbreviated ADML, not ADM. A unit test now pins all
  54 abbreviations to the services' official lists.

### Deploy steps

- Both environments are live since 20261204 and deployed by hand: Workers
  Builds is not connected, so pushing `dev` or `main` deploys nothing.
- **Every ff to `main`:** fast-forward (`git push origin origin/dev:main`),
  run the deploy-time gate (`git fetch origin dev && git merge-base
  --is-ancestor origin/dev HEAD`, with HEAD at `origin/main` and a clean
  tree), then `npm run deploy:production` as a bare command. Check
  `https://insignia.amhazing.com/api/health` answers `"env":"production"` and
  the bundle carries the `main` sha, then run `npm run shots` against it.
- Uptime monitor entry added to dash's `shared/monitors.ts` (dash `dev`
  1801543); it reaches dash production on dash's next ff.
- **Accounts, before the next ff** (each step once, in this order):
  1. `npx wrangler d1 migrations apply insignia --remote --env production`
     (0001 auth, 0002 Insignia), then `migrations list` to confirm.
  2. `BETTER_AUTH_SECRET` for production: generate into a file, check it is
     non-empty, `npx wrangler secret put BETTER_AUTH_SECRET --env production`
     from that file, delete the file. Never pipe straight into `secret put`.
  3. Google: the client ID is already in both `vars` blocks of
     `wrangler.jsonc`. Set `GOOGLE_CLIENT_SECRET` as a secret in both
     environments (`npx wrangler secret put GOOGLE_CLIENT_SECRET`, then again
     with `--env production`). Until then health says `"google":false`
     and the app says sign-in is not switched on.
  4. After the deploy, `/api/health` should say `"accounts":true`.
