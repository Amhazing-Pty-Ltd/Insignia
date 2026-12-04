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

### Deploy steps

- Dev is deployed by hand (`npm run deploy:dev`), live at
  `insignia-dev.amhazing.com` since 20261204. Workers Builds is not connected,
  so pushing `dev` or `main` deploys nothing yet.
- At the first ff to `main`:
  1. Run the deploy-time gate (`git fetch origin dev && git merge-base
     --is-ancestor origin/dev HEAD`), then `npm run deploy:production`
     (attaches `insignia.amhazing.com`). The session classifier has blocked
     production deploys before; if it does, Harry runs it.
  2. Check `https://insignia.amhazing.com/api/health` answers
     `"env":"production"` and the bundle carries the `main` sha.
  3. Add Insignia to dash's `shared/monitors.ts` (Apps section):
     `{ id: "insignia.amhazing.com", name: "Insignia", url: "https://insignia.amhazing.com/", expect: ["<title>Insignia", 'id="root"'] },`
