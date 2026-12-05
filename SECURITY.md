# Security

Insignia is a public repo with live sign-in, ranked results and certificates
at insignia.amhazing.com, so we want to hear about any weakness.

## Reporting a problem

Please report it privately through GitHub: the repo's **Security** tab →
**Report a vulnerability**. Please don't open a public issue for a security
problem. Do tell us what you found, how to reproduce it, and what it could
affect. We aim to reply within a week.

Please only test against a copy you run yourself (`wrangler dev`, see
`CLAUDE.md`), never against the live site or other players' accounts.

## What's in scope

- The Worker (`worker/`): sign-in, sessions, the profile and leaderboard API,
  rank tests and certificates.
- The ranked-play check: a win is accepted only by replaying its move log on
  the server (`src/game/replay.ts`). A way to rank a game that wasn't won
  fairly counts.
- Anything that exposes another player's data.

A forged client leaving its own mistakes out of a move log is a known limit,
written up in `docs/plan-nations-engine.md`. It isn't a new finding.

## What the repo holds

No secrets. Deployed secrets live in the Workers (`wrangler secret put`), and
`.dev.vars.example` carries only a placeholder for local development. The
Google client ID and the D1 database ids in `wrangler.jsonc` are public
identifiers. On their own, they give no access.
