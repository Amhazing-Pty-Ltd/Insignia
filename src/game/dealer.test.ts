// The first-deal list: every deal in it is winnable and rated as listed, for
// tri-service and for each single service.

import { describe, expect, it } from 'vitest'
import { rateDeal, greedyWins, solve } from '../../engine/solver'
import { replay } from '../../engine/replay'
import { STANDARD_RULES } from '../../engine/types'
import { DEFAULT_SETUP, setupFor } from '../../shared/schema'
import { FIRST_DEALS, firstDeal, firstDealKey } from './dealer'
import { isNation, servicesOf } from '../../shared/nations'
import { gameEngine } from './engine'

describe('FIRST_DEALS', () => {
  for (const [key, list] of Object.entries(FIRST_DEALS)) {
    it(`${key}: every deal is proved winnable and rated as listed`, () => {
      const columns = Number(key.slice(-1))
      const prefix = key.match(/^([a-z]+)-/)?.[1]
      const nation = prefix && isNation(prefix) ? prefix : 'au'
      const kind = key.replace(/^[a-z]+-/, '')
      const [first, ...others] = servicesOf(nation)
      const engine = gameEngine(kind.startsWith('tri') ? 'tri' : first, STANDARD_RULES, nation)
      expect(firstDealKey({ play: kind.startsWith('tri') ? 'tri' : first, columns }, nation)).toBe(key)
      for (const [seed, rated] of list) {
        const start = engine.newGame(seed, columns)
        const r = solve(engine, start)
        expect(r.outcome, `seed ${seed}`).toBe('won')
        expect(rateDeal(greedyWins(engine, start), r.nodes), `seed ${seed}`).toBe(rated)
        // A nation's other services deal to the same places, so the first service's line wins them too.
        if (!kind.startsWith('tri')) {
          for (const play of others) {
            const e = gameEngine(play, STANDARD_RULES, nation)
            const played = replay(e, seed, columns, r.path)
            expect(played.ok && e.isWon(played.state), `${play} seed ${seed}`).toBe(true)
          }
        }
      }
    })
  }

  it('deals from the list for the standard rules, and keeps the rating only there', () => {
    const d = firstDeal(DEFAULT_SETUP, 'au')
    expect(FIRST_DEALS.tri5.map(([s]) => s)).toContain(d.seed)
    expect(d.difficulty).not.toBeNull()
    expect(firstDeal(setupFor('tri', 1, 'au'), 'au').difficulty).toBeNull() // Recruit: any card into an empty column
    expect(FIRST_DEALS.tri5.map(([s]) => s)).toContain(firstDeal(setupFor('tri', 1, 'au'), 'au').seed)
    expect(firstDeal({ ...DEFAULT_SETUP, rules: { ...STANDARD_RULES, draw: 3 } }, 'au').difficulty).toBeNull()
  })
})
