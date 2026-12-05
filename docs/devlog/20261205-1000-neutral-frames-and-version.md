- 20261205 @1000 — Cards now wear a neutral `--frame` (#cfc9b6) border with
  the service colour (`--svc`, set per card) as a top band. The RAAF's light
  blue frame read as a rank stripe under a FLGOFF's pale-blue lace; Harry
  chose this over a deeper RAAF blue or a neutral frame on RAAF only (all
  three were mocked up on the card sheet). The band is thinner on compact
  cards and the compact index 0.25cw tall, because the thicker top border
  pushed covered four-star boards up to 2 px past the peek at 46 and 75 px
  (the shots fit check caught it, and now prints the overflow in px). New
  shots check: one neutral colour on every card's sides and foot, at least
  two top colours. Foundation slots and the rank test's side bar keep the
  service colour (neither sits under a lace).
  Version numbers: `shared/version.ts` `APP_VERSION = '0.1.0'`, pinned to
  package.json by `worker/version.test.ts`; shown in Settings, on the dev
  ribbon (now `nowrap`, it wrapped on a phone) and in `/api/health`. The
  release itself waits for Harry's "cut". Guides: none consulted (no new
  HTML patterns, border colours only).
