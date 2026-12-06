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
import { DECK_ROWS, nationDeck, rankExamples } from './deck'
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
  'nz-arms': true,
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

describe('modules/nz rulings (Harry, 20261206: "Agree with your recommendations and proceed")', () => {
  const nz = nationDeck('nz')
  const at = (value: number) => nz.rows[value - 1]
  const abbrs = (value: number) => [at(value).rnzn.abbr, at(value).nza.abbr, at(value).rnzaf.abbr]
  it('three suits of fifteen: 45 cards, faces A, 2 to 12, J, Q, K', () => {
    expect(nz.services).toEqual(['rnzn', 'nza', 'rnzaf'])
    expect(nz.topValue).toBe(15)
    expect(nz.cards).toHaveLength(45)
    expect(nz.faces).toEqual(['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', 'J', 'Q', 'K'])
  })
  it('the Aces are ORT, PTE and AC; card 2 puts Lance Corporal (OR-3) beside ABR and LAC (OR-2), with a note', () => {
    expect(abbrs(1)).toEqual(['ORT', 'PTE', 'AC'])
    expect(abbrs(2)).toEqual(['ABR', 'LCPL', 'LAC'])
    expect(at(2).nza.code).toBe('OR-3')
    expect(at(2).nza.note).toMatch(/rank poster/)
  })
  it('OR-8 is left out: Warrant Officer Class Two is in the guide, not the deck', () => {
    expect(nz.codes).not.toContain('OR-8')
    expect(ranksOf('nz').find((r) => r.id === 'nza-wo2')!.note).toMatch(/Not in the deck/)
  })
  it('OF-1 is two rows: Ensign, Second Lieutenant and Pilot Officer, then Sub Lieutenant, Lieutenant and Flying Officer', () => {
    expect(abbrs(7)).toEqual(['ENS', '2LT', 'PLTOFF'])
    expect(abbrs(8)).toEqual(['SLT', 'LT', 'FGOFF'])
  })
  it('the traps: a Navy Lieutenant is an Army Captain (9); a Navy Captain is a Colonel and a Group Captain (12)', () => {
    expect(abbrs(9)).toEqual(['LT', 'CAPT', 'FLTLT'])
    expect(abbrs(12)).toEqual(['CAPT', 'COL', 'GPCAPT'])
  })
  it('the Kings are three-star, and the words say so', () => {
    expect(abbrs(15)).toEqual(['VADM', 'LTGEN', 'AM'])
    expect(nz.codes[nz.codes.length - 1]).toBe('OF-8')
    expect(MODULES.nz.words.top).toBe('three-star officer')
    expect(rankExamples('nz')).toMatchObject({ topShort: 'three-star', kings: ['Vice Admiral', 'Lieutenant General', 'Air Marshal'] })
    expect(rankExamples('au').topShort).toBe('four-star')
  })
  it('no cadet or Midshipman row, and none in the guide (their badges are unconfirmed)', () => {
    expect(ranksOf('nz').some((r) => /cadet|midshipman/i.test(r.name))).toBe(false)
  })
  it('the St Edward\'s Crown on every New Zealand board; the Navy flag boards wear five-pointed stars and the sword and baton', () => {
    expect(MODULES.nz.crown).toBe('st-edward')
    for (const v of [13, 14, 15]) expect(at(v).rnzn.insignia).toMatchObject({ kind: 'navy-board', emblem: 'sword-baton', stars: v - 12, starPoints: 5 })
  })
  it('the Army\'s Warrant Officer Class One wears New Zealand\'s Arms; the Navy and Air Force warrant officers the Royal Arms', () => {
    expect([at(6).rnzn.insignia.kind, at(6).nza.insignia.kind, at(6).rnzaf.insignia.kind]).toEqual(['royal-arms', 'nz-arms', 'royal-arms'])
  })
  it('the June 2026 Air Force names, with the old ones in the notes', () => {
    expect([at(1).rnzaf.name, at(2).rnzaf.name]).toEqual(['Aviator Classification', 'Leading Aviator Classification'])
    expect(at(2).rnzaf.note).toMatch(/Leading Aircraftman/)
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
