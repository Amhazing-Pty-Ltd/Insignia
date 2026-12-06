// Builds worker/deal-pool.json: deals proved winnable ahead of time for every
// ranked setup, so the Worker hands out a ranked deal without running the
// solver (POST /api/runs). Run after any change to the deck or the solver:
//
//   npm run pool:build            # every setup (a few minutes a setup)
//   npm run pool:build -- one7    # one setup, merged into the file
//   POOL_NATION=uk npm run pool:build    # another nation's deck
//
// A single-service deck shuffles to the same places whichever service it
// is, so the three services share one pool per deal size ("one6" …).
// Seeds come from crypto, not a counter, so the pool is not a sequence.

import { randomInt } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pickWinnableDeal } from '../../engine/solver'
import { STANDARD_RULES } from '../../engine/types'
import { nationDeck } from '../../src/data/deck'
import { gameEngine } from '../../src/game/engine'
import { isNation, rankedColumns, servicesOf, type Nation } from '../../shared/schema'
import { POOL_SIZE, type DealPool } from '../../worker/pool'

// Run from the repo root (npm runs scripts there).
// POOL_OUT writes elsewhere, for building setups in parallel and merging after.
const NATION: Nation = isNation(process.env.POOL_NATION) ? process.env.POOL_NATION : 'au'
const DECK_VERSION = nationDeck(NATION).version
const OUT = process.env.POOL_OUT ?? (NATION === 'au' ? 'worker/deal-pool.json' : `worker/deal-pool.${NATION}.json`)
const one = servicesOf(NATION)[0]
const setups = [
  ...rankedColumns('tri', NATION).map((c) => ({ key: `tri${c}`, play: 'tri' as const, columns: c })),
  ...rankedColumns(one, NATION).map((c) => ({ key: `one${c}`, play: one, columns: c })),
]
const only = process.argv.slice(2)
const pool: DealPool = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { nation: NATION, deck: DECK_VERSION, pools: {} }
if (pool.deck !== DECK_VERSION || pool.nation !== NATION) Object.assign(pool, { nation: NATION, deck: DECK_VERSION, pools: {} })

for (const s of setups) {
  if (only.length && !only.includes(s.key)) continue
  const engine = gameEngine(s.play, STANDARD_RULES, NATION)
  const seen = new Set<number>()
  const deals: [number, 0 | 1 | 2][] = []
  const t = Date.now()
  let tried = 0
  while (deals.length < POOL_SIZE) {
    const pick = pickWinnableDeal(engine, s.columns, () => randomInt(1, 2 ** 31 - 1), { tries: 1 })
    tried++
    if (pick.outcome !== 'won' || seen.has(pick.seed)) continue
    seen.add(pick.seed)
    deals.push([pick.seed, pick.difficulty === 'easy' ? 0 : pick.difficulty === 'medium' ? 1 : 2])
  }
  pool.pools[s.key] = deals
  console.log(`${s.key}: ${deals.length} deals from ${tried} tried in ${Math.round((Date.now() - t) / 1000)} s`)
}
writeFileSync(OUT, JSON.stringify(pool) + '\n')
