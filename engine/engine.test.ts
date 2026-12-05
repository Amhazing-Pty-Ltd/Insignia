// The engine on decks that are not Insignia's: four suits, a short deck, and
// the house-rule variants. The Australian game's own behaviour is pinned by
// src/game/golden.test.ts and src/game/engine.test.ts.

import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { checkDeck } from './conformance'
import { createEngine } from './engine'
import { replay } from './replay'
import { STANDARD_RULES, isStandard, type Action, type Deck, type GameState } from './types'

/** A toy deck: four suits of ten, no codes, plain words. */
function toyDeck(suits = 4, top = 10): Deck {
  const ids = ['red', 'blue', 'green', 'gold', 'grey'].slice(0, suits)
  return {
    id: 'toy',
    version: 1,
    suits: ids.map((id) => ({ id, name: `The ${id} team`, short: id[0].toUpperCase() + id.slice(1), colour: '#888' })),
    cards: ids.flatMap((suit) => Array.from({ length: top }, (_, i) => ({ id: `${suit}-${i + 1}`, suit, value: i + 1, name: `Level ${i + 1}` }))),
    topValue: top,
    words: { pile: 'team pile', suit: 'team', suits: 'teams', unit: 'level', top: 'captain', topReason: 'nobody ranks above them, so they need', bottom: 'lowest level', promote: 'Send' },
  }
}

const empty = (deck: Deck, columns = 6): GameState => ({
  seed: 0,
  stock: [],
  waste: [],
  foundations: Object.fromEntries(deck.suits.map((s) => [s.id, [] as string[]])),
  tableau: Array.from({ length: columns }, () => []),
  moves: 0,
  passes: 0,
})

/** Play a deal by the hints; return whether it was won and the log. */
function playout(e: ReturnType<typeof createEngine>, seed: number, columns: number) {
  let s = e.newGame(seed, columns)
  const log: Action[] = []
  for (let i = 0; i < 3000 && !e.isWon(s); i++) {
    const h = e.hint(s)
    if (h.kind === 'none') break
    const a: Action = h.kind === 'draw' ? { t: 'd' } : { t: 'm', from: h.from, to: h.to }
    const next = a.t === 'd' ? e.draw(s) : e.move(s, a.from, a.to)
    if (!next) break
    s = next
    log.push(a)
  }
  return { won: e.isWon(s), log, state: s }
}

describe('conformance', () => {
  it('accepts a sound deck and names what is wrong with a broken one', () => {
    expect(checkDeck(toyDeck())).toEqual([])
    const broken = toyDeck()
    broken.cards = broken.cards.filter((c) => c.id !== 'blue-3')
    broken.cards.push({ id: 'pink-1', suit: 'pink', value: 1, name: 'Level 1' })
    const problems = checkDeck(broken)
    expect(problems).toContain('Suit "blue" has 0 cards at value 3; it needs exactly one.')
    expect(problems).toContain('Card "pink-1" names a suit that is not in the deck: "pink".')
  })
})

describe('a four-suit deck', () => {
  const deck = toyDeck()
  const e = createEngine(deck)

  it('deals every card once and has a pile per suit', () => {
    const g = e.newGame(3, 6)
    expect(Object.keys(g.foundations)).toEqual(['red', 'blue', 'green', 'gold'])
    const all = [...g.stock, ...g.tableau.flatMap((p) => p.map((c) => c.id))]
    expect(new Set(all).size).toBe(40)
  })

  it('explains refusals in the deck’s own words', () => {
    const s = empty(deck)
    s.tableau[0] = [{ id: 'red-5', up: true }]
    s.waste = ['red-4']
    const v = e.canMove(s, { pile: 'waste' }, { pile: 'tableau', col: 0 })
    expect(v.ok).toBe(false)
    if (!v.ok) expect(v.reason).toBe('Both cards are Red. Alternate the teams: a Level 4 goes on Level 5 (Blue) or Level 5 (Green) or Level 5 (Gold).')
    s.waste = ['gold-4']
    expect(e.canMove(s, { pile: 'waste' }, { pile: 'tableau', col: 0 })).toEqual({ ok: true })
    s.waste = ['blue-6']
    const empt = e.canMove(s, { pile: 'waste' }, { pile: 'tableau', col: 1 })
    if (!empt.ok) expect(empt.reason).toMatch(/^Only a captain \(Level 10 \(Red\) or .*\) can take an empty column\. A Level 6 \(Blue\) cannot\.$/)
    expect(e.hint({ ...empty(deck), foundations: Object.fromEntries(deck.suits.map((x) => [x.id, deck.cards.filter((c) => c.suit === x.id).map((c) => c.id)])) }).why).toBe('Every level is home. Well done.')
  })

  it('wins some deals by the hints, and every win replays', () => {
    let wins = 0
    for (let seed = 1; seed <= 60; seed++) {
      const p = playout(e, seed, 6)
      if (!p.won) continue
      wins++
      const r = replay(e, seed, 6, JSON.parse(JSON.stringify(p.log)))
      expect(r.ok && r.won).toBe(true)
    }
    expect(wins).toBeGreaterThan(3)
  })
})

describe('house rules', () => {
  const deck = toyDeck(3, 8)

  it('standard rules are draw one, unlimited redeals, the top card into an empty column', () => {
    expect(STANDARD_RULES).toEqual({ draw: 1, redeals: null, emptyColumn: 'top' })
    expect(isStandard({ ...STANDARD_RULES })).toBe(true)
    expect(isStandard({ ...STANDARD_RULES, draw: 3 })).toBe(false)
  })

  it('draw three turns three and leaves the third on top', () => {
    const e = createEngine(deck, { ...STANDARD_RULES, draw: 3 })
    const s = { ...empty(deck), stock: ['a', 'b', 'c', 'd'] }
    const n = e.draw(s)!
    expect(n.stock).toEqual(['a'])
    expect(n.waste).toEqual(['d', 'c', 'b'])
    expect(e.draw(n)!.waste).toEqual(['d', 'c', 'b', 'a'])
  })

  it('limits redeals when the rules say so', () => {
    const e = createEngine(deck, { ...STANDARD_RULES, redeals: 1 })
    const s = { ...empty(deck), waste: ['a', 'b'] }
    const once = e.draw(s)!
    expect(once.passes).toBe(1)
    expect(e.draw({ ...once, stock: [], waste: ['a', 'b'] })).toBeNull()
    expect(createEngine(deck).draw({ ...once, stock: [], waste: ['a', 'b'] })).not.toBeNull()
  })

  it('lets any card into an empty column under the relaxed rule', () => {
    const relaxed = createEngine(deck, { ...STANDARD_RULES, emptyColumn: 'any' })
    const s = { ...empty(deck), waste: ['red-3'] }
    expect(createEngine(deck).canMove(s, { pile: 'waste' }, { pile: 'tableau', col: 0 }).ok).toBe(false)
    expect(relaxed.canMove(s, { pile: 'waste' }, { pile: 'tableau', col: 0 })).toEqual({ ok: true })
  })

  it('a ranked replay under standard rules refuses a move only the relaxed rule allows', () => {
    const relaxed = createEngine(deck, { ...STANDARD_RULES, emptyColumn: 'any' })
    const standard = createEngine(deck)
    // Find a deal where the relaxed engine's first legal move into an empty column happens.
    for (let seed = 1; seed < 200; seed++) {
      const p = playout(relaxed, seed, 4)
      const i = p.log.findIndex((a, k) => {
        if (a.t !== 'm' || a.to.pile !== 'tableau') return false
        let st = relaxed.newGame(seed, 4)
        for (const b of p.log.slice(0, k)) st = (b.t === 'd' ? relaxed.draw(st) : relaxed.move(st, b.from, b.to))!
        return st.tableau[a.to.col].length === 0 && !standard.canMove(st, a.from, a.to).ok
      })
      if (i < 0) continue
      const r = replay(standard, seed, 4, p.log)
      expect(r.ok).toBe(false)
      return
    }
    throw new Error('no deal used the relaxed rule')
  })
})

describe('the engine stands alone', () => {
  it('imports nothing from the app, the Worker or any deck', () => {
    const dir = new URL('./', import.meta.url)
    let seen = 0
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.ts'))) {
      const src = readFileSync(new URL(f, dir), 'utf8')
      const imports = [...src.matchAll(/^import .* from '([^']+)'$/gm)].map((m) => m[1])
      seen += imports.length
      for (const i of imports) expect(i.startsWith('./') || i.startsWith('node:') || i === 'vitest', `${f} imports ${i}`).toBe(true)
    }
    expect(seen).toBeGreaterThan(5)
  })
})
