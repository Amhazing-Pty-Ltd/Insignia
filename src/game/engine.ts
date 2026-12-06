// Insignia's Australian game: the generic engine (engine/engine.ts) bound to
// the Australian deck and the standard rules, with the suit fields narrowed to
// the three ADF services so the app keeps its types. The rules themselves live
// in the engine; this file only binds and re-types.

import { createEngine, withArticle } from '../../engine/engine'
import type { GameState as EngineState, Rules, TabCard, Verdict } from '../../engine/types'
import { AU_DECK, deckFor, type CardDef, type Play } from '../data/deck'
import type { Nation } from '../../shared/nations'

export type { TabCard, Verdict }
export { withArticle }

/** Foundations are keyed by suit: a service, or a playing-card suit in a single-service game. */
export type GameState = EngineState

export type Source =
  | { pile: 'waste' }
  | { pile: 'foundation'; service: string }
  | { pile: 'tableau'; col: number; index: number }

export type Target = { pile: 'foundation'; service: string } | { pile: 'tableau'; col: number }

export type Hint =
  | { kind: 'move'; from: Source; to: Target; why: string }
  | { kind: 'draw'; why: string }
  | { kind: 'none'; why: string }

/** Columns dealt. 6 is the default; see docs/design.md for the win-rate measurements. */
export const COLUMNS = 6
export const COLUMN_CHOICES = [5, 6, 7] as const

/** The engine bound to the Australian deck and the standard rules: what ranked play uses. */
export const AU_ENGINE = createEngine(AU_DECK)

export type Engine = ReturnType<typeof createEngine>

const ENGINES = new Map<string, Engine>()

/** The engine for a kind of game under a set of house rules (made once, then reused). */
export function gameEngine(play: Play, rules: Rules, nation: Nation): Engine {
  const key = `${play === 'tri' ? `tri-${nation}` : play}|${rules.draw}|${rules.redeals}|${rules.emptyColumn}`
  let e = ENGINES.get(key)
  if (!e) {
    const standard = rules.draw === 1 && rules.redeals === null && rules.emptyColumn === 'top'
    e = play === 'tri' && nation === 'au' && standard ? AU_ENGINE : createEngine(deckFor(play, nation), rules)
    ENGINES.set(key, e)
  }
  return e
}
const E = AU_ENGINE

// The tri-service engine under the standard rules: what ranked play, its replay
// and the tests use. A game in the app uses gameEngine(play, rules) instead.
type S = EngineState
const st = (s: GameState): S => s as S
const out = (s: S | null): GameState | null => s as GameState | null

export const newGame = (seed: number, columns: number = COLUMNS): GameState => E.newGame(seed, columns) as GameState
export const label = (card: CardDef): string => E.label(E.card(card.id))
export const pickedUp = (state: GameState, from: Source): string[] => E.pickedUp(st(state), from)
export const isWon = (state: GameState): boolean => E.isWon(st(state))
export const canMove = (state: GameState, from: Source, to: Target): Verdict => E.canMove(st(state), from, to)
export const isMistake = (state: GameState, from: Source, to: Target): boolean => E.isMistake(st(state), from, to)
export const move = (state: GameState, from: Source, to: Target): GameState | null => out(E.move(st(state), from, to))
export const draw = (state: GameState): GameState | null => out(E.draw(st(state)))
export const legalTargets = (state: GameState, from: Source): Target[] => E.legalTargets(st(state), from) as Target[]
export const autoTarget = (state: GameState, from: Source): Target | null => E.autoTarget(st(state), from) as Target | null
export const explainNoMove = (state: GameState, from: Source): string => E.explainNoMove(st(state), from)
export const productiveMoves = (state: GameState): { from: Source; to: Target; why: string }[] =>
  E.productiveMoves(st(state)) as { from: Source; to: Target; why: string }[]
export const hint = (state: GameState): Hint => E.hint(st(state)) as Hint
export const isStuck = (state: GameState): boolean => E.isStuck(st(state))
export const canAutoFinish = (state: GameState): boolean => E.canAutoFinish(st(state))
export const autoFinishMove = (state: GameState): { from: Source; to: Target } | null =>
  E.autoFinishMove(st(state)) as { from: Source; to: Target } | null
export const autoFinishStep = (state: GameState): GameState | null => out(E.autoFinishStep(st(state)))

