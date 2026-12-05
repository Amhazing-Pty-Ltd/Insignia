// Insignia's Australian game: the generic engine (engine/engine.ts) bound to
// the Australian deck and the standard rules, with the suit fields narrowed to
// the three ADF services so the app keeps its types. The rules themselves live
// in the engine; this file only binds and re-types.

import { createEngine, withArticle } from '../../engine/engine'
import type { GameState as EngineState, TabCard, Verdict } from '../../engine/types'
import { AU_DECK, type CardDef } from '../data/deck'
import type { Service } from '../insignia/spec'

export type { TabCard, Verdict }
export { withArticle }

export interface GameState extends Omit<EngineState, 'foundations'> {
  foundations: Record<Service, string[]>
}

export type Source =
  | { pile: 'waste' }
  | { pile: 'foundation'; service: Service }
  | { pile: 'tableau'; col: number; index: number }

export type Target = { pile: 'foundation'; service: Service } | { pile: 'tableau'; col: number }

export type Hint =
  | { kind: 'move'; from: Source; to: Target; why: string }
  | { kind: 'draw'; why: string }
  | { kind: 'none'; why: string }

/** Columns dealt. 6 is the default; see docs/design.md for the win-rate measurements. */
export const COLUMNS = 6
export const COLUMN_CHOICES = [5, 6, 7] as const

/** The engine bound to the Australian deck and the standard rules: what ranked play uses. */
export const AU_ENGINE = createEngine(AU_DECK)
const E = AU_ENGINE

// The engine's states carry suit ids as plain strings; for this deck they are
// always Services, so the narrowing casts below are safe.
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

