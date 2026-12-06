// Ranked play's check of a win: the engine's replay (engine/replay.ts) bound
// to a nation's deck (Australia's by default) and the standard rules. The Worker calls replay();
// the app keeps the log as Action[].

import { apply as applyWith, MAX_ACTIONS, parseAction as parseWith, replay as replayWith, type ReplayResult } from '../../engine/replay'
import { STANDARD_RULES } from '../../engine/types'
import type { Nation, Play } from '../../shared/schema'
import { gameEngine, type GameState, type Source, type Target } from './engine'

export { MAX_ACTIONS }
export type { ReplayResult }

/** One player action: turn the stock, or move cards from a source to a target. */
export type Action = { t: 'd' } | { t: 'm'; from: Source; to: Target } | { t: 'x'; from: Source; to: Target }

const suitsOf = (play: Play, nation: Nation) => new Set(gameEngine(play, STANDARD_RULES, nation).deck.suits.map((s) => s.id))

export function apply(state: GameState, action: Action, play: Play = 'tri', nation: Nation = 'au'): GameState | null {
  return applyWith(gameEngine(play, STANDARD_RULES, nation), state as never, action) as GameState | null
}

/**
 * Deal the seed and play the log under the standard rules, the only ranked
 * ones. Any illegal or malformed action stops the replay.
 */
export function replay(seed: number, columns: number, log: unknown, play: Play = 'tri', nation: Nation = 'au'): ReplayResult {
  return replayWith(gameEngine(play, STANDARD_RULES, nation), seed, columns, log)
}

/** Rebuild an action from untrusted JSON, keeping only the fields the engine reads. */
export function parseAction(v: unknown, play: Play = 'tri', nation: Nation = 'au'): Action | null {
  return parseWith(v, suitsOf(play, nation)) as Action | null
}
