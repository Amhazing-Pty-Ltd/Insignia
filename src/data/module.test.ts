// Every nation's module config files are whole: the conformance check each
// nation's module passes (docs/plan-nations-engine.md). JSON carries no
// types, so this is what stands between a typo in modules/au/*.json and a
// broken table.

import { describe, expect, it } from 'vitest'
import { checkDeck } from '../../engine/conformance'
import AU from '../../modules/au/module.json'
import AU_RANKS from '../../modules/au/ranks.json'
import { MODULES, NATIONS } from '../../shared/nations'
import type { InsigniaSpec } from '../insignia/spec'
import { DECK_ROWS, nationDeck } from './deck'
import { ranksOf } from './ranks'

/** Every insignia kind the renderer draws. A missing key here fails to compile. */
const KINDS: Record<InsigniaSpec['kind'], true> = {
  blank: true,
  'army-officer': true,
  'army-cadet': true,
  chevrons: true,
  crown: true,
  arms: true,
  knot: true,
  anchor: true,
  'crossed-anchors': true,
  'anchor-wreath': true,
  'navy-lace': true,
  'navy-board': true,
  'navy-midshipman': true,
  'raaf-lace': true,
  'raaf-cadet': true,
  'royal-arms': true,
  propeller: true,
  'star-lace': true,
  'star-buttons': true,
  'chevron-stack': true,
  'braid-board': true,
  'plaited-board': true,
  'scalloped-board': true,
  'star-bars': true,
}

for (const n of NATIONS) {
  const mod = MODULES[n.value]
  const ranks = ranksOf(n.value)
  const suitIds = mod.suits.map((s) => s.id as string)
  const byId = new Map(ranks.map((r) => [r.id, r]))

  describe(`modules/${n.value}`, () => {
    it('names itself and its address', () => {
      expect(mod.id).toBe(n.value)
      expect(mod.path).toBe(`/${mod.id}`)
      expect(Number.isInteger(mod.deckVersion) && mod.deckVersion > 0).toBe(true)
    })

    it('has distinct suits with a name, short name, colour and board style', () => {
      expect(new Set(suitIds).size).toBe(suitIds.length)
      for (const s of mod.suits) {
        expect(s.name && s.short, s.id).toBeTruthy()
        expect(s.colour, s.id).toMatch(/^#[0-9a-f]{6}$/i)
        expect(['navy', 'army', 'air'], `${s.id} board`).toContain(s.board)
      }
    })

    it('every rank is well formed', () => {
      expect(byId.size, 'rank ids are unique').toBe(ranks.length)
      for (const r of ranks) {
        expect(suitIds, `${r.id} service`).toContain(r.service)
        expect(mod.codeOrder, `${r.id} code`).toContain(r.code)
        expect(r.name && r.abbr && r.describe, `${r.id} text`).toBeTruthy()
        expect(KINDS[r.insignia.kind as InsigniaSpec['kind']], `${r.id} insignia ${r.insignia.kind}`).toBe(true)
      }
    })

    it('every deck row has one known rank per suit, and no row is junior to the one below', () => {
      const order = (code: string) => mod.codeOrder.indexOf(code)
      mod.rows.forEach((row, i) => {
        for (const suit of suitIds) {
          const rank = byId.get(row[suit])
          expect(rank, `row ${i + 1} ${suit}: ${row[suit]}`).toBeDefined()
          expect(rank!.service, `row ${i + 1} ${suit}`).toBe(suit)
          if (i > 0) {
            const below = byId.get(mod.rows[i - 1][suit])!
            expect(order(rank!.code), `row ${i + 1} ${suit} is not junior to row ${i}`).toBeGreaterThanOrEqual(order(below.code))
          }
        }
      })
    })

    it('has every word the engine explains moves with', () => {
      for (const key of ['pile', 'suit', 'suits', 'unit', 'top', 'topReason', 'bottom', 'promote'] as const) {
        expect(mod.words[key], key).toBeTruthy()
      }
    })

    it('passes the engine conformance check', () => {
      expect(checkDeck(nationDeck(n.value).deck)).toEqual([])
    })

    it('has whole saluting rules, if any (Who salutes?)', () => {
      const s = mod.salute
      if (!s) return
      for (const code of [...s.officers, ...s.juniorOfficers]) expect(mod.codeOrder, code).toContain(code)
      for (const code of s.juniorOfficers) expect(s.officers, code).toContain(code)
      const ids = new Set(ranksOf(n.value).map((r) => r.id))
      for (const [id, status] of Object.entries(s.ranks ?? {})) {
        expect(ids.has(id), id).toBe(true)
        expect(['officer', 'training', 'other', 'unsettled']).toContain(status)
      }
      expect(s.lines.other).toBeTruthy()
      expect(s.lines.training).toBeTruthy()
    })

    it('no two cards of one service wear the same board', () => {
      for (const service of nationDeck(n.value).services) {
        const boards = nationDeck(n.value).rows.map((row) => JSON.stringify(row[service].insignia))
        expect(new Set(boards).size, service).toBe(boards.length)
      }
    })
  })
}

describe('modules/au rows', () => {
  it('climb strictly: every Australian card outranks the one below', () => {
    const order = (code: string) => AU.codeOrder.indexOf(code)
    DECK_ROWS.forEach((row, i) => {
      if (i === 0) return
      for (const s of ['navy', 'army', 'raaf'] as const) expect(order(row[s].code), `row ${i + 1} ${s}`).toBeGreaterThan(order(DECK_ROWS[i - 1][s].code))
    })
  })
})

describe('modules/uk rulings', () => {
  const uk = nationDeck('uk')
  const at = (value: number) => uk.rows[value - 1]
  it('Flight Sergeant takes card 5 and Chief Technician card 4 (Harry, 20261206)', () => {
    expect(at(5).raf.name).toBe('Flight Sergeant')
    expect(at(4).raf.name).toBe('Chief Technician')
  })
  it('the Midshipman is the Royal Navy\'s 7, beside Second Lieutenant and Pilot Officer', () => {
    expect([at(7).rn.name, at(7).ba.name, at(7).raf.name]).toEqual(['Midshipman', 'Second Lieutenant', 'Pilot Officer'])
  })
  it('the RAF\'s Ace is Air Specialist (Class 2)', () => {
    expect(at(1).raf.name).toBe('Air Specialist (Class 2)')
  })
  it('deals six to eight columns: four suits', () => {
    expect(uk.services).toHaveLength(4)
  })
})

describe('modules/cl rulings (Harry, 20261206: "Go with your recommendations")', () => {
  const cl = nationDeck('cl')
  const at = (value: number) => cl.rows[value - 1]
  const names = (value: number) => [at(value).ach.name, at(value).ech.name, at(value).fach.name]
  it('three suits of eighteen, so Chile deals at Australia\'s sizes', () => {
    expect(cl.services).toEqual(['ach', 'ech', 'fach'])
    expect(cl.topValue).toBe(18)
  })
  it('the Ace is Marinero 1°, Cabo and Cabo, coded OR-2', () => {
    expect(names(1)).toEqual(['Marinero 1°', 'Cabo', 'Cabo'])
    expect(cl.services.map((s) => at(1)[s].code)).toEqual(['OR-2', 'OR-2', 'OR-2'])
  })
  it('three OF-1 rows, junior to senior: Guardiamarina, Subteniente, Teniente 2°', () => {
    expect([8, 9, 10].map((v) => at(v).ach.name)).toEqual(['Guardiamarina', 'Subteniente', 'Teniente 2°'])
    for (const v of [8, 9, 10]) expect(cl.services.map((s) => at(v)[s].code)).toEqual(['OF-1', 'OF-1', 'OF-1'])
  })
  it('the Armada\'s Teniente 1° is an Army Capitán (card 11)', () => {
    expect(names(11)).toEqual(['Teniente 1°', 'Capitán', 'Capitán de Bandada'])
  })
  it('Brigadier and Comodoro keep their row and are noted as titles; the Brigadier wears four stars, the General de Brigada two', () => {
    expect(names(15)).toEqual(['Comodoro', 'Brigadier', 'Comodoro'])
    for (const s of cl.services) expect(at(15)[s].note, s).toMatch(/title, not a grade/)
    expect(at(15).ech.insignia).toEqual({ kind: 'plaited-board', stars: 4 })
    expect(at(16).ech.insignia).toEqual({ kind: 'scalloped-board', stars: 2 })
  })
  it('the Kings are the four-stars, each its service\'s Commander-in-Chief', () => {
    expect(names(18)).toEqual(['Almirante', 'General de Ejército', 'General del Aire'])
  })
  it('no cadets in the guide', () => {
    expect(ranksOf('cl').some((r) => /cadet/i.test(r.name))).toBe(false)
  })
  it('the Army Mayor\'s star is marked unconfirmed', () => {
    expect(at(12).ech.note).toMatch(/inferred/)
  })
  it('every abbreviation is short enough for the index band', () => {
    for (const r of ranksOf('cl')) expect(r.abbr.length, r.id).toBeLessThanOrEqual(4)
  })
})

describe('telling the deck apart', () => {
  it('no two cards of one service wear the same board (the acting A tells ASLT from SBLT)', () => {
    for (const service of ['navy', 'army', 'raaf'] as const) {
      const boards = DECK_ROWS.map((row) => JSON.stringify(row[service].insignia))
      expect(new Set(boards).size, service).toBe(boards.length)
    }
    const aslt = AU_RANKS.find((r) => r.id === 'navy-aslt')!
    expect(aslt.insignia).toMatchObject({ kind: 'navy-lace', acting: true })
    expect(aslt.describe).toMatch(/real board has no A/)
  })
})
