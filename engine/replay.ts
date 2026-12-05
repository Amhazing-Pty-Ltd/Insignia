// A game as a log of actions, and the replay that checks one.
//
// A ranked game is dealt by a server from a seed it chooses. When the player
// wins, the app sends the actions it took; the server replays them through the
// same pure engine and accepts the win only if every action is legal and the
// last one leaves every card home. The engine never trusts the client's
// state, only its moves.

import type { Engine } from './engine'
import type { Action, GameState, Source, Target } from './types'

/** The most actions a submitted game may carry: far beyond any real game, small enough to replay cheaply. */
export const MAX_ACTIONS = 4000

export function apply(engine: Engine, state: GameState, action: Action): GameState | null {
  return action.t === 'd' ? engine.draw(state) : engine.move(state, action.from, action.to)
}

export type ReplayResult = { ok: true; state: GameState; won: boolean } | { ok: false; at: number; reason: string }

/** Deal the seed and play the log. Any illegal or malformed action stops the replay. */
export function replay(engine: Engine, seed: number, columns: number, log: unknown): ReplayResult {
  if (!Array.isArray(log)) return { ok: false, at: -1, reason: 'The move log is not a list.' }
  if (log.length > MAX_ACTIONS) return { ok: false, at: -1, reason: 'The move log is too long.' }
  const suits = new Set(engine.deck.suits.map((s) => s.id))
  let state = engine.newGame(seed, columns)
  for (let i = 0; i < log.length; i++) {
    const action = parseAction(log[i], suits)
    if (!action) return { ok: false, at: i, reason: 'A move in the log is malformed.' }
    const next = apply(engine, state, action)
    if (!next) return { ok: false, at: i, reason: 'A move in the log is not legal.' }
    state = next
  }
  return { ok: true, state, won: engine.isWon(state) }
}

const int = (v: unknown, max: number): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max

function parseSource(v: unknown, suits: Set<string>): Source | null {
  if (!v || typeof v !== 'object') return null
  const s = v as Record<string, unknown>
  if (s.pile === 'waste') return { pile: 'waste' }
  if (s.pile === 'foundation' && typeof s.service === 'string' && suits.has(s.service)) return { pile: 'foundation', service: s.service }
  if (s.pile === 'tableau' && int(s.col, 20) && int(s.index, 60)) return { pile: 'tableau', col: s.col, index: s.index }
  return null
}

function parseTarget(v: unknown, suits: Set<string>): Target | null {
  if (!v || typeof v !== 'object') return null
  const t = v as Record<string, unknown>
  if (t.pile === 'foundation' && typeof t.service === 'string' && suits.has(t.service)) return { pile: 'foundation', service: t.service }
  if (t.pile === 'tableau' && int(t.col, 20)) return { pile: 'tableau', col: t.col }
  return null
}

/** Rebuild an action from untrusted JSON, keeping only the fields the engine reads. */
export function parseAction(v: unknown, suits: Set<string>): Action | null {
  if (!v || typeof v !== 'object') return null
  const a = v as Record<string, unknown>
  if (a.t === 'd') return { t: 'd' }
  if (a.t !== 'm') return null
  const from = parseSource(a.from, suits)
  const to = parseTarget(a.to, suits)
  return from && to ? { t: 'm', from, to } : null
}
