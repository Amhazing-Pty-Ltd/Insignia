// The Australian module's config files are whole: the conformance check every
// nation's module will pass (docs/plan-nations-engine.md). JSON carries no
// types, so this is what stands between a typo in modules/au/*.json and a
// broken table.

import { describe, expect, it } from 'vitest'
import { checkDeck } from '../../engine/conformance'
import AU from '../../modules/au/module.json'
import AU_RANKS from '../../modules/au/ranks.json'
import type { InsigniaSpec } from '../insignia/spec'
import { AU_DECK, DECK_ROWS } from './deck'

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
}

const suitIds = AU.suits.map((s) => s.id)
const byId = new Map(AU_RANKS.map((r) => [r.id, r]))

describe('modules/au', () => {
  it('names itself and its address', () => {
    expect(AU.id).toBe('au')
    expect(AU.path).toBe(`/${AU.id}`)
    expect(Number.isInteger(AU.deckVersion) && AU.deckVersion > 0).toBe(true)
  })

  it('has distinct suits with a name, short name and colour', () => {
    expect(new Set(suitIds).size).toBe(suitIds.length)
    for (const s of AU.suits) {
      expect(s.name && s.short, s.id).toBeTruthy()
      expect(s.colour, s.id).toMatch(/^#[0-9a-f]{6}$/i)
    }
  })

  it('every rank is well formed', () => {
    expect(byId.size, 'rank ids are unique').toBe(AU_RANKS.length)
    for (const r of AU_RANKS) {
      expect(suitIds, `${r.id} service`).toContain(r.service)
      expect(AU.codeOrder, `${r.id} code`).toContain(r.code)
      expect(r.name && r.abbr && r.describe, `${r.id} text`).toBeTruthy()
      expect(KINDS[r.insignia.kind as InsigniaSpec['kind']], `${r.id} insignia ${r.insignia.kind}`).toBe(true)
    }
  })

  it('every deck row has one known rank per suit, and rows climb in seniority', () => {
    const order = (code: string) => AU.codeOrder.indexOf(code)
    AU.rows.forEach((row, i) => {
      for (const suit of suitIds) {
        const id = (row as Record<string, string>)[suit]
        const rank = byId.get(id)
        expect(rank, `row ${i + 1} ${suit}: ${id}`).toBeDefined()
        expect(rank!.service, `row ${i + 1} ${suit}`).toBe(suit)
        if (i > 0) {
          const below = byId.get((AU.rows[i - 1] as Record<string, string>)[suit])!
          expect(order(rank!.code), `row ${i + 1} ${suit} outranks row ${i}`).toBeGreaterThan(order(below.code))
        }
      }
    })
  })

  it('has every word the engine explains moves with', () => {
    for (const key of ['pile', 'suit', 'suits', 'unit', 'top', 'topReason', 'bottom', 'promote'] as const) {
      expect(AU.words[key], key).toBeTruthy()
    }
  })

  it('passes the engine conformance check', () => {
    expect(checkDeck(AU_DECK)).toEqual([])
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
