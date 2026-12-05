- 20261205 @1030 — Plan for v0.2 onwards in `docs/plan-nations-engine.md`
  (proposed, awaiting Harry's decisions). The plan covers:
  - the engine extracted with no nation data;
  - each deck as a drop-in, config-first module (`modules/<id>/`:
    module.json, cards.csv, SVG art, research.md), discovered at build time,
    on the WordPress-plugin model Harry described;
  - `/au`, `/uk`, `/ca` URLs with a default nation;
  - advanced rules, never ranked;
  - mistakes as a metric: refused moves are logged as `t:'x'` actions and
    replay-verified, and the leaderboard shows them but ranks on time,
    because a client can omit them;
  - phases v0.2 to v0.6, UK before Canada.
  Found on the way: `run` has no deck version, so 39-card and 45-card wins
  share the leaderboard. Migration 0003 fixes it. Determinism gate: record
  about 20 AU games before the refactor, and they must replay identically
  after it.
