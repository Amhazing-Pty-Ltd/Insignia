import { DatabaseSync } from 'node:sqlite'
import { describe, expect, it } from 'vitest'
import { boardLevel, LABEL_MODES, PLAYS, rankedColumns } from '../shared/schema'
import { BOARD_LEVEL_SQL } from './boards'

describe('boards by level', () => {
  it('the SQL puts every ranked win on the board boardLevel says', () => {
    const db = new DatabaseSync(':memory:')
    db.exec('CREATE TABLE run (play TEXT, columns INTEGER, label_mode TEXT)')
    const q = db.prepare(`SELECT ${BOARD_LEVEL_SQL} AS level FROM run r WHERE rowid = ?`)
    const ins = db.prepare('INSERT INTO run (play, columns, label_mode) VALUES (?, ?, ?)')
    let n = 0
    for (const { value: play } of PLAYS)
      for (const columns of [5, 6, 7, 8])
        for (const { value: mode } of LABEL_MODES) {
          ins.run(play, columns, mode)
          expect((q.get(++n) as { level: number }).level, `${play} ${columns} ${mode}`).toBe(boardLevel(play, columns, mode))
        }
  })

  it('each level played as dealt goes on its own board', () => {
    expect(rankedColumns('tri').map((c, i) => boardLevel('tri', c, (['full', 'abbr', 'abbr'] as const)[i]))).toEqual([2, 3, 4])
    expect(boardLevel('tri', 7, 'insignia')).toBe(5)
    expect(boardLevel('navy', 8, 'insignia')).toBe(5)
    expect(boardLevel('navy', 7, 'abbr')).toBe(3)
    // More help than the level gives drops the win to an easier board.
    expect(boardLevel('tri', 7, 'full')).toBe(2)
    expect(boardLevel('raaf', 8, 'full')).toBe(2)
  })
})
