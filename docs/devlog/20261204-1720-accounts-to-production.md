- 20261204 @1720 — ff c31befc to `main`, accounts to production. Before the
  ff: production D1 migrations 0001 and 0002 applied (`migrations list` then
  clean), `BETTER_AUTH_SECRET` put from a umask-077 scratch file and shredded.
  Harry had set `GOOGLE_CLIENT_SECRET` in both environments. After the
  deploy: health `"accounts":true,"google":true`, `/api/me` 200 null, the
  leaderboard 200, the Google sign-in URL carries the production callback,
  `npm run shots` passed against production, and a browser load showed no
  console errors. Harry deleted `d-v` and the session branch; the remote now
  holds only `dev` and `main`. Next: Harry signs in with Google on production
  to prove the round trip end to end (the session cannot complete a Google
  consent screen).
