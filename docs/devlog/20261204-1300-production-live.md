- 20261204 @1300 — First ff: `main` fast-forwarded to e4a2972 and deployed
  by hand to production (`insignia.amhazing.com`, Worker `insignia`, version
  cdf7702a). Health answers `"env":"production"`, the bundle carries the sha,
  and `npm run shots` against production passed 25 of 25. Gotcha: the remote
  had no `main` at ff time. It had been renamed to `d-v` in GitHub Settings
  (alongside the default-branch flip to `dev`), so `git push origin
  origin/dev:main` failed with "couldn't find remote ref main". Pushing to
  `refs/heads/main` recreated it at the dev tip, which is exactly the ff
  result because the old main (2405f39) is an ancestor. `d-v` is left for
  Harry. Uptime: dash monitor entry landed on dash `dev` (1801543), proved
  with dash's own `checkTarget` against production first.
