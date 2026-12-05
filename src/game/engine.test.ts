import { describe, expect, it } from 'vitest'
import { cardDef, CARD_FACES, DECK, DECK_ROWS, TOP_VALUE, type CardDef } from '../data/deck'
import { RANKS, SERVICES } from '../data/ranks'
import {
  autoFinishStep,
  canAutoFinish,
  canMove,
  COLUMNS,
  draw,
  hint,
  isWon,
  move,
  newGame,
  type GameState,
  type Source,
  type Target,
  withArticle,
} from './engine'

function empty(): GameState {
  return {
    seed: 0,
    stock: [],
    waste: [],
    foundations: { navy: [], army: [], raaf: [] },
    tableau: Array.from({ length: COLUMNS }, () => []),
    moves: 0,
    passes: 0,
  }
}

function allIds(s: GameState): string[] {
  return [
    ...s.stock,
    ...s.waste,
    ...SERVICES.flatMap((sv) => s.foundations[sv]),
    ...s.tableau.flatMap((p) => p.map((c) => c.id)),
  ]
}

describe('rank data', () => {
  it('has a rank from the right service in every deck row', () => {
    for (const row of DECK_ROWS) {
      for (const service of SERVICES) expect(row[service].service).toBe(service)
    }
    const ids = DECK_ROWS.flatMap((row) => SERVICES.map((s) => row[s].id))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('never gives one service two ranks at the same level', () => {
    const keys = RANKS.map((r) => `${r.service}/${r.code}`)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('pins the equivalences a learner most often gets wrong', () => {
    const at = (id: string) => RANKS.find((r) => r.id === id)!.code
    // Army Captain is a Navy Lieutenant; Navy Captain is an Army Colonel.
    expect(at('army-capt')).toBe(at('navy-leut'))
    expect(at('navy-capt')).toBe(at('army-col'))
    expect(at('navy-capt')).toBe(at('raaf-gpcapt'))
    // One-star level: Commodore, Brigadier, Air Commodore.
    expect(at('navy-cdre')).toBe('O-7')
    expect(at('army-brig')).toBe('O-7')
    expect(at('raaf-aircdre')).toBe('O-7')
    // Warrant officers.
    expect(at('army-wo1')).toBe(at('navy-wo'))
    expect(at('army-wo2')).toBe(at('raaf-fsgt'))
    expect(at('army-wo2')).toBe(at('navy-cpo'))
  })
})

describe('deck', () => {
  it('is three suits of eighteen, Ace to King', () => {
    expect(DECK).toHaveLength(54)
    expect(TOP_VALUE).toBe(18)
    expect(CARD_FACES).toEqual(['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', 'J', 'Q', 'K'])
    for (const service of SERVICES) {
      expect(DECK.filter((c) => c.service === service).map((c) => c.value)).toEqual(
        Array.from({ length: 18 }, (_, i) => i + 1),
      )
    }
  })

  it('puts equivalent ranks on the same card value', () => {
    for (let v = 1; v <= TOP_VALUE; v++) {
      const codes = new Set(DECK.filter((c) => c.value === v).map((c) => c.rank.code))
      // The 2 is the one row that spans two codes (ruling: Harry, 20261205).
      expect(codes.size).toBe(v === 2 ? 2 : 1)
    }
  })

  it('starts at E-2 and pairs Lance Corporal with Able Seaman and Leading Aircraftman', () => {
    expect(SERVICES.map((s) => DECK_ROWS[0][s].id)).toEqual(['navy-smn', 'army-pte', 'raaf-ac'])
    expect(SERVICES.map((s) => DECK_ROWS[1][s].id)).toEqual(['navy-ab', 'army-lcpl', 'raaf-lac'])
    expect(SERVICES.map((s) => DECK_ROWS[2][s].code)).toEqual(['E-5', 'E-5', 'E-5'])
    expect(SERVICES.map((s) => DECK_ROWS[TOP_VALUE - 1][s].code)).toEqual(['O-10', 'O-10', 'O-10'])
  })

  it('carries the E-10 appointments and the O-0 and O-1 officers between E-9 and O-2 (Harry, 20261205)', () => {
    expect([6, 7, 8, 9, 10].map((v) => DECK_ROWS[v - 1].army.code)).toEqual(['E-9', 'E-10', 'O-0', 'O-1', 'O-2'])
    expect(SERVICES.map((s) => DECK_ROWS[6][s].id)).toEqual(['navy-won', 'army-rsma', 'raaf-woffaf'])
    expect(SERVICES.map((s) => DECK_ROWS[7][s].id)).toEqual(['navy-midn', 'army-ocdt', 'raaf-offcdt'])
    expect(SERVICES.map((s) => DECK_ROWS[8][s].id)).toEqual(['navy-aslt', 'army-2lt', 'raaf-pltoff'])
  })
})

describe('new game', () => {
  it('deals 28 cards to seven columns with the last card face up', () => {
    const g = newGame(42, 7)
    expect(g.tableau.map((p) => p.length)).toEqual([1, 2, 3, 4, 5, 6, 7])
    for (const pile of g.tableau) {
      pile.forEach((c, i) => expect(c.up).toBe(i === pile.length - 1))
    }
    expect(g.stock).toHaveLength(26)
    expect(new Set(allIds(g)).size).toBe(54)
  })

  it('deals six columns by default, leaving 33 in the stock', () => {
    const g = newGame(42)
    expect(g.tableau.map((p) => p.length)).toEqual([1, 2, 3, 4, 5, 6])
    expect(g.stock).toHaveLength(33)
  })

  it('is repeatable from its seed', () => {
    expect(newGame(7)).toEqual(newGame(7))
    expect(newGame(7)).not.toEqual(newGame(8))
  })
})

describe('tableau rules', () => {
  const put = (s: GameState, col: number, ...ids: string[]) => {
    s.tableau[col] = ids.map((id) => ({ id, up: true }))
  }
  const waste: Source = { pile: 'waste' }
  const col = (c: number): Target => ({ pile: 'tableau', col: c })

  it('accepts the next rank down from another service', () => {
    const s = empty()
    put(s, 0, 'army-12') // Major, O-4
    s.waste = ['navy-11'] // Lieutenant, O-3
    expect(canMove(s, waste, col(0))).toEqual({ ok: true })
    s.waste = ['raaf-11'] // Flight Lieutenant, O-3
    expect(canMove(s, waste, col(0))).toEqual({ ok: true })
  })

  it('refuses the same service and explains the alternation', () => {
    const s = empty()
    put(s, 0, 'army-12')
    s.waste = ['army-11'] // Army Captain on Army Major
    const v = canMove(s, waste, col(0))
    expect(v.ok).toBe(false)
    if (!v.ok) {
      expect(v.reason).toContain('Both cards are Army')
      expect(v.reason).toContain('Lieutenant Commander (Navy) or Squadron Leader (Air Force)')
    }
  })

  it('refuses a rank that is not exactly one level down and names the right ones', () => {
    const s = empty()
    put(s, 0, 'navy-14') // Navy Captain, O-6
    s.waste = ['army-11'] // Army Captain, O-3
    const v = canMove(s, waste, col(0))
    expect(v.ok).toBe(false)
    if (!v.ok) {
      expect(v.reason).toContain('Captain (Army, O-3) goes on the next rank up in another service: Lieutenant Commander (Navy) or Squadron Leader (Air Force)')
      // Both services have a Captain, so the card underneath is named with its service.
      expect(v.reason).toContain('That card is a Captain (Navy, O-6).')
    }
  })

  it('uses "an" before ranks that start with a vowel', () => {
    const s = empty()
    put(s, 0, 'navy-17') // Vice Admiral, O-9
    s.waste = ['raaf-15'] // Air Commodore, O-7: two levels down
    const v = canMove(s, waste, col(0))
    expect(v.ok).toBe(false)
    if (!v.ok) {
      expect(v.reason).toMatch(/^An Air Commodore/)
      expect(v.reason).toContain('That card is a Vice Admiral (Navy, O-9).')
    }
    expect(withArticle('Admiral')).toBe('an Admiral')
    expect(withArticle('Sergeant')).toBe('a Sergeant')
  })

  it('lets only a four-star take an empty column', () => {
    const s = empty()
    s.waste = ['army-17']
    expect(canMove(s, waste, col(3)).ok).toBe(false)
    s.waste = ['raaf-18']
    expect(canMove(s, waste, col(3))).toEqual({ ok: true })
  })

  it('moves a run and turns up the card it uncovers', () => {
    const s = empty()
    s.tableau[0] = [
      { id: 'raaf-4', up: false },
      { id: 'army-14', up: true },
      { id: 'navy-13', up: true },
    ]
    put(s, 1, 'raaf-15')
    const next = move(s, { pile: 'tableau', col: 0, index: 1 }, col(1))!
    expect(next.tableau[1].map((c) => c.id)).toEqual(['raaf-15', 'army-14', 'navy-13'])
    expect(next.tableau[0]).toEqual([{ id: 'raaf-4', up: true }])
    expect(s.tableau[0]).toHaveLength(3) // original untouched
  })
})

describe('service piles', () => {
  it('start at the Ace and climb within one service', () => {
    const s = empty()
    s.waste = ['navy-2']
    const f: Target = { pile: 'foundation', service: 'navy' }
    const v = canMove(s, { pile: 'waste' }, f)
    expect(v.ok).toBe(false)
    if (!v.ok) expect(v.reason).toContain('Seaman (E-2)')
    s.waste = ['navy-1']
    const after = move(s, { pile: 'waste' }, f)!
    expect(after.foundations.navy).toEqual(['navy-1'])
  })

  it('refuses the wrong service', () => {
    const s = empty()
    s.waste = ['army-1']
    const v = canMove(s, { pile: 'waste' }, { pile: 'foundation', service: 'raaf' })
    expect(v.ok).toBe(false)
    if (!v.ok) expect(v.reason).toContain('Army pile')
  })
})

describe('stock', () => {
  it('draws one at a time and turns the waste over when empty', () => {
    let s = empty()
    s.stock = ['army-1', 'navy-1']
    s = draw(s)!
    expect(s.waste).toEqual(['navy-1'])
    s = draw(s)!
    expect(s.waste).toEqual(['navy-1', 'army-1'])
    s = draw(s)!
    expect(s.stock).toEqual(['army-1', 'navy-1'])
    expect(s.passes).toBe(1)
  })
})

describe('finishing', () => {
  it('auto-finishes an open table to a win', () => {
    let s = empty()
    // Lay each service out as one face-up column, King at the bottom.
    SERVICES.forEach((service, i) => {
      s.tableau[i] = Array.from({ length: TOP_VALUE }, (_, k) => ({ id: `${service}-${TOP_VALUE - k}`, up: true }))
    })
    expect(canAutoFinish(s)).toBe(true)
    let guard = 0
    while (!isWon(s) && guard++ < 100) s = autoFinishStep(s)!
    expect(isWon(s)).toBe(true)
  })
})

describe('hint-driven playouts', () => {
  // Play many seeded deals by following the hints; check the table never
  // loses or duplicates a card, and record how often the hint bot wins.
  it('conserves the deck on every move across 300 deals', () => {
    let wins = 0
    for (let seed = 1; seed <= 300; seed++) {
      let s = newGame(seed)
      for (let step = 0; step < 2000; step++) {
        const h = hint(s)
        if (h.kind === 'none') break
        const next = h.kind === 'draw' ? draw(s) : move(s, h.from, h.to)
        expect(next).not.toBeNull()
        s = next!
        const ids = allIds(s)
        expect(ids).toHaveLength(54)
        expect(new Set(ids).size).toBe(54)
      }
      if (isWon(s)) wins++
    }
    // The bot is naive (it won 22% at six columns on the 45-card deck, 19% on the 54-card one); this only
    // guards against the rules becoming impossible.
    expect(wins).toBeGreaterThan(45)
    console.log(`hint bot won ${wins}/300 deals`)
  }, 30_000)

  it('names every card in a way the UI can show', () => {
    for (const c of DECK) expect((cardDef(c.id) as CardDef).rank.name.length).toBeGreaterThan(0)
  })
})
