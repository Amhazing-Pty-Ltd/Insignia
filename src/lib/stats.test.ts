import { describe, expect, it } from 'vitest'
import type { GameRecord } from '../../shared/schema'
import { statsFor } from './progress'

const game = (over: Partial<GameRecord>): GameRecord => ({
  seed: 1,
  columns: 6,
  labelMode: 'full',
  won: true,
  moves: 100,
  seconds: 300,
  mistakes: 0,
  hints: 0,
  endedAt: '2026-12-05T00:00:00.000Z',
  ...over,
})

describe('statsFor', () => {
  it('counts games from before nations as Australian', () => {
    const s = statsFor([game({}), game({ nation: 'au', won: false })], 'au')
    expect(s.played).toBe(2)
    expect(s.won).toBe(1)
  })

  it('keeps each nation to its own games', () => {
    const other = { nation: 'uk' } as unknown as Partial<GameRecord> // a nation still to come
    const s = statsFor([game({ seconds: 500 }), game({ ...other, seconds: 60, moves: 50 })], 'au')
    expect(s.played).toBe(1)
    expect(s.bestSeconds).toBe(500)
    expect(s.bestMoves).toBe(100)
  })

  it('leaves Playing cards games out of the rank record', () => {
    const s = statsFor([game({ seconds: 500 }), game({ play: 'cards', seconds: 30, moves: 40 })], 'au')
    expect(s.played).toBe(1)
    expect(s.bestSeconds).toBe(500)
  })
})
