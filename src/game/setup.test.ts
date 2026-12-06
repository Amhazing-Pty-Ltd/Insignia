// Single-service decks (one service in four playing-card suits, red on black),
// the five levels and the setup the new game screen remembers.

import { describe, expect, it } from 'vitest'
import { checkDeck } from '../../engine/conformance'
import { pickWinnableDeal, solve } from '../../engine/solver'
import { CARDS_SETUP, DEFAULT_SETUP, isRankable, levelLabelOf, LEVELS, rankedColumns, setupFor, STANDARD_HOUSE_RULES } from '../../shared/schema'
import { cardsFor, deckFor, PLAIN_DECK, PLAIN_ENGINE_DECK, TOP_VALUE } from '../data/deck'
import { parseSetup } from '../lib/progress'
import { gameEngine } from './engine'
import type { GameState } from './engine'
import { replay, type Action } from './replay'

const navy = gameEngine('navy', STANDARD_HOUSE_RULES, 'au')

/** A table with one card face up in column 0 and another in column 1. */
function table(over: string, under: string): GameState {
  const g = navy.newGame(1, 5)
  return { ...g, stock: [], waste: [], tableau: [[{ id: under, up: true }], [{ id: over, up: true }], [], [], []] }
}

describe('single-service decks', () => {
  for (const play of ['navy', 'army', 'raaf'] as const)
    it(`${play}: four suits of the one service, every rank in each, a sound deck`, () => {
      const deck = deckFor(play, 'au')
      expect(checkDeck(deck)).toEqual([])
      expect(deck.cards).toHaveLength(4 * TOP_VALUE)
      expect(deck.suits.map((s) => s.group)).toEqual(['black', 'red', 'red', 'black'])
      expect(new Set(cardsFor(play, 'au').map((c) => c.service))).toEqual(new Set([play]))
    })

  it('stacks red on black, one rank up', () => {
    // Navy 5 of hearts (red) on Navy 6 of spades (black).
    const s = table('navy-5-h', 'navy-6-s')
    expect(navy.canMove(s, { pile: 'tableau', col: 1, index: 0 }, { pile: 'tableau', col: 0 })).toEqual({ ok: true })
  })

  it('refuses red on red, and says it in colours', () => {
    const s = table('navy-5-h', 'navy-6-d')
    const v = navy.canMove(s, { pile: 'tableau', col: 1, index: 0 }, { pile: 'tableau', col: 0 })
    expect(v.ok).toBe(false)
    if (!v.ok) {
      expect(v.reason).toMatch(/^Both cards are red\. Alternate the colours:/)
      // The cards it names are the black ones.
      expect(v.reason).toContain('(Spades)')
      expect(v.reason).toContain('(Clubs)')
      expect(v.reason).not.toContain('(Diamonds)')
    }
  })

  it('leaves the tri-service rule alone: another service, by name', () => {
    const tri = gameEngine('tri', STANDARD_HOUSE_RULES, 'au')
    const g = tri.newGame(1, 5)
    const s: GameState = { ...g, stock: [], waste: [], tableau: [[{ id: 'navy-6', up: true }], [{ id: 'navy-5', up: true }], [], [], []] }
    const v = tri.canMove(s, { pile: 'tableau', col: 1, index: 0 }, { pile: 'tableau', col: 0 })
    expect(v.ok).toBe(false)
    if (!v.ok) expect(v.reason).toMatch(/^Both cards are Navy\. Alternate the services:/)
  })

  it('can be won by following the hints', () => {
    let wins = 0
    for (let seed = 1; seed <= 40; seed++) {
      let s = navy.newGame(seed, 6)
      for (let i = 0; i < 3000 && !navy.isWon(s); i++) {
        const h = navy.hint(s)
        if (h.kind === 'none') break
        const next = h.kind === 'draw' ? navy.draw(s) : navy.move(s, h.from, h.to)
        if (!next) break
        s = next
      }
      if (navy.isWon(s)) wins++
    }
    // The bot wins 46% of 1,000 deals at six columns (docs/design.md).
    expect(wins).toBeGreaterThan(8)
  }, 30_000)
})

describe('draw three hints', () => {
  it('stop asking for the stock once nothing in it can surface and play', () => {
    const e = gameEngine('tri', { draw: 3, redeals: null, emptyColumn: 'top' }, 'au')
    for (let seed = 1; seed <= 30; seed++) {
      let s = e.newGame(seed, 6)
      let draws = 0
      for (let i = 0; i < 3000 && !e.isWon(s); i++) {
        const h = e.hint(s)
        if (h.kind === 'none') break
        if (h.kind === 'draw') draws++
        else draws = 0
        // Two full passes with nothing played means the hint was going round for ever.
        expect(draws, `seed ${seed}`).toBeLessThan(2 * 54)
        const next = h.kind === 'draw' ? e.draw(s) : e.move(s, h.from, h.to)
        if (!next) break
        s = next
      }
    }
  }, 30_000)
})

describe('levels', () => {
  it('run from Recruit to Elite, each at least as hard as the last', () => {
    expect(LEVELS.map((l) => l.name)).toEqual(['Recruit', 'Trained', 'Standard', 'Veteran', 'Elite'])
    const order = ['full', 'abbr', 'insignia']
    for (let i = 1; i < LEVELS.length; i++) {
      expect(LEVELS[i].columns).toBeGreaterThanOrEqual(LEVELS[i - 1].columns)
      expect(order.indexOf(LEVELS[i].labelMode)).toBeGreaterThanOrEqual(order.indexOf(LEVELS[i - 1].labelMode))
    }
  })

  it('deal a single-service game one column wider', () => {
    expect(setupFor('tri', 3, 'au').columns).toBe(6)
    expect(setupFor('army', 3, 'au').columns).toBe(7)
  })

  it('rank Trained to Elite, tri-service and single-service, on the standard rules only', () => {
    for (const play of ['tri', 'navy', 'army', 'raaf'] as const)
      expect(LEVELS.map((l) => isRankable(setupFor(play, l.value, 'au'), 'au'))).toEqual([false, true, true, true, true])
    expect(isRankable({ ...setupFor('tri', 3, 'au'), columns: 8 }, 'au')).toBe(false)
    expect(isRankable({ ...setupFor('navy', 3, 'au'), columns: 5 }, 'au')).toBe(false)
    expect(isRankable({ ...setupFor('tri', 3, 'au'), rules: { draw: 3, redeals: null, emptyColumn: 'top' } }, 'au')).toBe(false)
  })

  it('give every ranked level a board: its columns are a ranked size', () => {
    for (const play of ['tri', 'navy'] as const)
      for (const l of LEVELS.slice(1)) expect(rankedColumns(play, 'au')).toContain(setupFor(play, l.value, 'au').columns)
  })
})

describe('the remembered setup', () => {
  it('starts a new player at Trained, tri-service', () => {
    expect(parseSetup(undefined, undefined, undefined, 'au')).toEqual(DEFAULT_SETUP)
    expect(DEFAULT_SETUP).toMatchObject({ play: 'tri', level: 2 })
  })

  it('turns the old deal size setting into the nearest level', () => {
    expect(parseSetup(undefined, 5, 'full', 'au')).toMatchObject({ level: 2, columns: 5 })
    expect(parseSetup(undefined, 7, 'abbr', 'au')).toMatchObject({ level: 4, columns: 7 })
    // Six columns with Training labels is no level: it comes back as Custom.
    expect(parseSetup(undefined, 6, 'full', 'au')).toMatchObject({ level: 0, columns: 6, labelMode: 'full' })
  })

  it('rebuilds a level from the level, and keeps a custom setup field by field', () => {
    expect(parseSetup(JSON.stringify({ play: 'raaf', level: 4, columns: 99 }), undefined, undefined, 'au')).toEqual(setupFor('raaf', 4, 'au'))
    const custom = { play: 'army', level: 0, columns: 8, labelMode: 'insignia', rules: { draw: 3, redeals: 2, emptyColumn: 'any' } }
    expect(parseSetup(JSON.stringify(custom), undefined, undefined, 'au')).toEqual(custom)
    expect(parseSetup(JSON.stringify({ ...custom, columns: 40, rules: { draw: 9 } }), undefined, undefined, 'au')).toMatchObject({ columns: 6, rules: STANDARD_HOUSE_RULES })
    expect(parseSetup('not json', undefined, undefined, 'au')).toEqual(DEFAULT_SETUP)
  })
})

describe('single-service ranked wins', () => {
  it('replay on their own kind of deck, not the tri-service one', () => {
    // Play a Navy deal to a win by the hints, keeping the log, then replay it as the Worker does.
    let found = false
    for (let seed = 1; seed <= 40 && !found; seed++) {
      let s = navy.newGame(seed, 7)
      const log: Action[] = []
      for (let i = 0; i < 3000 && !navy.isWon(s); i++) {
        const h = navy.hint(s)
        if (h.kind === 'none') break
        const a: Action = h.kind === 'draw' ? { t: 'd' } : { t: 'm', from: h.from, to: h.to }
        const next = a.t === 'd' ? navy.draw(s) : navy.move(s, a.from, a.to)
        if (!next) break
        s = next
        log.push(a)
      }
      if (!navy.isWon(s)) continue
      found = true
      const json = JSON.parse(JSON.stringify(log))
      const r = replay(seed, 7, json, 'navy')
      expect(r.ok && r.won).toBe(true)
      // (The Army deck shuffles to the same positions, so the same moves win it too. That is
      // harmless: the server stores what each run was dealt as, and replays it as that.)
      expect(replay(seed, 7, json, 'tri').ok).toBe(false)
    }
    expect(found).toBe(true)
  }, 30_000)
})

describe('playing cards', () => {
  it('is an ordinary 52-card deck, a sound one, and never ranked', () => {
    expect(PLAIN_DECK).toHaveLength(52)
    expect(checkDeck(PLAIN_ENGINE_DECK)).toEqual([])
    expect(PLAIN_ENGINE_DECK.cards.find((c) => c.id === 'card-12-h')?.name).toBe('Queen of Hearts')
    expect(isRankable(CARDS_SETUP, 'au')).toBe(false)
    expect(levelLabelOf(CARDS_SETUP, 'au')).toBe('Playing cards')
  })

  it('deals seven columns and the solver proves deals winnable', () => {
    const e = gameEngine('cards', STANDARD_HOUSE_RULES, 'au')
    const s = e.newGame(1, 7)
    expect(s.tableau.map((p) => p.length)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(s.stock).toHaveLength(24)
    let seed = 1
    const pick = pickWinnableDeal(e, 7, () => seed++)
    expect(pick.outcome).toBe('won')
    const r = solve(e, e.newGame(pick.seed, 7))
    expect(r.outcome).toBe('won')
  })

  it('a remembered playing-card setup reads back as one', () => {
    expect(parseSetup(JSON.stringify(CARDS_SETUP), undefined, undefined, 'au')).toEqual(CARDS_SETUP)
  })
})
