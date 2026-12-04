// The hint bot: play a deal by following the app's own hints, keeping the
// action log. Tests use it to make real winning logs for the replay check, and
// the end-to-end drive uses it to win a ranked game without a human.

import { draw, hint, isWon, move, newGame } from './engine'
import type { Action } from './replay'

export function hintPlayout(seed: number, columns: number, maxSteps = 2000): { won: boolean; log: Action[] } {
  let state = newGame(seed, columns)
  const log: Action[] = []
  for (let step = 0; step < maxSteps && !isWon(state); step++) {
    const h = hint(state)
    if (h.kind === 'none') break
    const action: Action = h.kind === 'draw' ? { t: 'd' } : { t: 'm', from: h.from, to: h.to }
    const next = action.t === 'd' ? draw(state) : move(state, action.from, action.to)
    if (!next) break
    state = next
    log.push(action)
  }
  return { won: isWon(state), log }
}
