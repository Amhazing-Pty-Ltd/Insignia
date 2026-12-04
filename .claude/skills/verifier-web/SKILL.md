---
name: verifier-web
description: >-
  Browser verification for Insignia: build, serve the production bundle with
  `vite preview`, run the Playwright harness (`npm run shots`) and look at the
  screenshots. Use when verifying a change, confirming a fix, or capturing
  evidence for the table, cards, rank guide or settings. (The built-in
  `/verify` skill auto-discovers this.)
---

# verifier-web: how we verify Insignia changes

1. `npm run lint && npm test && npm run build`, all clean.
2. Serve on a fresh port: `nohup npx vite preview --port <PORT> --strictPort > /tmp/pv.log 2>&1 &`
   and poll `curl -s -o /dev/null -w "%{http_code}" http://localhost:<PORT>/` for 200.
3. `BASE=http://localhost:<PORT> npm run shots`. It loads Playwright from the
   container's global install, checks the deal, stock, undo, hint, label modes
   and reload persistence at desktop (1280×800), phone portrait (390×844) and
   phone landscape (844×390), and fails on any page error.
4. **Open the PNGs in `shots/` and look at them.** The checks cannot see layout.
   For insignia changes, read `shots/sheet-all-ranks.png` and
   `shots/sheet-cards.png` (tall; crop into pieces to view).
5. Stop the server with `fuser -k <PORT>/tcp`, never `pkill -f`.

Report PASS/FAIL with what you saw, and surface the screenshots that matter.

## Gotchas

- Mantine modals fade in: the harness waits ~350 ms before each shot.
- Stock cards are not in the DOM; a deal is table cards plus the stock count.
- `getByText('Standard')` matches two segmented controls: scope to
  `getByRole('radiogroup', { name: 'Cards show' })`.
- The `/api/*` routes need the Worker: use `npx wrangler dev` for those.
