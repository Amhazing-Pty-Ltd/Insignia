// Helpers the end-to-end drive needs and a player has in their head: win a
// ranked deal, and know the answer to a test question. Bundled at run time by
// tools/test/e2e.mjs with the esbuild that wrangler ships.

import { DECK_ROWS, deckValue } from '../../src/data/deck'
import { RANKS } from '../../src/data/ranks'
import { hintPlayout } from '../../src/game/bot'
import { NONE, type QuestionView } from '../../src/quiz/quiz'

/** A winning action log for the deal, or null when the hint bot cannot win it. */
export function solveDeal(seed: number, columns: number) {
  const p = hintPlayout(seed, columns)
  return p.won ? p.log : null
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
