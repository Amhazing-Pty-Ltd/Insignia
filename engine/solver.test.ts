// The solver on a deck that is not Insignia's. The Australian deals the app
// relies on (the first-deal list) are checked in src/game/dealer.test.ts.

import { describe, expect, it } from 'vitest'
import { createEngine } from './engine'
import { replay } from './replay'
import { greedyWins, pickWinnableDeal, rateDeal, solve } from './solver'
import type { Deck, GameState } from './types'

function toyDeck(suits = 4, top = 10): Deck {
  const ids = ['red', 'blue', 'green', 'gold'].slice(0, suits)
  return {
    id: 'toy',
    version: 1,
    suits: ids.map((id, i) => ({ id, name: `The ${id} team`, short: id, colour: '#888', group: suits === 4 ? (i % 2 ? 'b' : 'a') : undefined })),
    cards: ids.flatMap((suit) => Array.from({ length: top }, (_, i) => ({ id: `${suit}-${i + 1}`, suit, value: i + 1, name: `Level ${i + 1}` }))),
    topValue: top,
    words: { pile: 'team pile', suit: 'team', suits: 'teams', unit: 'level', top: 'captain', topReason: 'nobody ranks above them, so they need', bottom: 'lowest level', promote: 'Send' },
  }
}

describe('solve', () => {
  const engine = createEngine(toyDeck())

  it('finds lines that replay to a win', () => {
    let wins = 0
    for (let seed = 1; seed <= 15; seed++) {
      const r = solve(engine, engine.newGame(seed, 6))
      if (r.outcome !== 'won') continue
      wins++
      const played = replay(engine, seed, 6, r.path)
      expect(played.ok && engine.isWon(played.state)).toBe(true)
    }
    expect(wins).toBeGreaterThan(5)
  })

  it('does not force home a card a group-mate still needs (red/black decks)', () => {
    // v0.4.0 sweep: blue-3 has to come back down onto red-4 so green-2 can
    // move and free green-1. The old safe-home rule forced red-4 home first
    // and called a winnable position lost.
    const e = createEngine(toyDeck(4, 4))
    const s: GameState = {
      seed: 0, stock: [], waste: [], passes: 0, moves: 0,
      foundations: { red: ['red-1', 'red-2', 'red-3'], blue: ['blue-1', 'blue-2', 'blue-3'], gold: ['gold-1', 'gold-2', 'gold-3'], green: [] },
      tableau: [
        [{ id: 'green-1', up: false }, { id: 'green-2', up: true }],
        [{ id: 'red-4', up: true }],
        [{ id: 'gold-4', up: false }, { id: 'blue-4', up: false }, { id: 'green-4', up: false }, { id: 'green-3', up: true }],
      ],
    } as GameState
    expect(solve(e, s, 100000).outcome).toBe('won')
  })

  it('says lost when every line has been tried', () => {
    const e = createEngine(toyDeck(1, 2))
    // The top card sits on the only column with the 1 under it, and there is
    // no empty column for it to go to.
    const s: GameState = { seed: 0, stock: [], waste: [], passes: 0, moves: 0, foundations: { red: [] }, tableau: [[{ id: 'red-1', up: false }, { id: 'red-2', up: true }]] }
    expect(solve(e, s)).toMatchObject({ outcome: 'lost', path: [] })
  })

  it('stops at its budget and says unknown', () => {
    const r = solve(engine, engine.newGame(3, 8), 5)
    // Two passes, each with the budget.
    expect(r.nodes).toBeLessThanOrEqual(10)
    expect(r.outcome).not.toBe('lost')
  })

  // Deals the quick pass alone called lost, found by an exhaustive search in
  // the v0.3.0 sweep: one needs a card back down from its pile, the other a
  // safe card left in the waste under draw three.
  it('wins deals that need a card back from its pile', () => {
    const e = createEngine(toyDeck(2, 6))
    for (const seed of [122, 141]) {
      const r = solve(e, e.newGame(seed, 4), 200_000)
      expect(r.outcome).toBe('won')
      const played = replay(e, seed, 4, r.path)
      expect(played.ok && e.isWon(played.state)).toBe(true)
    }
  })

  it('wins deals where a safe card must stay in the waste (draw three, one redeal)', () => {
    const e = createEngine(toyDeck(3, 6), { draw: 3, redeals: 1, emptyColumn: 'top' })
    for (const seed of [174, 281]) {
      const r = solve(e, e.newGame(seed, 4), 200_000)
      expect(r.outcome).toBe('won')
      const played = replay(e, seed, 4, r.path)
      expect(played.ok && e.isWon(played.state)).toBe(true)
    }
  })

  it('a quick-only search never claims lost', () => {
    const e = createEngine(toyDeck(2, 6))
    const r = solve(e, e.newGame(122, 4), 200_000, { quickOnly: true })
    expect(r.outcome).toBe('unknown')
  })

  it('rates deals the greedy hints win as easy', () => {
    expect(rateDeal(true, 50_000)).toBe('easy')
    expect(rateDeal(false, 300)).toBe('medium')
    expect(rateDeal(false, 4_000)).toBe('hard')
  })
})

describe('pickWinnableDeal', () => {
  const engine = createEngine(toyDeck())

  it('deals one the solver proves, rated, with greedy agreeing on easy ones', () => {
    let seed = 100
    for (let i = 0; i < 5; i++) {
      const p = pickWinnableDeal(engine, 6, () => seed++)
      expect(p.outcome).toBe('won')
      expect(solve(engine, engine.newGame(p.seed, 6)).outcome).toBe('won')
      expect(p.difficulty === 'easy').toBe(greedyWins(engine, engine.newGame(p.seed, 6)))
    }
  })

  it('stops when the clock says so', () => {
    let seed = 1
    const p = pickWinnableDeal(engine, 6, () => seed++, { budget: 1, until: () => true })
    expect(p).toMatchObject({ outcome: 'unknown', tries: 1 })
  })
})
