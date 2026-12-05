// Helpers the end-to-end drive needs and a player has in their head: win a
// ranked deal, and know the answer to a test question. Bundled at run time by
// tools/test/e2e.mjs with the esbuild that wrangler ships.

import { DECK_ROWS, deckValue } from '../../src/data/deck'
import { RANKS } from '../../src/data/ranks'
import { STANDARD_RULES } from '../../engine/types'
import type { Play } from '../../shared/schema'
import { hintPlayout } from '../../src/game/bot'
import { gameEngine } from '../../src/game/engine'
import { NONE, type QuestionView } from '../../src/quiz/quiz'

/** A winning action log for the deal, or null when the hint bot cannot win it. */
export function solveDeal(seed: number, columns: number) {
  const p = hintPlayout(seed, columns)
  return p.won ? p.log : null
}

/** A winning log for a deal of any kind (tri-service or one service), or null. */
export function solvePlay(play: Play, seed: number, columns: number) {
  const e = gameEngine(play, STANDARD_RULES)
  let s = e.newGame(seed, columns)
  const log: unknown[] = []
  for (let i = 0; i < 3000 && !e.isWon(s); i++) {
    const h = e.hint(s)
    if (h.kind === 'none') return null
    const next = h.kind === 'draw' ? e.draw(s) : e.move(s, h.from, h.to)
    if (!next) return null
    log.push(h.kind === 'draw' ? { t: 'd' } : { t: 'm', from: h.from, to: h.to })
    s = next
  }
  return e.isWon(s) ? { log, moves: s.moves } : null
}

/** The right option id for a question, worked out from the badge as a learner would. */
export function answerFor(view: QuestionView): string {
  const spec = JSON.stringify(view.spec)
  // Two ranks can wear the same badge (one of them outside the deck), so where
  // the question names the rank, the name settles which one it is.
  const wearers = RANKS.filter((r) => r.service === view.service && JSON.stringify(r.insignia) === spec)
  const rank = wearers.find((r) => view.name === `${r.name} (${r.abbr})`) ?? wearers.find((r) => deckValue(r.id) > 0) ?? wearers[0]
  if (!rank) throw new Error('no rank wears that badge')
  if (view.kind === 'identify') return rank.id
  // The deck-level test (the only one that shows the rank's name) pairs ranks
  // by card row, which is not always by code: Lance Corporal (E-4) shares the
  // 2 with Able Seaman and Leading Aircraftman (E-3).
  if (view.name) return DECK_ROWS[deckValue(rank.id) - 1][view.target!].id
  const eq = RANKS.find((r) => r.service === view.target && r.code === rank.code)
  return eq ? eq.id : NONE
}

// The drive mirrors the game to know which card to click for each action.
export { isMistake, newGame, pickedUp } from '../../src/game/engine'
export { apply } from '../../src/game/replay'
export { SERVICE_INFO } from '../../src/data/ranks'
