// A game as a log of actions, and the replay that checks one.
//
// Ranked games are dealt by the Worker from a seed it chooses. When the player
// wins, the app sends the actions it took; the Worker replays them through this
// same pure engine and accepts the win only if every action is legal and the
// last one leaves every rank home. The engine never trusts the client's state,
// only its moves.

import { draw, isWon, move, newGame, type GameState, type Source, type Target } from './engine'

/** One player action: turn the stock, or move cards from a source to a target. */
export type Action = { t: 'd' } | { t: 'm'; from: Source; to: Target }

/** The most actions a submitted game may carry: far beyond any real game, small enough to replay cheaply. */
export const MAX_ACTIONS = 4000

export function apply(state: GameState, action: Action): GameState | null {
  return action.t === 'd' ? draw(state) : move(state, action.from, action.to)
}

export type ReplayResult = { ok: true; state: GameState; won: boolean } | { ok: false; at: number; reason: string }

/** Deal the seed and play the log. Any illegal or malformed action stops the replay. */
export function replay(seed: number, columns: number, log: unknown): ReplayResult {
  if (!Array.isArray(log)) return { ok: false, at: -1, reason: 'The move log is not a list.' }
  if (log.length > MAX_ACTIONS) return { ok: false, at: -1, reason: 'The move log is too long.' }
  let state = newGame(seed, columns)
  for (let i = 0; i < log.length; i++) {
    const action = parseAction(log[i])
    if (!action) return { ok: false, at: i, reason: 'A move in the log is malformed.' }
    const next = apply(state, action)
    if (!next) return { ok: false, at: i, reason: 'A move in the log is not legal.' }
    state = next
  }
  return { ok: true, state, won: isWon(state) }
}

const SERVICES = new Set(['navy', 'army', 'raaf'])
const int = (v: unknown, max: number): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max

function parseSource(v: unknown): Source | null {
  if (!v || typeof v !== 'object') return null
  const s = v as Record<string, unknown>
  if (s.pile === 'waste') return { pile: 'waste' }
  if (s.pile === 'foundation' && typeof s.service === 'string' && SERVICES.has(s.service)) return { pile: 'foundation', service: s.service as never }
  if (s.pile === 'tableau' && int(s.col, 20) && int(s.index, 60)) return { pile: 'tableau', col: s.col, index: s.index }
  return null
}

function parseTarget(v: unknown): Target | null {
  if (!v || typeof v !== 'object') return null
  const t = v as Record<string, unknown>
  if (t.pile === 'foundation' && typeof t.service === 'string' && SERVICES.has(t.service)) return { pile: 'foundation', service: t.service as never }
  if (t.pile === 'tableau' && int(t.col, 20)) return { pile: 'tableau', col: t.col }
  return null
}

/** Rebuild an action from untrusted JSON, keeping only the fields the engine reads. */
export function parseAction(v: unknown): Action | null {
  if (!v || typeof v !== 'object') return null
  const a = v as Record<string, unknown>
  if (a.t === 'd') return { t: 'd' }
  if (a.t !== 'm') return null
  const from = parseSource(a.from)
  const to = parseTarget(a.to)
  return from && to ? { t: 'm', from, to } : null
}
