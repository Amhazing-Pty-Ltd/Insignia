// The Worker's API, as the app and the Worker both see it.

import type { Difficulty } from '../engine/solver'
import type { Action } from '../src/game/replay'
import type { Level, LevelInfo, QuestionView } from '../src/quiz/quiz'
import type { BoardLevel, LabelMode, Nation, Play } from './schema'

export type { Action, Level, LevelInfo, QuestionView }

/** GET /api/health: what this server can do. */
export interface Health {
  ok: boolean
  app: 'insignia'
  /** The app version, e.g. 0.1.0 (shared/version.ts). */
  version: string
  env: string
  /** Accounts work here: a database and an auth secret are configured. */
  accounts: boolean
  /** Google sign-in is configured. */
  google: boolean
  /** Email and password sign-in, for local development and browser tests only. */
  passwordLogin: boolean
}

export interface Profile {
  displayName: string
  /** ISO 3166-1 alpha-2, or null for "not saying". */
  country: string | null
  onLeaderboard: boolean
}

export interface BestTime {
  /** Tri-service or one service; absent from servers before single-service boards. */
  play?: Play
  /** The board; absent from servers before level boards, which listed by columns. */
  level?: BoardLevel
  columns: number
  ms: number
  moves: number
}

export interface CertificateSummary {
  token: string
  level: Level
  title: string
  name: string
  score: number
  total: number
  issuedAt: number
  /** Whose ranks the test was on. Certificates from before nations are Australia's. */
  nation: Nation
}

/** GET /api/me (401 when signed out). */
export interface Me {
  user: { name: string; email: string; image: string | null }
  profile: Profile | null
  /** The country Cloudflare places the request in, offered as the default. Never saved unless chosen. */
  suggestedCountry: string | null
  /** Verified ranked wins. Games left unfinished stay in the on-device record only. */
  record: { won: number; best: BestTime[] }
  certificates: CertificateSummary[]
}

/** POST /api/runs → a ranked deal. */
export interface RunIssued {
  id: string
  seed: number
  columns: number
  nation: Nation
  /** The deck version the deal is from. */
  deck: number
  /** Tri-service or one service. */
  play: Play
  /** How hard the solver rated the deal; null when no deal in the tries was proved winnable. */
  difficulty: Difficulty | null
}

/** POST /api/runs/:id → submit a win. */
export interface RunSubmit {
  log: Action[]
  labelMode: LabelMode
  hints: number
  /** Mistakes made, including any an undo removed from the log (the log's own are checked). */
  mistakes?: number
}

export interface RunResult {
  /** The board the win went on: the hardest level its deal and labels reach. Absent from servers before level boards. */
  level?: BoardLevel
  ms: number
  moves: number
  /** Place on the level's all-country board, or null when not shown on boards. */
  position: number | null
  personalBest: boolean
  /** Faster than hands can move (a script): recorded, but kept off the leaderboards. */
  tooFast: boolean
  mistakes: number
  hints: number
}

export interface LeaderRow {
  position: number
  name: string
  country: string | null
  ms: number
  moves: number
  labelMode: LabelMode
  /** Null for wins recorded before mistakes were counted. */
  mistakes: number | null
  hints: number
  at: number
  me: boolean
}

/** What a leaderboard ranks on. Ties go to the faster, then the earlier, win. */
export type BoardSort = 'time' | 'moves' | 'mistakes'

/** GET /api/leaderboard?play=tri&level=3&country=AU&clean=1&sort=moves */
export interface Leaderboard {
  /** One board per nation (Harry, 20261205). */
  nation: Nation
  /** Only wins on this deck version: the nation's current deck. */
  deck: number
  /** Tri-service or one service: each has its own boards. */
  play: Play
  level: BoardLevel
  country: string | null
  /** Only games whose most helpful card mode was this one; null for every mode. */
  mode: LabelMode | null
  sort: BoardSort
  /** Only wins with no hints and no mistakes recorded. */
  clean: boolean
  rows: LeaderRow[]
  /** The signed-in player's own row when it is not in `rows`. */
  mine: LeaderRow | null
}

/** POST /api/tests { level } */
export interface TestStarted {
  id: string
  info: LevelInfo
  question: QuestionView
}

/** POST /api/tests/:id/answer { index, choice } */
export interface AnswerResult {
  correct: boolean
  /** The answer arrived after the time allowed, so it counts as wrong. */
  late: boolean
  answer: string
  explanation: string
  done: boolean
  result: { score: number; total: number; pass: number; passed: boolean } | null
}

/** POST /api/tests/:id/certificate { name } */
export interface CertificateIssued {
  token: string
  url: string
}
