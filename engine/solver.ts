// A solver: is a deal winnable, and how? A depth-first search over the moves
// a player could make, remembering every position it has seen so it never
// explores one twice, with a budget of positions so it always comes back.
//
// It answers three things the hint bot cannot:
//   - whether a deal can be won at all (so the game only deals winnable ones),
//   - how hard it is (see rateDeal), and
//   - the next move of a winning line (hints that play a game through).
//
// Only the engine's public functions are used, so it works for any deck and
// any house rules the engine supports.

import type { createEngine } from './engine'
import type { Action, GameState, Source, Target } from './types'

type Engine = ReturnType<typeof createEngine>

export interface SolveResult {
  /** won: a winning line was found; lost: every line the search generates was tried and none wins (not a proof: it skips foundation-to-column moves and forces safe home moves); unknown: the budget ran out first. */
  outcome: 'won' | 'lost' | 'unknown'
  /** The winning line from the position given, when won. */
  path: Action[]
  /** Positions explored. */
  nodes: number
}

/**
 * Positions to explore before giving up: about 150 ms on a laptop. Measured
 * over 30 deals of 7 tri-service columns, 1,000 proves 13 winnable, 5,000
 * proves 14 and 20,000 proves 17 at three times the cost (docs/design.md).
 */
export const DEFAULT_BUDGET = 5_000

type Move = { from: Source; to: Target } | null // null: turn the stock

/**
 * A position's identity. Columns are sorted, so two positions that differ only
 * in which column is which count as one. The move count is left out.
 */
export function positionKeyer(engine: Engine): (s: GameState) => string {
  const { deck, rules } = engine
  const limitedPasses = rules.redeals !== null
  return (s) => {
    const cols = s.tableau.map((p) => p.map((c) => (c.up ? c.id : `_${c.id}`)).join(',')).sort()
    const f = deck.suits.map((x) => s.foundations[x.id].length).join('.')
    return `${cols.join('|')}#${f}#${s.stock.join(',')}#${s.waste.join(',')}${limitedPasses ? `#${s.passes}` : ''}`
  }
}

export function solve(engine: Engine, start: GameState, budget = DEFAULT_BUDGET): SolveResult {
  const { deck, rules } = engine
  const SUIT = new Map(deck.suits.map((s) => [s.id, s]))
  const groupOf = (suit: string) => SUIT.get(suit)!.group ?? suit
  // The engine's own checks write an explanation for every refused move, which
  // is most of the cost of a search; these answer yes or no and nothing else.
  const INFO = new Map(deck.cards.map((c) => [c.id, { suit: c.suit, value: c.value, group: groupOf(c.suit) }]))
  const TOP = deck.topValue
  const fitsHome = (s: GameState, id: string) => {
    const c = INFO.get(id)!
    return s.foundations[c.suit].length === c.value - 1
  }
  function columnsFor(s: GameState, id: string, fromCol: number): number[] {
    const c = INFO.get(id)!
    const out: number[] = []
    s.tableau.forEach((p, col) => {
      if (col === fromCol) return
      if (!p.length) {
        if (c.value === TOP || rules.emptyColumn === 'any') out.push(col)
        return
      }
      const top = p[p.length - 1]
      if (!top.up) return
      const t = INFO.get(top.id)!
      if (t.value === c.value + 1 && t.group !== c.group) out.push(col)
    })
    return out
  }
  const seen = new Set<string>()
  let nodes = 0
  let exhausted = true

  const key = positionKeyer(engine)

  /**
   * A card that can go home without ever being needed on the table: nothing
   * that could sit on it (the next rank down, in another group) is still out.
   */
  function safeHome(s: GameState, id: string): boolean {
    const c = INFO.get(id)!
    const g = c.group
    return deck.suits.every((x) => (x.group ?? x.id) === g || s.foundations[x.id].length >= c.value - 1)
  }

  function moves(s: GameState): Move[] {
    const home: Move[] = []
    const exposing: Move[] = []
    const fromWaste: Move[] = []
    const other: Move[] = []
    const tops: ({ pile: 'waste' } | { pile: 'tableau'; col: number; index: number })[] = []
    if (s.waste.length) tops.push({ pile: 'waste' })
    s.tableau.forEach((p, col) => p.length && tops.push({ pile: 'tableau', col, index: p.length - 1 }))
    for (const from of tops) {
      const id = from.pile === 'waste' ? s.waste[s.waste.length - 1] : s.tableau[from.col][from.index].id
      if (!fitsHome(s, id)) continue
      const to: Target = { pile: 'foundation', service: INFO.get(id)!.suit }
      // A safe move home is never wrong: make it the only choice.
      if (safeHome(s, id)) return [{ from, to }]
      home.push({ from, to })
    }
    s.tableau.forEach((p, col) => {
      const firstUp = p.findIndex((c) => c.up)
      if (firstUp < 0) return
      for (let index = firstUp; index < p.length; index++) {
        const from: Source = { pile: 'tableau', col, index }
        for (const toCol of columnsFor(s, p[index].id, col)) {
          const to: Target = { pile: 'tableau', col: toCol }
          const intoEmpty = s.tableau[toCol].length === 0
          if (index === firstUp) {
            if (index > 0) exposing.push({ from, to })
            // A whole column into an empty one changes nothing.
            else if (!intoEmpty) exposing.push({ from, to })
          } else {
            // Splitting a run only helps if the card it uncovers can go home.
            if (fitsHome(s, p[index - 1].id)) other.push({ from, to })
          }
        }
      }
    })
    if (s.waste.length) for (const col of columnsFor(s, s.waste[s.waste.length - 1], -1)) fromWaste.push({ from: { pile: 'waste' }, to: { pile: 'tableau', col } })
    const turn: Move[] = s.stock.length || (s.waste.length && (rules.redeals === null || s.passes < rules.redeals)) ? [null] : []
    return [...home, ...exposing, ...fromWaste, ...turn, ...other]
  }

  const path: Action[] = []

  function search(s: GameState): boolean {
    if (engine.isWon(s)) return true
    if (nodes >= budget) {
      exhausted = false
      return false
    }
    const k = key(s)
    if (seen.has(k)) return false
    seen.add(k)
    nodes++
    for (const m of moves(s)) {
      const next = m ? engine.move(s, m.from, m.to) : engine.draw(s)
      if (!next) continue
      path.push(m ? { t: 'm', from: m.from, to: m.to } : { t: 'd' })
      if (search(next)) return true
      path.pop()
      if (nodes >= budget) {
        exhausted = false
        return false
      }
    }
    return false
  }

  const won = search(start)
  return { outcome: won ? 'won' : exhausted ? 'lost' : 'unknown', path: won ? path : [], nodes }
}

export type Difficulty = 'easy' | 'medium' | 'hard'

/** Does following the engine's own hints, one after another, win from here? */
export function greedyWins(engine: Engine, start: GameState, maxSteps = 1500): boolean {
  let s = start
  for (let i = 0; i < maxSteps && !engine.isWon(s); i++) {
    const h = engine.hint(s)
    if (h.kind === 'none') return false
    const next = h.kind === 'draw' ? engine.draw(s) : engine.move(s, h.from, h.to)
    if (!next) return false
    s = next
  }
  return engine.isWon(s)
}

export interface DealPick {
  seed: number
  /** won: proved winnable. unknown: no deal in the tries was proved, so this is the last one tried. */
  outcome: 'won' | 'unknown'
  difficulty: Difficulty | null
  /** Deals looked at, this one included. */
  tries: number
}

/**
 * A deal the solver has proved winnable: try seeds until one solves inside
 * the budget. At 7 tri-service columns about half do, so it takes two or
 * three tries; if none of `tries` solves, the last is dealt anyway.
 */
export function pickWinnableDeal(
  engine: Engine,
  columns: number,
  nextSeed: () => number,
  /** until: a clock check, asked before each try after the first; true stops the search. */
  opts: { budget?: number; tries?: number; until?: () => boolean } = {},
): DealPick {
  const tries = opts.tries ?? 30
  let seed = 0
  for (let n = 1; n <= tries; n++) {
    if (n > 1 && opts.until?.()) return { seed, outcome: 'unknown', difficulty: null, tries: n - 1 }
    seed = nextSeed()
    const start = engine.newGame(seed, columns)
    const r = solve(engine, start, opts.budget)
    if (r.outcome === 'won') return { seed, outcome: 'won', difficulty: rateDeal(greedyWins(engine, start), r.nodes), tries: n }
  }
  return { seed, outcome: 'unknown', difficulty: null, tries }
}

/**
 * How hard a winnable deal is. Easy: following the plain hints wins it, so a
 * player who takes the obvious move each time gets home. Medium: it needs
 * some look-ahead, which the solver finds quickly. Hard: the solver had to
 * search a long way, so most obvious lines lose.
 */
/** The solver's search size that splits medium from hard (docs/design.md). */
export const MEDIUM_NODES = 1_000

export function rateDeal(greedyWins: boolean, solverNodes: number): Difficulty {
  if (greedyWins) return 'easy'
  return solverNodes <= MEDIUM_NODES ? 'medium' : 'hard'
}
