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
  /** won: a winning line was found; lost: every legal line was tried and none wins (a proof); unknown: the budget ran out first. */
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

/**
 * Two passes. The first searches only the moves that usually win, with the
 * old shortcuts, and finds most wins fast. If it finds none, the second tries
 * every legal move, so a "lost" from it is a proof. Each pass has the budget;
 * `nodes` counts both, so a deal only the second pass wins rates hard.
 */
export function solve(engine: Engine, start: GameState, budget = DEFAULT_BUDGET, opts: { quickOnly?: boolean } = {}): SolveResult {
  const quick = search(engine, start, budget, false)
  // quickOnly: a fast yes or "don't know" (its lost is not a proof), for picking deals.
  if (quick.outcome === 'won' || opts.quickOnly) return quick.outcome === 'lost' ? { ...quick, outcome: 'unknown' } : quick
  const full = search(engine, start, budget, true)
  return { ...full, nodes: quick.nodes + full.nodes }
}

function search(engine: Engine, start: GameState, budget: number, complete: boolean): SolveResult {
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
   * that could sit on it (the next rank down, in another group) is still out,
   * and nothing of its own group that might need such a card brought back down
   * (two ranks down, in a group-mate suit) is still out either. The second
   * half is the classic Klondike rule; without it a grouped deck (red/black)
   * loses winning lines and "lost" is no proof.
   */
  function safeHome(s: GameState, id: string): boolean {
    const c = INFO.get(id)!
    const g = c.group
    return deck.suits.every((x) => {
      if (x.id === c.suit) return true
      const need = (x.group ?? x.id) === g ? c.value - 2 : c.value - 1
      return s.foundations[x.id].length >= need
    })
  }

  function moves(s: GameState): Move[] {
    const home: Move[] = []
    const exposing: Move[] = []
    const fromWaste: Move[] = []
    const other: Move[] = []
    // Moves that rarely help, tried last: they keep the search complete, so
    // "lost" is a proof, without slowing the lines that usually win.
    const last: Move[] = []
    const tops: ({ pile: 'waste' } | { pile: 'tableau'; col: number; index: number })[] = []
    if (s.waste.length) tops.push({ pile: 'waste' })
    s.tableau.forEach((p, col) => p.length && tops.push({ pile: 'tableau', col, index: p.length - 1 }))
    for (const from of tops) {
      const id = from.pile === 'waste' ? s.waste[s.waste.length - 1] : s.tableau[from.col][from.index].id
      if (!fitsHome(s, id)) continue
      const to: Target = { pile: 'foundation', service: INFO.get(id)!.suit }
      // A safe move home is never wrong, so it is the only choice. From the
      // waste that holds only when every stock card stays reachable (draw one,
      // no redeal limit): otherwise taking it shifts which cards turn up.
      if (safeHome(s, id) && (!complete || from.pile === 'tableau' || (rules.draw === 1 && rules.redeals === null))) return [{ from, to }]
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
            // Splitting a run usually helps only if the card it uncovers can go home.
            if (fitsHome(s, p[index - 1].id)) other.push({ from, to })
            else if (complete) last.push({ from, to })
          }
        }
      }
    })
    if (s.waste.length) for (const col of columnsFor(s, s.waste[s.waste.length - 1], -1)) fromWaste.push({ from: { pile: 'waste' }, to: { pile: 'tableau', col } })
    const turn: Move[] = s.stock.length || (s.waste.length && (rules.redeals === null || s.passes < rules.redeals)) ? [null] : []
    // A card back down from its pile, to take one from the waste or a column
    // on it. A safe card is never needed on the table, so it stays home.
    if (complete) for (const x of deck.suits) {
      const f = s.foundations[x.id]
      if (!f.length) continue
      const id = f[f.length - 1]
      if (safeHome(s, id)) continue
      for (const col of columnsFor(s, id, -1)) last.push({ from: { pile: 'foundation', service: x.id }, to: { pile: 'tableau', col } })
    }
    return [...home, ...exposing, ...fromWaste, ...turn, ...other, ...last]
  }

  // Depth first with an explicit stack: a line can run thousands of moves
  // deep, more than the call stack allows.
  type Frame = { state: GameState; options: Move[]; next: number }
  const path: Action[] = []
  const stack: Frame[] = []

  /** Enter a position: false if it is already seen. */
  function enter(state: GameState): boolean {
    const k = key(state)
    if (seen.has(k)) return false
    seen.add(k)
    nodes++
    stack.push({ state, options: moves(state), next: 0 })
    return true
  }

  function run(start: GameState): boolean {
    if (engine.isWon(start)) return true
    enter(start)
    while (stack.length) {
      const top = stack[stack.length - 1]
      if (top.next >= top.options.length) {
        stack.pop()
        path.pop()
        continue
      }
      const m = top.options[top.next++]
      const next = m ? engine.move(top.state, m.from, m.to) : engine.draw(top.state)
      if (!next) continue
      path.push(m ? { t: 'm', from: m.from, to: m.to } : { t: 'd' })
      if (engine.isWon(next)) return true
      if (nodes >= budget) {
        exhausted = false
        return false
      }
      if (!enter(next)) path.pop()
    }
    return false
  }

  const won = run(start)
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
    // The quick pass only: a seed it cannot prove is skipped, not searched in full.
    const r = solve(engine, start, opts.budget, { quickOnly: true })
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
