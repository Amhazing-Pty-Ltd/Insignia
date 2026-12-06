import { describe, expect, it } from 'vitest'
import { DECK_CODES, DECK_ROWS, deckValue, nationDeck } from '../data/deck'
import { NATIONS } from '../../shared/nations'
import { RANKS } from '../data/ranks'
import { LEVELS, NONE, explain, isLevel, makeTest, rankById, viewOf, type Level } from './quiz'

const SEEDS = Array.from({ length: 200 }, (_, i) => i * 7919 + 1)
const badge = (id: string) => {
  const r = rankById(id)!
  return `${r.service}:${JSON.stringify(r.insignia)}`
}

describe('rank test generator', () => {
  for (const level of ['deck', 'all'] as Level[]) {
    it(`${level}: always a full set of answerable questions`, () => {
      for (const seed of SEEDS) {
        const keys = makeTest(level, seed)
        expect(keys).toHaveLength(LEVELS[level].questions)
        expect(new Set(keys.map((k) => k.rankId)).size).toBe(keys.length) // no rank asked twice
        for (const k of keys) {
          expect(k.options).toContain(k.answer)
          expect(new Set(k.options).size).toBe(k.options.length)
          const subject = rankById(k.rankId)!
          if (k.kind === 'identify') {
            expect(k.answer).toBe(k.rankId)
            // No other option wears the same badge, or the question would have two answers.
            for (const o of k.options) if (o !== k.answer) expect(badge(o)).not.toBe(badge(k.answer))
          } else {
            expect(k.target).not.toBe(subject.service)
            // The deck level pairs by card row; the all level by ADF code.
            const truth =
              level === 'deck'
                ? [DECK_ROWS[deckValue(subject.id) - 1][k.target!]]
                : RANKS.filter((r) => r.service === k.target && r.code === subject.code)
            expect(k.answer).toBe(truth.length ? truth[0].id : NONE)
            for (const o of k.options) if (o !== NONE) expect(rankById(o)!.service).toBe(k.target)
          }
        }
      }
    })
  }

  it('deck: asks only about deck ranks, always four options, never "none"', () => {
    for (const seed of SEEDS) {
      for (const k of makeTest('deck', seed)) {
        expect(DECK_CODES).toContain(rankById(k.rankId)!.code)
        expect(k.kind).toBe('equivalent')
        expect(k.options).toHaveLength(4)
        expect(k.options).not.toContain(NONE)
      }
    }
  })

  it('all: half identify, half equivalent, and the option count never gives the answer away', () => {
    let noneAnswers = 0
    for (const seed of SEEDS) {
      const keys = makeTest('all', seed)
      expect(keys.filter((k) => k.kind === 'identify')).toHaveLength(10)
      for (const k of keys) {
        if (k.kind === 'identify') expect(k.options).toHaveLength(4)
        else {
          expect(k.options).toHaveLength(5)
          expect(k.options[4]).toBe(NONE)
          if (k.answer === NONE) noneAnswers++
        }
      }
    }
    expect(noneAnswers).toBeGreaterThan(0) // the "no equivalent" lesson does come up
  })

  it('is repeatable from its seed and varies between seeds', () => {
    expect(makeTest('all', 42)).toEqual(makeTest('all', 42))
    expect(makeTest('all', 42)).not.toEqual(makeTest('all', 43))
  })

  it('shows the browser the badge but never the answer key', () => {
    const keys = makeTest('all', 7)
    for (let i = 0; i < keys.length; i++) {
      const view = viewOf('all', keys, i) as unknown as Record<string, unknown>
      expect(view.answer).toBeUndefined()
      expect(view.rankId).toBeUndefined()
      expect(view.name).toBeUndefined() // badge only at this level
      expect(view.spec).toEqual(rankById(keys[i].rankId)!.insignia)
    }
    expect(viewOf('deck', makeTest('deck', 7), 0).name).toMatch(/\(.+\)$/)
  })

  it('explains every answer in words', () => {
    for (const seed of SEEDS.slice(0, 20)) for (const k of makeTest('all', seed)) expect(explain(k)).toMatch(/[EO]-\d/)
  })
})

describe('isLevel', () => {
  it('accepts the test levels and nothing inherited', () => {
    expect(isLevel('deck')).toBe(true)
    expect(isLevel('all')).toBe(true)
    for (const x of ['toString', '__proto__', 'constructor', 'hasOwnProperty', '', 3, null]) expect(isLevel(x)).toBe(false)
  })
})

describe('every nation\'s rank test', () => {
  for (const n of NATIONS.filter((x) => x.value !== 'au')) {
    for (const level of ['deck', 'all'] as Level[]) {
      it(`${n.value} ${level}: a full set of answerable questions, one answer each, explained in words`, () => {
        const nation = n.value
        const rows = nationDeck(nation).rows
        const nb = (id: string) => {
          const r = rankById(id, nation)!
          return `${r.service}:${JSON.stringify(r.insignia)}`
        }
        for (const seed of SEEDS.slice(0, 60)) {
          const keys = makeTest(level, seed, nation)
          expect(keys).toHaveLength(LEVELS[level].questions)
          for (const k of keys) {
            expect(k.options).toContain(k.answer)
            const subject = rankById(k.rankId, nation)!
            if (k.kind === 'identify') {
              for (const o of k.options) if (o !== k.answer) expect(nb(o)).not.toBe(nb(k.answer))
            } else if (level === 'deck') {
              expect(k.answer).toBe(rows[deckValue(subject.id, nation) - 1][k.target!].id)
            }
            expect(explain(k, nation)).toMatch(/\w/)
          }
        }
      })
    }
  }
})
