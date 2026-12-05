-- Single-service leaderboards (Harry, 20261206): a ranked game records what it
-- was played with, 'tri' (the three services) or one service ('navy', 'army',
-- 'raaf') in the four playing-card suits. Each is its own set of boards.
--
-- Every existing row is a tri-service game, which the default says. Safe under
-- the code still serving: it neither reads nor writes the column, and the
-- default is what it would have written.
-- Apply BEFORE the ff: wrangler d1 migrations apply insignia --remote --env production
alter table run add column play text not null default 'tri';

create index if not exists run_board_play on run (nation, deck, play, columns, status, duration_ms);
