// Ranked deals from the pre-proved pools (worker/deal-pool.json for
// Australia, worker/deal-pool.<nation>.json for the rest, built by
// tools/deal-pool/build.ts), so issuing one runs no solver.

import type { Difficulty } from '../engine/solver'
import type { Play } from '../shared/schema'

/** Deals a setup's pool holds. Enough that a player is unlikely to see one twice. */
export const POOL_SIZE = 1000

export interface DealPool {
  nation: string
  /** The deck version the pool was proved on; a different deck ignores it. */
  deck: number
  /** "tri5" … "one8": [seed, 0 easy | 1 medium | 2 hard]. */
  pools: Record<string, [number, 0 | 1 | 2][]>
}

const RATING: Difficulty[] = ['easy', 'medium', 'hard']

export const poolKey = (play: Play, columns: number): string => `${play === 'tri' ? 'tri' : 'one'}${columns}`

/** A random proved deal for the setup, or null when there is no pool, it has none for the setup, or it is for another deck. */
export function dealFromPool(pool: DealPool | undefined, deck: number, play: Play, columns: number, random: () => number): { seed: number; difficulty: Difficulty } | null {
  if (!pool || pool.deck !== deck) return null
  const list = pool.pools[poolKey(play, columns)]
  if (!list?.length) return null
  const [seed, d] = list[Math.floor(random() * list.length)]
  return { seed, difficulty: RATING[d] }
}
