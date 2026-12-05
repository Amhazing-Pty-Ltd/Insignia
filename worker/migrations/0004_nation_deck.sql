-- Which nation, deck and rules a row belongs to (docs/plan-nations-engine.md,
-- v0.2: "one board per nation" and "leaderboard filters on deck version").
--
-- Every existing row is Australian, standard rules, deck 2. Deck 2 (the
-- 45-card deck, a46a5eb) went to production at 2026-12-05 03:40 UTC and the
-- earliest won run was issued at 03:44 UTC, so no recorded win is from the
-- 39-card deck (checked against production before writing this).
--
-- Safe under the code still serving: it neither reads nor writes these
-- columns, and the defaults are what it would have written.
-- Apply BEFORE the ff: wrangler d1 migrations apply insignia --remote --env production
alter table run add column nation text not null default 'au';
alter table run add column deck integer not null default 2;
alter table run add column rules text not null default 'standard';
alter table profile add column nation text not null default 'au';
alter table rank_test add column nation text not null default 'au';
alter table certificate add column nation text not null default 'au';

-- The boards now key on nation and deck first.
create index if not exists run_board_nation on run (nation, deck, columns, status, duration_ms);
