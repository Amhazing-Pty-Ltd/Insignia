- 20261204 @1600 — Accounts, ranked play, an international leaderboard and
  rank equivalency tests with certificates (Harry's ask). Better Auth 1.7.12
  on D1 (region OC), the dash pattern, Google only once deployed; a local
  password sign-in (`DEV_PASSWORD_LOGIN=1`) exists for `wrangler dev` and
  the browser drive and is never set in a deployed environment.
  Decisions: the server deals every ranked game (crypto seed) and times it
  from the deal, and the client sends an action log the Worker replays with
  the same pure engine, so a time cannot be typed in. Wins under 250 ms a
  move are kept and flagged, never shown (the hint bot posted 39 ms). Boards
  rank each player's best per deal size, by the most helpful card mode used.
  Tests keep the answer key on the server; the browser sees the badge and
  service, never the rank id, and a timed-out question is sent as `null` so
  a dummy answer in the grace window cannot score. Pass mark 18 of 20.
  Certificates are a 128-bit random link, noindex/no-store, 404 when
  unknown, no Defence branding and a not-a-qualification line. Deleting an
  account clears Insignia's rows first (D1 enforces the foreign keys).
  Found by looking and driving, not by tests: a named export from the Worker
  entry (`export const MIN_MS_PER_MOVE`) killed the Worker at start-up with
  every gate green (now `worker/entry.test.ts`); `disabled` greyed the test's
  green/red feedback (now a colour check in `e2e.mjs`); the certificate
  row's copy button sat mid-row; "Google not switched on" was a green alert;
  signed-out visitors logged two 401s from `/api/me` (now `null`, 200).
  `npm run shots` stubs the API as a server with accounts off, so it needs
  no Worker. Guides read: `css-layout`, `copy-button`.
  Next: Harry creates the Google OAuth client; production needs the
  changelog's "Accounts, before the next ff" steps before the ff.
