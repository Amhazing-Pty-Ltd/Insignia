import { DatabaseSync } from 'node:sqlite'
import { describe, expect, it } from 'vitest'
import { boardLevel, LABEL_MODES, NATIONS, playsFor, rankedColumns } from '../shared/schema'
import { BOARD_LEVEL_SQL } from './boards'

describe('boards by level', () => {
  it('the SQL puts every ranked win on the board boardLevel says', () => {
    const db = new DatabaseSync(':memory:')
    db.exec('CREATE TABLE run (nation TEXT, play TEXT, columns INTEGER, label_mode TEXT)')
    const q = db.prepare(`SELECT ${BOARD_LEVEL_SQL} AS level FROM run r WHERE rowid = ?`)
    const ins = db.prepare('INSERT INTO run (nation, play, columns, label_mode) VALUES (?, ?, ?, ?)')
    let n = 0
    for (const { value: nation } of NATIONS)
      for (const { value: play } of playsFor(nation))
        for (const columns of [5, 6, 7, 8])
          for (const { value: mode } of LABEL_MODES) {
            ins.run(nation, play, columns, mode)
            expect((q.get(++n) as { level: number }).level, `${nation} ${play} ${columns} ${mode}`).toBe(boardLevel(play, columns, mode, nation))
          }
  })

  it('each level played as dealt goes on its own board', () => {
    expect(rankedColumns('tri', 'au').map((c, i) => boardLevel('tri', c, (['full', 'abbr', 'abbr'] as const)[i], 'au'))).toEqual([2, 3, 4])
    expect(boardLevel('tri', 7, 'insignia', 'au')).toBe(5)
    expect(boardLevel('navy', 8, 'insignia', 'au')).toBe(5)
    expect(boardLevel('navy', 7, 'abbr', 'au')).toBe(3)
    // More help than the level gives drops the win to an easier board.
    expect(boardLevel('tri', 7, 'full', 'au')).toBe(2)
    expect(boardLevel('raaf', 8, 'full', 'au')).toBe(2)
  })

  it('every UK game deals four suits, so its boards are 6, 7 and 8 columns', () => {
    expect(rankedColumns('tri', 'uk')).toEqual([6, 7, 8])
    expect(rankedColumns('raf', 'uk')).toEqual([6, 7, 8])
    expect(boardLevel('tri', 8, 'insignia', 'uk')).toBe(5)
    expect(boardLevel('tri', 7, 'insignia', 'au')).toBe(5)
  })

  it('Chile has three services, so it deals like Australia: tri at 5, 6 and 7, one service at 6, 7 and 8', () => {
    expect(rankedColumns('tri', 'cl')).toEqual([5, 6, 7])
    expect(rankedColumns('fach', 'cl')).toEqual([6, 7, 8])
    expect(boardLevel('tri', 7, 'insignia', 'cl')).toBe(5)
    expect(boardLevel('ech', 8, 'insignia', 'cl')).toBe(5)
    expect(BOARD_LEVEL_SQL).not.toMatch(/'cl'/)
  })

  it('New Zealand has three services, so it deals like Australia (research.md ruling 11)', () => {
    expect(rankedColumns('tri', 'nz')).toEqual([5, 6, 7])
    expect(rankedColumns('rnzaf', 'nz')).toEqual([6, 7, 8])
    expect(boardLevel('tri', 7, 'insignia', 'nz')).toBe(5)
    expect(boardLevel('nza', 8, 'insignia', 'nz')).toBe(5)
    expect(BOARD_LEVEL_SQL).not.toMatch(/'nz'/)
  })
})
