// The solver, off the main thread: picking a winnable deal can take a second
// or two on a phone, and the table should not freeze while it looks.

import { pickWinnableDeal, solve } from '../../engine/solver'
import type { Rules } from '../../engine/types'
import type { Nation, Play } from '../../shared/schema'
import { gameEngine, type GameState } from './engine'
import { randomSeed } from './rng'

export type SolverRequest =
  | { id: number; kind: 'deal'; nation: Nation; play: Play; rules: Rules; columns: number }
  | { id: number; kind: 'solve'; nation: Nation; play: Play; rules: Rules; state: GameState }

/** Give up looking for a proved deal after this long, and deal the last one tried. */
const DEAL_MS = 3000

self.onmessage = (e: MessageEvent<SolverRequest>) => {
  const m = e.data
  const engine = gameEngine(m.play, m.rules, m.nation)
  if (m.kind === 'deal') {
    const stop = performance.now() + DEAL_MS
    self.postMessage({ id: m.id, result: pickWinnableDeal(engine, m.columns, randomSeed, { until: () => performance.now() > stop }) })
  } else {
    self.postMessage({ id: m.id, result: solve(engine, m.state) })
  }
}
