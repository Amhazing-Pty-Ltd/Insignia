// The determinism gate for the engine refactor (docs/plan-nations-engine.md).
//
// The fixture was recorded from the v0.1 engine with the Australian deck
// (DECK_VERSION 2, then re-recorded for deck 3 on 20261205): for each seed, a digest of the deal, of every state the
// hint bot passes through, of every hint it reads, and of the verdict (and
// reason) for a fixed grid of moves at every step. Any refactor must leave all
// of it byte-identical, or open ranked runs, replays and the learner's
// explanations have changed. Regenerate only for a deliberate rules change:
// RECORD=1 npx vitest run src/game/golden.test.ts

import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DECK_VERSION } from '../data/deck'
import { SERVICES } from '../data/ranks'
import { autoTarget, canMove, draw, explainNoMove, hint, isWon, move, newGame, type GameState, type Source, type Target } from './engine'

const FIXTURE = new URL(`./golden/au-deck${DECK_VERSION}.json`, import.meta.url)
const CASES: [number, number][] = [
  ...Array.from({ length: 16 }, (_, i): [number, number] => [i + 1, 6]),
  [101, 5], [102, 5], [201, 7], [202, 7],
]

function digest(seed: number, columns: number) {
  const h = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16)
  const deal = h(newGame(seed, columns))
  const trail = createHash('sha256')
  let state: GameState = newGame(seed, columns)
  let steps = 0
  for (; steps < 2000; steps++) {
    // A fixed grid of probes at every state: verdicts and the words they use.
    const sources: Source[] = [{ pile: 'waste' }, ...SERVICES.map((service): Source => ({ pile: 'foundation', service }))]
    state.tableau.forEach((p, col) => p.forEach((_, index) => sources.push({ pile: 'tableau', col, index })))
    const targets: Target[] = [...SERVICES.map((service): Target => ({ pile: 'foundation', service })), ...state.tableau.map((_, col): Target => ({ pile: 'tableau', col }))]
    for (const from of sources) {
      for (const to of targets) trail.update(JSON.stringify(canMove(state, from, to)))
      trail.update(JSON.stringify(autoTarget(state, from)))
      trail.update(explainNoMove(state, from))
    }
    const hn = hint(state)
    trail.update(JSON.stringify(hn))
    trail.update(JSON.stringify(state))
    if (hn.kind === 'none') break
    const next = hn.kind === 'draw' ? draw(state) : move(state, hn.from, hn.to)
    if (!next) break
    state = next
  }
  return { seed, columns, deal, steps, won: isWon(state), trail: trail.digest('hex').slice(0, 24) }
}

describe(`golden games (Australian deck ${DECK_VERSION})`, () => {
  const got = CASES.map(([s, c]) => digest(s, c))
  if (process.env.RECORD === '1') writeFileSync(FIXTURE, JSON.stringify(got, null, 2) + '\n')
  const want = JSON.parse(readFileSync(FIXTURE, 'utf8')) as typeof got

  it('covers enough wins and losses to mean something', () => {
    expect(want.filter((g) => g.won).length).toBeGreaterThan(2)
    expect(want.filter((g) => !g.won).length).toBeGreaterThan(2)
  })

  for (const [i, w] of want.entries()) {
    it(`seed ${w.seed}, ${w.columns} columns plays out exactly as recorded`, () => {
      expect(got[i]).toEqual(w)
    })
  }
})
