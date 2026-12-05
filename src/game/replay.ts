// Ranked play's check of a win: the engine's replay (engine/replay.ts) bound
// to the Australian deck and the standard rules. The Worker calls replay();
// the app keeps the log as Action[].

import { apply as applyWith, MAX_ACTIONS, parseAction as parseWith, replay as replayWith, type ReplayResult } from '../../engine/replay'
import { AU_ENGINE, type GameState, type Source, type Target } from './engine'

export { MAX_ACTIONS }
export type { ReplayResult }

/** One player action: turn the stock, or move cards from a source to a target. */
export type Action = { t: 'd' } | { t: 'm'; from: Source; to: Target } | { t: 'x'; from: Source; to: Target }

const SUITS = new Set(AU_ENGINE.deck.suits.map((s) => s.id))

export function apply(state: GameState, action: Action): GameState | null {
  return applyWith(AU_ENGINE, state as never, action) as GameState | null
}

/** Deal the seed and play the log. Any illegal or malformed action stops the replay. */
export function replay(seed: number, columns: number, log: unknown): ReplayResult {
  return replayWith(AU_ENGINE, seed, columns, log)
}

/** Rebuild an action from untrusted JSON, keeping only the fields the engine reads. */
export function parseAction(v: unknown): Action | null {
  return parseWith(v, SUITS) as Action | null
}
