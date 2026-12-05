-- Mistakes: moves a player tried that the rules refused (docs/plan-nations-engine.md,
-- "Mistakes as a metric"). The Worker replays the log and checks every
-- recorded mistake really was refused, then stores the higher of that count
-- and the player's own (an undo takes moves, and their mistakes, out of the log).
--
-- Null on wins recorded before this column existed: those never count as clean.
-- Safe under the v0.1 code, which neither reads nor writes it.
-- Apply BEFORE the ff: wrangler d1 migrations apply insignia --remote --env production
alter table run add column mistakes integer;

-- The clean-wins board: no hints and no mistakes, by deal size.
create index if not exists run_clean on run (columns, status, mistakes, hints, duration_ms);
