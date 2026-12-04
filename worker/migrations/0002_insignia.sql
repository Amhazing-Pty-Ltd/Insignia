-- Insignia's own tables: profiles, ranked games, rank tests, certificates.
-- Apply: wrangler d1 migrations apply insignia-dev --local | --remote
--        wrangler d1 migrations apply insignia --remote --env production
--
-- Every table keys off the Better Auth user. D1 enforces foreign keys, so
-- deleting an account deletes these rows first (worker/auth.ts beforeDelete).
-- Times are milliseconds since the epoch (integer), measured by the Worker.

-- What the player chooses to show the world. A player with no profile row,
-- or with on_leaderboard = 0, never appears on a leaderboard.
create table if not exists profile (
  user_id text primary key not null references "user" ("id"),
  display_name text not null,
  country text,                       -- ISO 3166-1 alpha-2, or null
  on_leaderboard integer not null default 1,
  created_at integer not null,
  updated_at integer not null
);

-- A ranked game. The Worker chooses the seed and stamps issued_at; a win is
-- accepted only by replaying the submitted move log (src/game/replay.ts), and
-- its time is finished_at - issued_at, so the clock is the server's.
create table if not exists run (
  id text primary key not null,
  user_id text not null references "user" ("id"),
  seed integer not null,
  columns integer not null,
  issued_at integer not null,
  status text not null default 'open', -- open | won
  finished_at integer,
  duration_ms integer,
  moves integer,
  hints integer,
  label_mode text,                     -- the most assisted card mode used in the game
  -- 1 when the win came faster than hands can move (under 250 ms a move on
  -- average): a script, not a player. Kept, but never shown on a leaderboard.
  too_fast integer not null default 0
);
create index if not exists run_board on run (columns, status, duration_ms);
create index if not exists run_user on run (user_id, issued_at);

-- A rank equivalency test. The question set and its answers stay here; the
-- browser only ever sees one question at a time (src/quiz/quiz.ts viewOf).
create table if not exists rank_test (
  id text primary key not null,
  user_id text not null references "user" ("id"),
  level text not null,                 -- deck | all
  questions text not null,             -- JSON QuestionKey[], answers included
  answers text not null default '[]',  -- JSON [{ choice, correct, ms }]
  current integer not null default 0,  -- index of the question being asked
  question_at integer,                 -- when the current question was shown; null between questions
  started_at integer not null,
  finished_at integer,
  score integer,
  status text not null default 'open'  -- open | done
);
create index if not exists rank_test_user on rank_test (user_id, started_at);

-- A certificate for a passed test. The token is the public verify link's
-- secret (128 random bits); an unknown token is a 404.
create table if not exists certificate (
  token text primary key not null,
  user_id text not null references "user" ("id"),
  test_id text not null unique references rank_test (id),
  level text not null,
  name text not null,                  -- the name the player chose to print
  score integer not null,
  total integer not null,
  issued_at integer not null
);
create index if not exists certificate_user on certificate (user_id);
