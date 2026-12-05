import { describe, expect, it } from 'vitest'
import type { GameRecord } from '../../shared/schema'
import { historyFor, kindOf, kindsIn, mondayOf, progressLine, weeklyTrend } from './history'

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

describe('kindOf', () => {
  it('names the level and what it is played with', () => {
    expect(kindOf(game({ play: 'tri', level: 3 }))).toBe('Standard, tri-service')
    expect(kindOf(game({ play: 'navy', level: 4 }))).toBe('Veteran, Navy')
    expect(kindOf(game({ play: 'cards', level: 0 }))).toBe('Playing cards')
    expect(kindOf(game({ play: 'tri', level: 0, houseRules: true }))).toBe('Custom, tri-service (house rules)')
  })
  it('reads a game from before levels as Custom tri-service', () => {
    expect(kindOf(game({}))).toBe('Custom, tri-service')
  })
})

describe('historyFor', () => {
  const rows = [
    game({ endedAt: '2026-12-01T00:00:00.000Z', play: 'tri', level: 3 }),
    game({ endedAt: '2026-12-03T00:00:00.000Z', play: 'navy', level: 3 }),
    game({ endedAt: '2026-12-02T00:00:00.000Z', nation: 'uk' as GameRecord['nation'] }),
  ]
  it('keeps the nation, newest first', () => {
    expect(historyFor(rows, 'au').map((r) => r.endedAt.slice(0, 10))).toEqual(['2026-12-03', '2026-12-01'])
  })
  it('filters by kind', () => {
    expect(historyFor(rows, 'au', 'Standard, Navy')).toHaveLength(1)
  })
  it('lists kinds, most played first', () => {
    expect(kindsIn([game({ level: 3 }), game({ level: 3 }), game({ level: 2 })]).map((k) => k.kind)).toEqual(['Standard, tri-service', 'Trained, tri-service'])
  })
})

describe('weeklyTrend', () => {
  it('starts weeks on Monday', () => {
    // Saturday 5 December 2026
    expect(mondayOf(new Date(2026, 11, 5, 15)).getDate()).toBe(30)
    expect(mondayOf(new Date(2026, 10, 30, 0)).getDate()).toBe(30)
  })
  it('buckets games by week, keeps empty weeks, oldest first', () => {
    const now = new Date(2026, 11, 5, 12)
    const at = (y: number, m: number, d: number) => new Date(y, m, d, 10).toISOString()
    const rows = [
      game({ endedAt: at(2026, 11, 1), won: true, seconds: 200, mistakes: 2 }),
      game({ endedAt: at(2026, 11, 4), won: false, seconds: 100, mistakes: 4 }),
      game({ endedAt: at(2026, 10, 18), won: true, seconds: 400 }),
    ]
    const w = weeklyTrend(rows, 3, now)
    expect(w.map((x) => x.start)).toEqual(['2026-11-16', '2026-11-23', '2026-11-30'])
    expect(w.map((x) => x.played)).toEqual([1, 0, 2])
    expect(w[2]).toMatchObject({ won: 1, bestSeconds: 200, mistakes: 3 })
    expect(w[1]).toMatchObject({ bestSeconds: null, mistakes: null })
  })
})

describe('progressLine', () => {
  it('needs enough games to compare', () => {
    expect(progressLine(Array.from({ length: 12 }, () => game({})))).toBeNull()
  })
  it('compares the last ten with the ten before', () => {
    const recent = Array.from({ length: 10 }, (_, i) => game({ won: i < 7, mistakes: 1 }))
    const before = Array.from({ length: 10 }, (_, i) => game({ won: i < 4, mistakes: 3 }))
    expect(progressLine([...recent, ...before])).toBe('You won 70% of your last ten games, against 40% of the ten before, with fewer mistakes (1.0 a game, down from 3.0).')
  })
})
