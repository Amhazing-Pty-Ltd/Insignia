- 20261205 @1830 — v0.2 slice: nation addresses. `/au` is the Australian
  game; `routeNation()` runs in `main.tsx` after persistence loads (it needs
  the stored default) and before React renders, using `replaceState` so the
  back button never bounces through `/`. Unknown first segments fall back to
  the default rather than 404, because the Worker's SPA fallback serves
  index.html for any path and a typo should still open a game. Query and
  hash survive the rewrite (Google sign-in returns to `/?signed-in=1`).
  Settings → Nation is a one-option SegmentedControl for now. Saved game key
  per nation, with AU on the legacy `game` key. Verified: lint, 76 unit tests
  (new `nationInPath` tests), shots (bare address → /au on all three views;
  `/zz?x=1` → `/au?x=1`), e2e against wrangler dev; looked at Settings on
  the phone. Guides: none needed (no new HTML/CSS pattern).
