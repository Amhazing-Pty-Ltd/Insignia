// Winnable deals and solver hints for the app. The search runs in a Web
// Worker (solver.worker.ts); where there is none, it runs here instead.

import { pickWinnableDeal, solve, type DealPick, type SolveResult } from '../../engine/solver'
import type { Difficulty } from '../../engine/solver'
import type { GameSetup, Nation } from '../../shared/schema'
import { gameEngine, type GameState } from './engine'
import { randomSeed } from './rng'
import type { SolverRequest } from './solver.worker'

type WithoutId<T> = T extends unknown ? Omit<T, 'id'> : never
type Body = WithoutId<SolverRequest>

let worker: Worker | null | undefined
let nextId = 1
const waiting = new Map<number, { body: Body; resolve: (result: unknown) => void }>()

function getWorker(): Worker | null {
  if (worker !== undefined) return worker
  try {
    worker = new Worker(new URL('./solver.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (e: MessageEvent<{ id: number; result: unknown }>) => {
      waiting.get(e.data.id)?.resolve(e.data.result)
      waiting.delete(e.data.id)
    }
    // A worker that fails to load or throws would leave the game on "Dealing…"
    // for good: answer everything waiting here instead, and stop using it.
    worker.onerror = () => {
      worker?.terminate()
      worker = null
      for (const [id, w] of waiting) {
        waiting.delete(id)
        w.resolve(inline(w.body))
      }
    }
  } catch {
    worker = null
  }
  return worker
}

function inline(b: Body): unknown {
  const engine = gameEngine(b.play, b.rules, b.nation)
  return b.kind === 'deal' ? pickWinnableDeal(engine, b.columns, randomSeed) : solve(engine, b.state)
}

function ask<T>(b: Body): Promise<T> {
  const w = getWorker()
  if (!w) return Promise.resolve(inline(b) as T)
  const id = nextId++
  return new Promise<T>((resolve) => {
    waiting.set(id, { body: b, resolve: (r) => resolve(r as T) })
    w.postMessage({ ...b, id })
  })
}

/** A deal the solver has proved winnable, with its rating. */
export const dealWinnable = (s: GameSetup, nation: Nation): Promise<DealPick> => ask({ kind: 'deal', nation, play: s.play, rules: s.rules, columns: s.columns })

/** Search for a winning line from a position in play. */
export const solveFrom = (s: GameSetup, state: GameState, nation: Nation): Promise<SolveResult> => ask({ kind: 'solve', nation, play: s.play, rules: s.rules, state })

/**
 * Deals proved winnable under the standard rules, for the first game on a
 * device, which has to be on the table before the worker could answer.
 * Keyed by nation (none for Australia, which came first), tri-service or one
 * service, and columns; solver.test.ts checks every one. A single-service
 * deck shuffles to the same places whichever service it is, so one list
 * serves all of a nation's services.
 */
export const FIRST_DEALS: Record<string, [number, Difficulty][]> = {
  tri5: [[7002, 'easy'], [7003, 'easy'], [7005, 'medium'], [7006, 'easy'], [7008, 'medium'], [7010, 'medium']],
  tri6: [[7011, 'easy'], [7012, 'easy'], [7013, 'hard'], [7015, 'hard'], [7017, 'medium'], [7018, 'medium']],
  tri7: [[7022, 'easy'], [7024, 'hard'], [7025, 'hard'], [7031, 'medium'], [7032, 'hard'], [7037, 'medium']],
  tri8: [[7041, 'medium'], [7042, 'medium'], [7048, 'medium'], [7051, 'hard'], [7066, 'medium'], [7068, 'easy']],
  one5: [[7070, 'easy'], [7071, 'easy'], [7072, 'easy'], [7073, 'medium'], [7074, 'medium'], [7075, 'easy']],
  one6: [[7076, 'easy'], [7077, 'easy'], [7082, 'easy'], [7083, 'easy'], [7084, 'hard'], [7086, 'medium']],
  one7: [[7088, 'easy'], [7089, 'easy'], [7090, 'hard'], [7092, 'medium'], [7093, 'easy'], [7096, 'medium']],
  one8: [[7097, 'hard'], [7100, 'medium'], [7101, 'easy'], [7102, 'hard'], [7104, 'medium'], [7120, 'medium']],
  // The United Kingdom's, taken from its ranked pool (worker/deal-pool.uk.json): two of each rating.
  'uk-tri6': [[384869470, 'hard'], [653882237, 'easy'], [674141202, 'medium'], [819986744, 'medium'], [1000896008, 'easy'], [1902682014, 'hard']],
  'uk-tri7': [[274722991, 'easy'], [305499464, 'easy'], [579974320, 'medium'], [657381375, 'medium'], [1152863048, 'hard'], [1246045145, 'hard']],
  'uk-tri8': [[413429864, 'hard'], [647493839, 'medium'], [683141231, 'hard'], [1120158852, 'medium'], [1596271853, 'easy'], [1712816485, 'easy']],
  'uk-one6': [[157342182, 'easy'], [295877086, 'hard'], [739454360, 'easy'], [900047753, 'medium'], [985568072, 'medium'], [1578813844, 'hard']],
  'uk-one7': [[1254445170, 'medium'], [1286194936, 'hard'], [1298733448, 'easy'], [1358721949, 'medium'], [1751562265, 'easy'], [2100229211, 'hard']],
  'uk-one8': [[282437345, 'medium'], [613004674, 'easy'], [950509226, 'hard'], [1377499838, 'easy'], [1707586545, 'hard'], [1793275403, 'medium']],
  // Chile's, taken from its ranked pool (worker/deal-pool.cl.json): two of each rating.
  'cl-tri5': [[55172175, 'hard'], [516419026, 'easy'], [602368163, 'easy'], [1117913892, 'medium'], [1610291568, 'medium'], [1664092847, 'hard']],
  'cl-tri6': [[358164959, 'medium'], [468293383, 'easy'], [496936550, 'hard'], [549743998, 'easy'], [1157777973, 'hard'], [1684109709, 'medium']],
  'cl-tri7': [[23954152, 'medium'], [75340946, 'easy'], [123481950, 'hard'], [291626251, 'medium'], [465767295, 'easy'], [989719487, 'hard']],
  'cl-one6': [[192277618, 'easy'], [683989887, 'hard'], [698439179, 'hard'], [754818787, 'medium'], [1552843949, 'easy'], [1743065595, 'medium']],
  'cl-one7': [[179783224, 'hard'], [947134557, 'hard'], [1022706685, 'easy'], [1341582415, 'medium'], [1403234829, 'medium'], [1781132225, 'easy']],
  'cl-one8': [[880750573, 'medium'], [958535889, 'hard'], [990776819, 'hard'], [1251627913, 'medium'], [1638376105, 'easy'], [2106812544, 'easy']],
  // New Zealand's, taken from its ranked pool (worker/deal-pool.nz.json): two of each rating.
  'nz-tri5': [[428044927, 'hard'], [682638901, 'medium'], [843781297, 'hard'], [1621880228, 'easy'], [1725009615, 'medium'], [1863102043, 'easy']],
  'nz-tri6': [[137333921, 'hard'], [539869285, 'hard'], [1082283100, 'easy'], [1114647964, 'medium'], [1171242849, 'easy'], [1526748314, 'medium']],
  'nz-tri7': [[257570453, 'easy'], [987323231, 'hard'], [1093777071, 'easy'], [1203051095, 'hard'], [1778517640, 'medium'], [1976039701, 'medium']],
  'nz-one6': [[460749706, 'medium'], [773388420, 'easy'], [801321685, 'easy'], [840887161, 'medium'], [1271846672, 'hard'], [2143106610, 'hard']],
  'nz-one7': [[10390331, 'easy'], [339132238, 'hard'], [993914711, 'medium'], [1626240322, 'hard'], [1667261611, 'medium'], [1923631749, 'easy']],
  'nz-one8': [[51129107, 'hard'], [372965166, 'medium'], [888456735, 'easy'], [1200312709, 'medium'], [1769439297, 'easy'], [1988454096, 'hard']],
}

/**
 * The first deal: one from the proved list when there is one for the setup.
 * A deal winnable under the standard rules is winnable when any card may fill
 * an empty column too (that only adds moves), so Recruit uses the list as
 * well, but its rating is only kept under the standard rules.
 */
export function firstDeal(s: GameSetup, nation: Nation): { seed: number; difficulty: Difficulty | null } {
  // The lists were proved on the rank decks; an ordinary 52-card deck has none.
  if (s.play === 'cards') return { seed: randomSeed(), difficulty: null }
  const list = FIRST_DEALS[firstDealKey(s, nation)]
  if (!list || s.rules.draw !== 1 || s.rules.redeals !== null) return { seed: randomSeed(), difficulty: null }
  const [seed, difficulty] = list[Math.floor(Math.random() * list.length)]
  return { seed, difficulty: s.rules.emptyColumn === 'top' ? difficulty : null }
}

/** FIRST_DEALS's key for a setup: "tri6", or "uk-one7" for a later nation. */
export const firstDealKey = (s: Pick<GameSetup, 'play' | 'columns'>, nation: Nation): string =>
  `${nation === 'au' ? '' : `${nation}-`}${s.play === 'tri' ? 'tri' : 'one'}${s.columns}`
