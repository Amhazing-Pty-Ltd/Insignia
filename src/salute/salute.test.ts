import { describe, expect, it } from 'vitest'
import { NATIONS, type Nation } from '../../shared/nations'
import { nationDeck, type CardDef } from '../data/deck'
import { answered, answerFor, drillScore, lesson, titleOf, makeRound, offersSalute, reaction, ROUND_SIZE, ruling, settledPairs, statusOf, type SalutePair } from './salute'

const card = (nation: Nation, rankId: string): CardDef => {
  const c = nationDeck(nation).cards.find((x) => x.rank.id === rankId)
  if (!c) throw new Error(`No card for ${rankId}`)
  return c
}

/** Who salutes, by rank id, or 'neither', or null (never dealt). */
function rule(nation: Nation, a: string, b: string): string | null {
  const r = ruling(card(nation, a), card(nation, b), nation)
  return r === null ? null : r === 'neither' ? 'neither' : r === 'a' ? a : b
}

describe('Who salutes? rules, Australia (modules/au/research.md → Saluting)', () => {
  it('only commissioned officers are saluted', () => {
    expect(rule('au', 'raaf-sgt', 'raaf-fsgt')).toBe('neither')
    expect(rule('au', 'army-cpl', 'army-rsma')).toBe('neither')
    expect(rule('au', 'navy-wo', 'army-wo2')).toBe('neither')
    expect(rule('au', 'army-pte', 'army-gen')).toBe('army-pte')
  })

  it('every commissioned officer is saluted by the ranks below, however junior', () => {
    expect(rule('au', 'army-wo1', 'army-2lt')).toBe('army-wo1')
    expect(rule('au', 'navy-won', 'raaf-pltoff')).toBe('navy-won')
  })

  it('equivalent ranks are equal across the services: neither salutes first', () => {
    expect(rule('au', 'navy-leut', 'army-capt')).toBe('neither')
    expect(rule('au', 'navy-capt', 'raaf-gpcapt')).toBe('neither')
    // The 2 pairs Able Seaman (E-3) with Lance Corporal (E-4): one card, equal.
    expect(rule('au', 'navy-ab', 'army-lcpl')).toBe('neither')
  })

  it('same title, different rank: the junior salutes', () => {
    expect(rule('au', 'navy-capt', 'army-capt')).toBe('army-capt')
    expect(rule('au', 'army-cpl', 'navy-cdre')).toBe('army-cpl')
  })

  it('splits the O-0 row: the Midshipman and the Air Force Officer Cadet are saluted, the Army Officer Cadet is not', () => {
    expect(rule('au', 'navy-cpo', 'navy-midn')).toBe('navy-cpo')
    expect(rule('au', 'army-sgt', 'raaf-offcdt')).toBe('army-sgt')
    expect(rule('au', 'army-rsma', 'army-ocdt')).toBe('neither')
    expect(rule('au', 'navy-midn', 'raaf-offcdt')).toBe('neither')
    // Equal rank, but only one holds a commission: not settled, never dealt.
    expect(rule('au', 'navy-midn', 'army-ocdt')).toBeNull()
    expect(rule('au', 'army-ocdt', 'army-maj')).toBe('army-ocdt')
  })

  it('never deals two junior officers on different rows (AFDCMAN 2.4)', () => {
    expect(rule('au', 'army-lt', 'navy-leut')).toBeNull()
    expect(rule('au', 'army-ocdt', 'army-2lt')).toBeNull()
    expect(rule('au', 'raaf-pltoff', 'raaf-fltlt')).toBeNull()
    // From O-4 up, the junior salutes.
    expect(rule('au', 'raaf-fltlt', 'raaf-sqnldr')).toBe('raaf-fltlt')
    expect(rule('au', 'army-lt', 'navy-lcdr')).toBe('army-lt')
    expect(rule('au', 'navy-cmdr', 'army-col')).toBe('navy-cmdr')
  })

  it('never pairs a card with itself', () => {
    const c = card('au', 'army-maj')
    expect(ruling(c, c, 'au')).toBeNull()
  })
})

describe('Who salutes? rules, United Kingdom (modules/uk/research.md → Saluting)', () => {
  it('follows the same rules', () => {
    expect(rule('uk', 'ba-wo1', 'raf-pltoff')).toBe('ba-wo1')
    expect(rule('uk', 'rm-csgt', 'rn-cpo')).toBe('neither')
    expect(rule('uk', 'ba-2lt', 'raf-pltoff')).toBe('neither')
    expect(rule('uk', 'rn-capt', 'ba-capt')).toBe('ba-capt')
    expect(rule('uk', 'rm-lt', 'raf-fltlt')).toBeNull()
  })

  it('leaves the Midshipman out wherever the answer turns on whether a Midshipman is saluted', () => {
    expect(rule('uk', 'ba-sgt', 'rn-mid')).toBeNull()
    expect(rule('uk', 'rn-mid', 'ba-2lt')).toBeNull()
    expect(rule('uk', 'rn-mid', 'ba-maj')).toBe('rn-mid')
  })
})

describe('the round', () => {
  it('is offered in Australia and the United Kingdom, and nowhere without saluting rules', () => {
    expect(NATIONS.filter((n) => offersSalute(n.value)).map((n) => n.value)).toEqual(['au', 'uk'])
  })

  for (const { value: nation } of NATIONS.filter((n) => offersSalute(n.value))) {
    it(`${nation}: every settled pair has an answer and a lesson`, () => {
      const cards = nationDeck(nation).cards
      let settled = 0
      for (const a of cards) {
        for (const b of cards) {
          const answer = answerFor(a, b, nation)
          if (answer === null) continue
          settled++
          const text = lesson({ left: a, right: b, answer }, nation)
          expect(text.length).toBeGreaterThan(20)
          expect(text).not.toMatch(/undefined|null/)
        }
      }
      // Ordered both ways round.
      expect(settled).toBe(settledPairs(nation) * 2)
      expect(settledPairs(nation)).toBeGreaterThan(500)
    })

    it(`${nation}: is repeatable from its seed, about a third "neither", with no pair twice and no card twice running`, () => {
      expect(makeRound(42, nation).map((p) => `${p.left.id}/${p.right.id}`)).toEqual(makeRound(42, nation).map((p) => `${p.left.id}/${p.right.id}`))
      const tally = { left: 0, right: 0, neither: 0 }
      for (let seed = 1; seed <= 200; seed++) {
        const round = makeRound(seed, nation)
        expect(round).toHaveLength(ROUND_SIZE)
        const keys = round.map((p) => [p.left.id, p.right.id].sort().join('/'))
        expect(new Set(keys).size).toBe(ROUND_SIZE)
        round.forEach((p, i) => {
          expect(answerFor(p.left, p.right, nation)).toBe(p.answer)
          tally[p.answer]++
          if (i > 0) {
            const prev = [round[i - 1].left.id, round[i - 1].right.id]
            expect(prev).not.toContain(p.left.id)
            expect(prev).not.toContain(p.right.id)
          }
        })
        expect(round.filter((p) => p.answer === 'neither')).toHaveLength(Math.round(ROUND_SIZE / 3))
      }
      // Left and right come up about as often as each other.
      expect(Math.abs(tally.left - tally.right) / (tally.left + tally.right)).toBeLessThan(0.1)
    })
  }

  it('deals the pairs that catch people out more often than chance', () => {
    // Navy Captain (O-6) and Army Captain (O-3): Australia's one same-title pair the sources settle.
    let rounds = 0
    for (let seed = 1; seed <= 100; seed++) {
      if (makeRound(seed, 'au').some((p) => p.left.rank.name === p.right.rank.name && p.left.value !== p.right.value)) rounds++
    }
    expect(rounds).toBeGreaterThan(15)
    expect(rounds).toBeLessThan(50)
  })
})

describe('what a wrongly saluted rank says', () => {
  const pair = (nation: Nation, left: string, right: string): SalutePair => {
    const l = card(nation, left)
    const r = card(nation, right)
    return { left: l, right: r, answer: answerFor(l, r, nation)! }
  }

  it('the ranks work for a living', () => {
    // A General saluting a Private.
    expect(reaction(pair('au', 'army-pte', 'army-gen'), 'right', 'au')).toEqual({ side: 'left', line: "Don't salute me! I work for a living!" })
    // A Corporal saluting a Sergeant, or the other way round.
    expect(reaction(pair('au', 'army-cpl', 'army-sgt'), 'left', 'au')?.line).toBe("Don't salute me! I work for a living!")
    expect(reaction(pair('au', 'army-cpl', 'army-sgt'), 'right', 'au')?.side).toBe('left')
    expect(reaction(pair('uk', 'ba-cpl', 'raf-wo'), 'left', 'uk')?.line).toBe("Don't salute me! I work for a living!")
  })

  it('an officer in training has no commission yet', () => {
    expect(reaction(pair('au', 'army-rsma', 'army-ocdt'), 'left', 'au')).toEqual({ side: 'right', line: "Not yet! I haven't got my commission." })
    expect(statusOf(card('au', 'army-ocdt'), 'au')).toBe('training')
  })

  it('says nothing to a right answer, to "neither", or when an officer is saluted', () => {
    const p = pair('au', 'army-pte', 'army-gen')
    expect(reaction(p, 'left', 'au')).toBeNull()
    expect(reaction(p, 'neither', 'au')).toBeNull()
    expect(reaction(pair('au', 'navy-leut', 'army-capt'), 'left', 'au')).toBeNull()
  })
})

describe('the lesson', () => {
  const l = (nation: Nation, a: string, b: string) => {
    const left = card(nation, a)
    const right = card(nation, b)
    return lesson({ left, right, answer: answerFor(left, right, nation)! }, nation)
  }
  it('explains each kind of answer', () => {
    expect(l('au', 'navy-capt', 'army-capt')).toBe('The Army Captain (CAPT, O-3) salutes the Navy Captain (CAPT, O-6) first, and the salute is returned. Same title, different rank.')
    expect(l('au', 'army-wo1', 'raaf-pltoff')).toMatch(/however junior/)
    expect(l('au', 'navy-leut', 'raaf-fltlt')).toMatch(/both O-3: equal rank/)
    expect(l('au', 'raaf-sgt', 'army-wo1')).toMatch(/^Only commissioned officers are saluted\. The Army Warrant Officer Class 1/)
    expect(l('au', 'army-ocdt', 'navy-po')).toMatch(/officer in training/)
    expect(l('uk', 'rm-capt', 'raf-sqnldr')).toMatch(/^The Royal Marines Captain/)
    // A title that names its service already is not named twice.
    expect(l('au', 'raaf-woffaf', 'army-wo1')).toMatch(/The Warrant Officer of the Air Force \(WOFF-AF, E-10\) outranks the Army Warrant Officer Class 1/)
    expect(l('au', 'army-rsma', 'navy-won')).toMatch(/^The Regimental Sergeant Major of the Army \(RSM-A, E-10\) and the Warrant Officer of the Navy/)
  })
  it('names a rank once with its service', () => {
    expect(titleOf(card('au', 'army-rsma'))).toBe('Regimental Sergeant Major of the Army')
    expect(titleOf(card('au', 'army-sgt'))).toBe('Army Sergeant')
    expect(titleOf(card('uk', 'rm-sgt'))).toBe('Royal Marines Sergeant')
  })
  it('says what the player answered', () => {
    const left = card('au', 'army-brig')
    const right = card('au', 'raaf-gpcapt')
    const pair = { left, right, answer: answerFor(left, right, 'au')! }
    expect(answered(pair, 'left')).toBe('You had the Army Brigadier (BRIG, O-7) saluting.')
    expect(answered(pair, 'neither')).toBe('You said neither salutes.')
  })
  it('scores a drill as time plus five seconds a mistake', () => {
    expect(drillScore(40_000, 2)).toBe(50_000)
  })
})
