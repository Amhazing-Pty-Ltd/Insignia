import { describe, expect, it } from 'vitest'
import { pickWinnableDeal, solve, greedyWins, rateDeal } from '../engine/solver'
import { STANDARD_RULES } from '../engine/types'
import { rankedColumns } from '../shared/schema'
import { DECK_VERSION, nationDeck } from '../src/data/deck'
import { gameEngine } from '../src/game/engine'
import DEAL_POOL from './deal-pool.json'
import DEAL_POOL_UK from './deal-pool.uk.json'
import DEAL_POOL_CL from './deal-pool.cl.json'
import DEAL_POOL_NZ from './deal-pool.nz.json'
import { POOL_SIZE, dealFromPool, poolKey, type DealPool } from './pool'

const pool = DEAL_POOL as unknown as DealPool
const RATING = ['easy', 'medium', 'hard'] as const
const setups = [...rankedColumns('tri', 'au').map((c) => ['tri', c] as const), ...rankedColumns('navy', 'au').map((c) => ['navy', c] as const)]

describe('the ranked deal pool', () => {
  it('is proved on the current deck: rebuild it (npm run pool:build) after a deck change', () => {
    expect(pool.deck).toBe(DECK_VERSION)
  })

  it('holds a full pool of distinct deals for every ranked setup', () => {
    for (const [play, c] of setups) {
      const list = pool.pools[poolKey(play, c)]
      expect(list, poolKey(play, c)).toHaveLength(POOL_SIZE)
      expect(new Set(list.map(([s]) => s)).size).toBe(POOL_SIZE)
      for (const [seed, d] of list) {
        expect(Number.isInteger(seed) && seed > 0 && seed < 2 ** 31).toBe(true)
        expect([0, 1, 2]).toContain(d)
      }
    }
  })

  it('every service shares the single-service pools (their decks shuffle alike)', () => {
    for (const c of rankedColumns('navy', 'au')) {
      const [seed] = pool.pools[poolKey('army', c)][0]
      const deal = (play: 'navy' | 'army' | 'raaf') => gameEngine(play, STANDARD_RULES, 'au').newGame(seed, c).tableau.map((p) => p.map((x) => x.id.split('-').pop()))
      expect(deal('army')).toEqual(deal('navy'))
      expect(deal('raaf')).toEqual(deal('navy'))
    }
  })

  it('a sample of each pool solves, with the rating it was stored with', () => {
    for (const [play, c] of setups) {
      const engine = gameEngine(play, STANDARD_RULES, 'au')
      for (const [seed, d] of pool.pools[poolKey(play, c)].slice(0, 3)) {
        const start = engine.newGame(seed, c)
        const r = solve(engine, start, undefined, { quickOnly: true })
        expect(r.outcome, `${poolKey(play, c)} seed ${seed}`).toBe('won')
        expect(rateDeal(greedyWins(engine, start), r.nodes)).toBe(RATING[d])
      }
    }
  })
})

describe('the UK ranked deal pool', () => {
  const uk = DEAL_POOL_UK as unknown as DealPool
  const ukSetups = [...rankedColumns('tri', 'uk').map((c) => ['tri', c] as const), ...rankedColumns('rn', 'uk').map((c) => ['rn', c] as const)]

  it('is the UK\'s, proved on its current deck: rebuild with POOL_NATION=uk npm run pool:build', () => {
    expect(uk.nation).toBe('uk')
    expect(uk.deck).toBe(nationDeck('uk').version)
  })

  it('the Royal Marines, Army and RAF share the Royal Navy\'s single-service pools (their decks shuffle alike)', () => {
    for (const c of rankedColumns('rn', 'uk')) {
      const [seed] = uk.pools[poolKey('rn', c)][0]
      const deal = (play: 'rn' | 'rm' | 'ba' | 'raf') => gameEngine(play, STANDARD_RULES, 'uk').newGame(seed, c).tableau.map((p) => p.map((x) => x.id.split('-').pop()))
      for (const play of ['rm', 'ba', 'raf'] as const) expect(deal(play), play).toEqual(deal('rn'))
    }
  })

  it('holds a full pool for every UK ranked setup, and a sample solves at its rating', () => {
    for (const [play, c] of ukSetups) {
      const list = uk.pools[poolKey(play, c)]
      expect(list, poolKey(play, c)).toHaveLength(POOL_SIZE)
      expect(new Set(list.map(([s]) => s)).size).toBe(POOL_SIZE)
      const engine = gameEngine(play, STANDARD_RULES, 'uk')
      for (const [seed, d] of list.slice(0, 2)) {
        const start = engine.newGame(seed, c)
        const r = solve(engine, start, undefined, { quickOnly: true })
        expect(r.outcome, `uk ${poolKey(play, c)} seed ${seed}`).toBe('won')
        expect(rateDeal(greedyWins(engine, start), r.nodes)).toBe(RATING[d])
      }
    }
  })
})

describe('Chile\'s ranked deal pool', () => {
  const cl = DEAL_POOL_CL as unknown as DealPool
  const clSetups = [...rankedColumns('tri', 'cl').map((c) => ['tri', c] as const), ...rankedColumns('ach', 'cl').map((c) => ['ach', c] as const)]

  it('is Chile\'s, proved on its current deck: rebuild with POOL_NATION=cl npm run pool:build', () => {
    expect(cl.nation).toBe('cl')
    expect(cl.deck).toBe(nationDeck('cl').version)
  })

  it('deals at Australia\'s sizes: three suits', () => {
    expect(clSetups.map(([play, c]) => poolKey(play, c))).toEqual(['tri5', 'tri6', 'tri7', 'one6', 'one7', 'one8'])
  })

  it('the Ejército and the FACh share the Armada\'s single-service pools (their decks shuffle alike)', () => {
    for (const c of rankedColumns('ach', 'cl')) {
      const [seed] = cl.pools[poolKey('ach', c)][0]
      const deal = (play: 'ach' | 'ech' | 'fach') => gameEngine(play, STANDARD_RULES, 'cl').newGame(seed, c).tableau.map((p) => p.map((x) => x.id.split('-').pop()))
      for (const play of ['ech', 'fach'] as const) expect(deal(play), play).toEqual(deal('ach'))
    }
  })

  it('holds a full pool for every Chilean ranked setup, and a sample solves at its rating', () => {
    for (const [play, c] of clSetups) {
      const list = cl.pools[poolKey(play, c)]
      expect(list, poolKey(play, c)).toHaveLength(POOL_SIZE)
      expect(new Set(list.map(([s]) => s)).size).toBe(POOL_SIZE)
      const engine = gameEngine(play, STANDARD_RULES, 'cl')
      for (const [seed, d] of list.slice(0, 2)) {
        const start = engine.newGame(seed, c)
        const r = solve(engine, start, undefined, { quickOnly: true })
        expect(r.outcome, `cl ${poolKey(play, c)} seed ${seed}`).toBe('won')
        expect(rateDeal(greedyWins(engine, start), r.nodes)).toBe(RATING[d])
      }
    }
  })
})

describe('New Zealand\'s ranked deal pool', () => {
  const nz = DEAL_POOL_NZ as unknown as DealPool
  const nzSetups = [...rankedColumns('tri', 'nz').map((c) => ['tri', c] as const), ...rankedColumns('rnzn', 'nz').map((c) => ['rnzn', c] as const)]

  it('is New Zealand\'s, proved on its current deck: rebuild with POOL_NATION=nz npm run pool:build', () => {
    expect(nz.nation).toBe('nz')
    expect(nz.deck).toBe(nationDeck('nz').version)
  })

  it('deals at Australia\'s sizes: three suits (of fifteen)', () => {
    expect(nzSetups.map(([play, c]) => poolKey(play, c))).toEqual(['tri5', 'tri6', 'tri7', 'one6', 'one7', 'one8'])
  })

  it('the Army and the Air Force share the Navy\'s single-service pools (their decks shuffle alike)', () => {
    for (const c of rankedColumns('rnzn', 'nz')) {
      const [seed] = nz.pools[poolKey('rnzn', c)][0]
      const deal = (play: 'rnzn' | 'nza' | 'rnzaf') => gameEngine(play, STANDARD_RULES, 'nz').newGame(seed, c).tableau.map((p) => p.map((x) => x.id.split('-').pop()))
      for (const play of ['nza', 'rnzaf'] as const) expect(deal(play), play).toEqual(deal('rnzn'))
    }
  })

  it('holds a full pool for every New Zealand ranked setup, and a sample solves at its rating', () => {
    for (const [play, c] of nzSetups) {
      const list = nz.pools[poolKey(play, c)]
      expect(list, poolKey(play, c)).toHaveLength(POOL_SIZE)
      expect(new Set(list.map(([s]) => s)).size).toBe(POOL_SIZE)
      const engine = gameEngine(play, STANDARD_RULES, 'nz')
      for (const [seed, d] of list.slice(0, 2)) {
        const start = engine.newGame(seed, c)
        const r = solve(engine, start, undefined, { quickOnly: true })
        expect(r.outcome, `nz ${poolKey(play, c)} seed ${seed}`).toBe('won')
        expect(rateDeal(greedyWins(engine, start), r.nodes)).toBe(RATING[d])
      }
    }
  })
})

describe('dealFromPool', () => {
  const tiny: DealPool = { nation: 'au', deck: 3, pools: { tri7: [[11, 0], [22, 2]], one6: [[33, 1]] } }

  it('picks by the random number', () => {
    expect(dealFromPool(tiny, 3, 'tri', 7, () => 0)).toEqual({ seed: 11, difficulty: 'easy' })
    expect(dealFromPool(tiny, 3, 'tri', 7, () => 0.99)).toEqual({ seed: 22, difficulty: 'hard' })
    expect(dealFromPool(tiny, 3, 'raaf', 6, () => 0.5)).toEqual({ seed: 33, difficulty: 'medium' })
  })

  it('gives nothing for another deck or a setup it has no pool for', () => {
    expect(dealFromPool(tiny, 4, 'tri', 7, () => 0)).toBeNull()
    expect(dealFromPool(tiny, 3, 'tri', 5, () => 0)).toBeNull()
  })

  it('pickWinnableDeal stays as the fallback and still proves its deal', () => {
    const e = gameEngine('tri', STANDARD_RULES, 'au')
    let n = 100
    expect(pickWinnableDeal(e, 6, () => n++).outcome).toBe('won')
  })
})
