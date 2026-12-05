- 20261205 @1500 — Menu → left drawer, messages → toast, and put-down
  (Harry's asks: more room for play; unselect without a false mistake).
  The header now holds Burger, bulb + "Insignia", moves/clock, Undo, Hint;
  everything else (New game, Rank guide, Ranked play, How to play, Settings,
  and Finish when offered) is in a Mantine Drawer on SpellRR's pattern
  (`Shell.tsx`), version + build at its foot, padded clear of the dev
  ribbon. The 38-px phone toolbar squeeze was dropped unshipped.
  Messages are `src/ui/Toast.tsx`: popover="manual" where supported (top
  layer, no light dismiss), a fixed box otherwise; an always-present sr-only
  `role="status"` live region carries the text; close button; auto-clear
  after 4–12 s by length and tone; hidden while any dialog or the drawer is
  open; taps on its text fall through to the card underneath
  (`pointer-events:none` on the box, `auto` on its buttons). Gotcha: in
  landscape the bottom toast covered the exact card a hint named, so on
  short screens it sits in the header's empty middle instead; shots asserts
  it covers no card there. Gotcha 2: choosing a drawer item unmounted the
  focused NavLink, so a dialog closed back to `<body>`; the item now focuses
  the Burger first, and focus returns there. Put-down: tap the bare felt or
  Escape (ignored while a dialog is open). shots and e2e open items through
  the drawer (`menuItem`, which waits for the drawer to detach, or two
  dialogs match). Verified: lint, 70 unit tests, shots (all three views,
  new toast/menu/header checks), e2e desktop and phone.
  Guides: persistent-toast-notifications, light-dismiss-a-dialog,
  platform-controls-dismiss-dialog.
