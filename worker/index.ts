// Insignia Worker: static assets serve the PWA; this handles /api/* and the
// public certificate pages (run_worker_first in wrangler.jsonc).
//
//   /api/health                 what this server can do (uptime target)
//   /api/auth/*                 Better Auth (Google; email+password only in local dev)
//   /api/me, /api/profile       the signed-in player and what they show the world
//   /api/runs                   ranked deals, and wins checked by replaying the moves
//   /api/leaderboard            public best times by deal size, country, card mode, and clean wins
//   /api/tests                  the rank equivalency test, one timed question at a time
//   /certificate/<token>        a certificate's public page
//
// The game itself never needs the server: it plays offline on the device.
// Everything here is for players who sign in.

import { Hono, type Context } from 'hono'
import { APP_VERSION } from '../shared/version'
import { createMiddleware } from 'hono/factory'
import type { AnswerResult, BestTime, BoardSort, CertificateIssued, CertificateSummary, Health, LeaderRow, Leaderboard, Me, RunIssued, RunResult, TestStarted } from '../shared/api'
import { cleanCertificateName, cleanDisplayName, isCountry } from '../shared/people'
import { boardLevel, isBoardLevel, isNation, isPlayOf, levelName, playsFor, playName, rankedColumns, type BoardLevel, type LabelMode, type Nation, type Play } from '../shared/schema'
import { BOARD_LEVEL_SQL } from './boards'
import { nationDeck } from '../src/data/deck'
import { replay } from '../src/game/replay'
import { gameEngine } from '../src/game/engine'
import { pickWinnableDeal } from '../engine/solver'
import DEAL_POOL from './deal-pool.json'
import DEAL_POOL_UK from './deal-pool.uk.json'
import DEAL_POOL_CL from './deal-pool.cl.json'
import DEAL_POOL_NZ from './deal-pool.nz.json'
import { dealFromPool, type DealPool } from './pool'
import { STANDARD_RULES } from '../engine/types'
import { LEVELS, explain, isLevel, levelInfo, makeTest, viewOf, type Level, type QuestionKey } from '../src/quiz/quiz'
import { accountsReady, createAuth, googleReady } from './auth'
import { CERTIFICATE_HEADERS, renderCertificate, renderNotFound, type CertificateRow } from './certificate'
import type { Env } from './env'

type User = { id: string; name: string; email: string; image?: string | null }
type Ctx = Context<{ Bindings: Env; Variables: { user: User } }>

const app = new Hono<{ Bindings: Env; Variables: { user: User } }>()

const LABEL_MODES: LabelMode[] = ['full', 'abbr', 'insignia']
const BOARD_SORTS: BoardSort[] = ['time', 'moves', 'mistakes']
const BOARD_SIZE = 50
/** The deck each nation deals now. A ranked win counts only on its own deck's boards. */
const DECKS: Record<Nation, number> = { au: nationDeck('au').version, uk: nationDeck('uk').version, cl: nationDeck('cl').version, nz: nationDeck('nz').version }
/** Each nation's pool of proved ranked deals (worker/pool.ts). */
const POOLS: Partial<Record<Nation, DealPool>> = { au: DEAL_POOL as unknown as DealPool, uk: DEAL_POOL_UK as unknown as DealPool, cl: DEAL_POOL_CL as unknown as DealPool, nz: DEAL_POOL_NZ as unknown as DealPool }
/** The only rules a ranked game is played under (engine STANDARD_RULES). */
const RANKED_RULES = 'standard'
/** The nation a request names, or Australia (the v0.1 app names none). */
const nationOf = (v: unknown): Nation => (isNation(v) ? v : 'au')
/**
 * What a request plays with in a nation: all its services when it names none
 * (the app before single-service boards), null when it names a play the
 * nation does not have (another nation's service, or nonsense).
 */
const playOf = (v: unknown, nation: Nation): Play | null => (v === undefined || v === null || v === '' ? 'tri' : isPlayOf(nation, v) ? v : null)
const noSuchPlay = (nation: Nation): string => `Choose one of ${playsFor(nation).map((p) => p.label).join(', ')}.`
const sizesText = (play: Play, nation: Nation): string =>
  `Deal ${rankedColumns(play, nation).join(', ').replace(/, (\d+)$/, ' or $1')} columns for a ${playName(play, nation)} ranked game.`
/** Seconds of network allowance on top of each question's visible time. */
const GRACE_SECONDS = 5
const DAY = 24 * 60 * 60 * 1000
/** A win averaging under this per move was played by a script: kept, never shown on a board. */
const MIN_MS_PER_MOVE = 250

function base64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
/** 16 bytes = 128 random bits, 22 characters. */
const randomToken = (bytes = 16) => base64url(crypto.getRandomValues(new Uint8Array(bytes)))
const randomSeed = () => crypto.getRandomValues(new Uint32Array(1))[0] & 0x7fffffff

async function body(c: Ctx): Promise<Record<string, unknown>> {
  try {
    const b = await c.req.json()
    return b && typeof b === 'object' ? (b as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

// ── Health ───────────────────────────────────────────────────────────────

app.get('/api/health', (c) =>
  c.json<Health>({
    ok: true,
    app: 'insignia',
    version: APP_VERSION,
    env: c.env.APP_ENV,
    accounts: accountsReady(c.env),
    google: accountsReady(c.env) && googleReady(c.env),
    passwordLogin: accountsReady(c.env) && c.env.DEV_PASSWORD_LOGIN === '1',
  }),
)

// ── Auth ─────────────────────────────────────────────────────────────────

const notReady = (c: Ctx): Response => c.json({ error: 'Accounts are not switched on for this server yet.' }, 503)

app.on(['GET', 'POST'], '/api/auth/*', async (c): Promise<Response> => (accountsReady(c.env) ? createAuth(c.env).handler(c.req.raw) : notReady(c)))

async function sessionUser(c: Ctx): Promise<User | null> {
  if (!accountsReady(c.env)) return null
  const session = await createAuth(c.env).api.getSession({ headers: c.req.raw.headers })
  return (session?.user as User | undefined) ?? null
}

const signedIn = createMiddleware<{ Bindings: Env; Variables: { user: User } }>(async (c, next) => {
  if (!accountsReady(c.env)) return notReady(c)
  const user = await sessionUser(c)
  if (!user) return c.json({ error: 'Sign in first.' }, 401)
  c.set('user', user)
  await next()
})

for (const path of ['/api/profile', '/api/runs', '/api/runs/*', '/api/tests', '/api/tests/*']) app.use(path, signedIn)

// ── The player ───────────────────────────────────────────────────────────

// Signed out is the ordinary case, not an error: answer null with a 200, so every
// visitor's console does not carry a red 401 from loading the page.
app.get('/api/me', async (c) => {
  if (!accountsReady(c.env)) return notReady(c)
  const user = await sessionUser(c)
  if (!user) return c.json(null)
  const nation = nationOf(c.req.query('nation'))
  const db = c.env.DB!
  const [profile, wins, best, certs] = await db.batch([
    db.prepare('SELECT display_name, country, on_leaderboard FROM profile WHERE user_id = ?').bind(user.id),
    // The record is this nation's: a UK win says nothing about ADF rank (as on the device).
    db.prepare("SELECT COUNT(*) AS won FROM run WHERE user_id = ? AND nation = ? AND status = 'won' AND too_fast = 0").bind(user.id, nation),
    db
      .prepare(
        `SELECT r.play AS play, ${BOARD_LEVEL_SQL} AS level, r.columns AS columns, MIN(r.duration_ms) AS ms, r.moves AS moves FROM run r
         WHERE r.user_id = ? AND r.nation = ? AND r.deck = ? AND r.status = 'won' AND r.too_fast = 0
         GROUP BY r.play, level ORDER BY r.play = 'tri' DESC, r.play, level`,
      )
      .bind(user.id, nation, DECKS[nation]),
    db.prepare('SELECT token, level, name, score, total, issued_at, nation FROM certificate WHERE user_id = ? ORDER BY issued_at DESC').bind(user.id),
  ])
  const p = profile.results[0] as { display_name: string; country: string | null; on_leaderboard: number } | undefined
  const cf = (c.req.raw as { cf?: { country?: unknown } }).cf
  return c.json<Me>({
    user: { name: user.name, email: user.email, image: user.image ?? null },
    profile: p ? { displayName: p.display_name, country: p.country, onLeaderboard: p.on_leaderboard === 1 } : null,
    suggestedCountry: isCountry(cf?.country) ? (cf!.country as string) : null,
    record: { won: Number((wins.results[0] as { won: number }).won), best: best.results as unknown as BestTime[] },
    certificates: (certs.results as unknown as CertificateRow[]).map(
      (r): CertificateSummary => ({ token: r.token, level: r.level, title: LEVELS[r.level].title, name: r.name, score: r.score, total: r.total, issuedAt: r.issued_at, nation: nationOf(r.nation) }),
    ),
  })
})

app.put('/api/profile', async (c) => {
  const user = c.get('user')
  const b = await body(c)
  const displayName = cleanDisplayName(b.displayName)
  if (!displayName) return c.json({ error: 'That display name will not work. Use 2 to 30 letters, numbers and spaces, and no links.' }, 400)
  const country = b.country === null || b.country === '' || b.country === undefined ? null : isCountry(b.country) ? b.country : undefined
  if (country === undefined) return c.json({ error: 'Choose a country from the list.' }, 400)
  const onLeaderboard = b.onLeaderboard === false ? 0 : 1
  const t = Date.now()
  await c.env
    .DB!.prepare(
      `INSERT INTO profile (user_id, display_name, country, on_leaderboard, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (user_id) DO UPDATE SET display_name = excluded.display_name, country = excluded.country,
         on_leaderboard = excluded.on_leaderboard, updated_at = excluded.updated_at`,
    )
    .bind(user.id, displayName, country, onLeaderboard, t, t)
    .run()
  return c.json({ ok: true })
})

// ── Ranked games ─────────────────────────────────────────────────────────

app.post('/api/runs', async (c) => {
  const user = c.get('user')
  const b = await body(c)
  const columns = Number(b.columns)
  const nation = nationOf(b.nation)
  const play = playOf(b.play, nation)
  if (!play) return c.json({ error: noSuchPlay(nation) }, 400)
  if (!rankedColumns(play, nation).includes(columns)) return c.json({ error: sizesText(play, nation) }, 400)
  const db = c.env.DB!
  const t = Date.now()
  const recent = (await db.prepare('SELECT COUNT(*) AS n FROM run WHERE user_id = ? AND issued_at > ?').bind(user.id, t - DAY).first<{ n: number }>())!.n
  if (recent >= 500) return c.json({ error: 'That is a lot of deals for one day. Ranked games will be back tomorrow.' }, 429)
  // Only deals the solver has proved winnable, from the pool proved ahead of
  // time (no solver here). A pool built on another deck is skipped, and the
  // solver picks one live, as it did before the pool.
  const pick =
    dealFromPool(POOLS[nation], DECKS[nation], play, columns, () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32) ??
    pickWinnableDeal(gameEngine(play, STANDARD_RULES, nation), columns, randomSeed, { tries: 20 })
  const run: RunIssued = { id: randomToken(12), seed: pick.seed, columns, nation, deck: DECKS[nation], play, difficulty: pick.difficulty }
  await db
    .prepare('INSERT INTO run (id, user_id, seed, columns, issued_at, nation, deck, rules, play) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(run.id, user.id, run.seed, columns, t, nation, run.deck, RANKED_RULES, play)
    .run()
  return c.json(run)
})

/** What a board can be filtered and sorted by (GET /api/leaderboard). */
interface BoardFilter {
  nation: Nation
  /** The nation's deck version: wins on an older deck stay in D1 but off the boards. */
  deck: number
  /** Tri-service or one service: each has its own boards. */
  play: Play
  /** The level's board (BOARD_LEVEL_SQL). */
  level: BoardLevel
  country: string | null
  /** Only games whose most helpful card mode was this one. */
  mode: LabelMode | null
  clean: boolean
  sort: BoardSort
}

/** The run column each sort ranks on; ties go to the faster, then the earlier, win. */
const SORT_KEY: Record<BoardSort, string> = { time: 'r.duration_ms', moves: 'r.moves', mistakes: 'r.mistakes' }

/**
 * The leaderboard's best-per-player query and its parameters: each player's
 * best run under the sort (k), tie-broken by time and then by when it was won.
 */
function boardQuery(f: BoardFilter): { sql: string; params: unknown[] } {
  const where = ['r.nation = ?', 'r.deck = ?', 'r.play = ?', "r.rules = 'standard'", "r.status = 'won'", 'r.too_fast = 0', `${BOARD_LEVEL_SQL} = ?`, 'p.on_leaderboard = 1']
  const params: unknown[] = [f.nation, f.deck, f.play, f.level]
  if (f.country) {
    where.push('p.country = ?')
    params.push(f.country)
  }
  if (f.mode) {
    where.push('r.label_mode = ?')
    params.push(f.mode)
  }
  // Clean: no hints and no mistakes recorded. Wins from before mistakes were
  // counted (mistakes is null) never qualify, and never rank on mistakes.
  if (f.clean) where.push('r.hints = 0', 'r.mistakes = 0')
  if (f.sort === 'mistakes') where.push('r.mistakes IS NOT NULL')
  const key = SORT_KEY[f.sort]
  const sql = `SELECT user_id, name, country, k, ms, moves, label_mode, mistakes, hints, at FROM (
      SELECT r.user_id AS user_id, p.display_name AS name, p.country AS country, ${key} AS k, r.duration_ms AS ms,
        r.moves AS moves, r.label_mode AS label_mode, r.mistakes AS mistakes, r.hints AS hints, r.finished_at AS at,
        ROW_NUMBER() OVER (PARTITION BY r.user_id ORDER BY ${key}, r.duration_ms, r.finished_at) AS rn
      FROM run r JOIN profile p ON p.user_id = r.user_id
      WHERE ${where.join(' AND ')}
    ) WHERE rn = 1`
  return { sql, params }
}

type BoardRow = {
  user_id: string
  name: string
  country: string | null
  ms: number
  moves: number
  label_mode: LabelMode
  mistakes: number | null
  hints: number | null
  at: number
  /** The sort key. */
  k: number
  position?: number
}

function toLeaderRow(r: BoardRow, position: number, me: string | null): LeaderRow {
  return { position, name: r.name, country: r.country, ms: r.ms, moves: r.moves, labelMode: r.label_mode, mistakes: r.mistakes, hints: r.hints ?? 0, at: r.at, me: r.user_id === me }
}

async function positionOf(db: D1Database, userId: string, f: BoardFilter): Promise<BoardRow | null> {
  const { sql, params } = boardQuery(f)
  return db
    .prepare(
      `WITH best AS (${sql})
       SELECT b.*, (SELECT COUNT(*) FROM best o WHERE o.k < b.k OR (o.k = b.k AND (o.ms < b.ms OR (o.ms = b.ms AND o.at < b.at)))) + 1 AS position
       FROM best b WHERE b.user_id = ?`,
    )
    .bind(...params, userId)
    .first<BoardRow>()
}

app.post('/api/runs/:id', async (c) => {
  const user = c.get('user')
  const db = c.env.DB!
  const run = await db
    .prepare('SELECT seed, columns, issued_at, status, nation, deck, play FROM run WHERE id = ? AND user_id = ?')
    .bind(c.req.param('id'), user.id)
    .first<{ seed: number; columns: number; issued_at: number; status: string; nation: string; deck: number; play: string }>()
  if (!run) return c.json({ error: 'That ranked game was not found.' }, 404)
  if (run.status !== 'open') return c.json({ error: 'That game has already been recorded.' }, 409)
  // A deal issued before a deck change cannot be replayed on the new deck.
  if (!isNation(run.nation) || run.deck !== DECKS[run.nation]) return c.json({ error: 'That deal was from an older deck. Start a new ranked game.' }, 409)
  const nation: Nation = run.nation
  // Stored by POST /api/runs, so always the nation's own play.
  const play = playOf(run.play, nation) ?? 'tri'
  const b = await body(c)
  const labelMode = LABEL_MODES.includes(b.labelMode as LabelMode) ? (b.labelMode as LabelMode) : 'full'
  const hints = Number.isInteger(b.hints) && (b.hints as number) >= 0 ? Math.min(b.hints as number, 100000) : 0
  const result = replay(run.seed, run.columns, b.log, play, nation)
  if (!result.ok) return c.json({ error: `The game could not be checked: ${result.reason}` }, 422)
  if (!result.won) return c.json({ error: 'That game is not finished.' }, 422)
  // The log's mistakes are checked by the replay. The player may claim more
  // (an undo removes the moves after it from the log, mistakes included), and
  // a claim can only cost them, so the higher number stands.
  const claimed = Number.isInteger(b.mistakes) && (b.mistakes as number) >= 0 ? Math.min(b.mistakes as number, 100000) : 0
  const mistakes = Math.max(result.mistakes, claimed)
  const t = Date.now()
  const ms = t - run.issued_at
  const tooFast = ms < result.state.moves * MIN_MS_PER_MOVE
  // The board is the hardest level the deal and the labels used reach.
  const level = boardLevel(play, run.columns, labelMode, nation)
  const prev = await db
    .prepare(`SELECT MIN(r.duration_ms) AS ms FROM run r WHERE r.user_id = ? AND r.nation = ? AND r.deck = ? AND r.play = ? AND ${BOARD_LEVEL_SQL} = ? AND r.status = 'won' AND r.too_fast = 0`)
    .bind(user.id, nation, run.deck, play, level)
    .first<{ ms: number | null }>()
  const update = await db
    .prepare("UPDATE run SET status = 'won', finished_at = ?, duration_ms = ?, moves = ?, hints = ?, mistakes = ?, label_mode = ?, too_fast = ? WHERE id = ? AND status = 'open'")
    .bind(t, ms, result.state.moves, hints, mistakes, labelMode, tooFast ? 1 : 0, c.req.param('id'))
    .run()
  if (update.meta.changes !== 1) return c.json({ error: 'That game has already been recorded.' }, 409)
  if (tooFast) return c.json<RunResult>({ ms, moves: result.state.moves, position: null, personalBest: false, tooFast: true, mistakes, hints, level })
  const mine = await positionOf(db, user.id, { nation, deck: run.deck, play, level, country: null, mode: null, clean: false, sort: 'time' })
  return c.json<RunResult>({
    level,
    ms,
    moves: result.state.moves,
    position: mine?.position ?? null,
    personalBest: prev?.ms == null || ms < prev.ms,
    tooFast: false,
    mistakes,
    hints,
  })
})

app.get('/api/leaderboard', async (c) => {
  if (!c.env.DB) return notReady(c)
  const nation = nationOf(c.req.query('nation'))
  const play = playOf(c.req.query('play'), nation)
  if (!play) return c.json({ error: noSuchPlay(nation) }, 400)
  // ?level=2..5. An app from before level boards asks by columns instead:
  // its three sizes were Trained's, Standard's and Veteran's deals.
  const byColumns = rankedColumns(play, nation).indexOf(Number(c.req.query('columns'))) + 2
  const asked = c.req.query('level') ?? (c.req.query('columns') ? String(byColumns) : '3')
  const level: BoardLevel | null = isBoardLevel(Number(asked)) ? (Number(asked) as BoardLevel) : null
  if (level === null) return c.json({ error: `Choose a level: ${[2, 3, 4, 5].map((l) => levelName(l as BoardLevel)).join(', ')}.` }, 400)
  const country = isCountry(c.req.query('country')) ? c.req.query('country')! : null
  const modeParam = c.req.query('mode') ?? (c.req.query('insignia') === '1' ? 'insignia' : null) // insignia=1: the v0.1 app
  const mode = LABEL_MODES.includes(modeParam as LabelMode) ? (modeParam as LabelMode) : null
  const clean = c.req.query('clean') === '1'
  const sort: BoardSort = BOARD_SORTS.includes(c.req.query('sort') as BoardSort) ? (c.req.query('sort') as BoardSort) : 'time'
  const filter: BoardFilter = { nation, deck: DECKS[nation], play, level, country, mode, clean, sort }
  const db = c.env.DB
  const me = (await sessionUser(c))?.id ?? null
  const { sql, params } = boardQuery(filter)
  const rows = (await db.prepare(`${sql} ORDER BY k, ms, at LIMIT ${BOARD_SIZE}`).bind(...params).all<BoardRow>()).results
  let mine: LeaderRow | null = null
  if (me && !rows.some((r) => r.user_id === me)) {
    const row = await positionOf(db, me, filter)
    if (row) mine = toLeaderRow(row, row.position!, me)
  }
  c.header('Cache-Control', 'no-store')
  return c.json<Leaderboard>({ nation, deck: DECKS[nation], play, level, country, mode, clean, sort, rows: rows.map((r, i) => toLeaderRow(r, i + 1, me)), mine })
})

// ── The rank equivalency test ────────────────────────────────────────────

type TestRow = { level: Level; questions: string; answers: string; current: number; question_at: number | null; status: string; score: number | null; nation: Nation }

async function loadTest(c: Ctx): Promise<TestRow | null> {
  return c.env.DB!.prepare('SELECT level, questions, answers, current, question_at, status, score, nation FROM rank_test WHERE id = ? AND user_id = ?')
    .bind(c.req.param('id'), c.get('user').id)
    .first<TestRow>()
}

app.post('/api/tests', async (c) => {
  const user = c.get('user')
  const b = await body(c)
  const level = b.level
  if (!isLevel(level)) return c.json({ error: 'Choose a test level.' }, 400)
  const db = c.env.DB!
  const t = Date.now()
  const recent = (await db.prepare('SELECT COUNT(*) AS n FROM rank_test WHERE user_id = ? AND started_at > ?').bind(user.id, t - DAY).first<{ n: number }>())!.n
  if (recent >= 50) return c.json({ error: 'That is the most tests for one day. Try again tomorrow.' }, 429)
  const nation = nationOf(b.nation)
  const keys = makeTest(level, randomSeed(), nation)
  const id = randomToken(12)
  await db
    .prepare('INSERT INTO rank_test (id, user_id, level, questions, question_at, started_at, nation) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(id, user.id, level, JSON.stringify(keys), t, t, nation)
    .run()
  return c.json<TestStarted>({ id, info: levelInfo(level, nation), question: viewOf(level, keys, 0, nation) })
})

// The next question. Its clock starts now; asking again does not restart it.
app.post('/api/tests/:id/next', async (c) => {
  const test = await loadTest(c)
  if (!test) return c.json({ error: 'That test was not found.' }, 404)
  if (test.status !== 'open') return c.json({ error: 'That test is finished.' }, 409)
  if (test.question_at == null) {
    await c.env.DB!.prepare('UPDATE rank_test SET question_at = ? WHERE id = ? AND question_at IS NULL').bind(Date.now(), c.req.param('id')).run()
  }
  return c.json(viewOf(test.level, JSON.parse(test.questions) as QuestionKey[], test.current, nationOf(test.nation)))
})

app.post('/api/tests/:id/answer', async (c) => {
  const test = await loadTest(c)
  if (!test) return c.json({ error: 'That test was not found.' }, 404)
  if (test.status !== 'open') return c.json({ error: 'That test is finished.' }, 409)
  const b = await body(c)
  if (b.index !== test.current) return c.json({ error: 'That question has already been answered.' }, 409)
  if (test.question_at == null) return c.json({ error: 'Ask for the next question first.' }, 409)
  const keys = JSON.parse(test.questions) as QuestionKey[]
  const key = keys[test.current]
  // null = the time ran out with nothing chosen: wrong, and moves the test on.
  const choice = b.choice === null ? null : typeof b.choice === 'string' && key.options.includes(b.choice) ? b.choice : undefined
  if (choice === undefined) return c.json({ error: 'Choose one of the options.' }, 400)
  const elapsed = Date.now() - test.question_at
  const info = LEVELS[test.level]
  const late = elapsed > (info.seconds + GRACE_SECONDS) * 1000
  const correct = !late && choice === key.answer
  const answers = [...(JSON.parse(test.answers) as { correct: boolean }[]), { choice, correct, ms: elapsed }]
  const next = test.current + 1
  const done = next >= keys.length
  const score = answers.filter((a) => a.correct).length
  const update = await c.env
    .DB!.prepare('UPDATE rank_test SET answers = ?, current = ?, question_at = NULL, status = ?, finished_at = ?, score = ? WHERE id = ? AND current = ?')
    .bind(JSON.stringify(answers), next, done ? 'done' : 'open', done ? Date.now() : null, score, c.req.param('id'), test.current)
    .run()
  if (update.meta.changes !== 1) return c.json({ error: 'That question has already been answered.' }, 409)
  return c.json<AnswerResult>({
    correct,
    late,
    answer: key.answer,
    explanation: explain(key, nationOf(test.nation)),
    done,
    result: done ? { score, total: keys.length, pass: info.pass, passed: score >= info.pass } : null,
  })
})

app.post('/api/tests/:id/certificate', async (c) => {
  const user = c.get('user')
  const test = await loadTest(c)
  if (!test) return c.json({ error: 'That test was not found.' }, 404)
  const info = LEVELS[test.level]
  if (test.status !== 'done' || (test.score ?? 0) < info.pass) return c.json({ error: `A certificate needs ${info.pass} of ${info.questions}.` }, 403)
  const b = await body(c)
  const name = cleanCertificateName(b.name)
  if (!name) return c.json({ error: 'Use 2 to 60 letters and spaces for the name on the certificate, and no links.' }, 400)
  const db = c.env.DB!
  const id = c.req.param('id')
  const existing = await db.prepare('SELECT token FROM certificate WHERE test_id = ?').bind(id).first<{ token: string }>()
  const token = existing?.token ?? randomToken()
  if (!existing) {
    await db
      .prepare('INSERT INTO certificate (token, user_id, test_id, level, name, score, total, issued_at, nation) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(token, user.id, id, test.level, name, test.score, info.questions, Date.now(), test.nation)
      .run()
  }
  return c.json<CertificateIssued>({ token, url: `${c.env.APP_URL}/certificate/${token}` })
})

app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404))

// ── Certificate pages ────────────────────────────────────────────────────

app.get('/certificate/:token', async (c) => {
  const token = c.req.param('token')
  const row =
    c.env.DB && /^[A-Za-z0-9_-]{22}$/.test(token)
      ? await c.env.DB.prepare('SELECT token, level, name, score, total, issued_at, nation FROM certificate WHERE token = ?').bind(token).first<CertificateRow>()
      : null
  if (!row) return c.body(renderNotFound(), 404, CERTIFICATE_HEADERS)
  return c.body(renderCertificate(row, c.env.APP_URL), 200, CERTIFICATE_HEADERS)
})

app.all('/certificate/*', (c) => c.body(renderNotFound(), 404, CERTIFICATE_HEADERS))

export default app
