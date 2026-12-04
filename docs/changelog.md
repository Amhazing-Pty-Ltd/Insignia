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

### Deploy steps

- First deploy is manual: `npx wrangler deploy` (dev) and, when Harry says ff,
  `npx wrangler deploy --env production`. Both attach their custom domain on
  deploy.
