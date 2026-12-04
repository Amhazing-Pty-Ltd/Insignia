import { describe, expect, it } from 'vitest'
import { hintPlayout } from './bot'
import { MAX_ACTIONS, parseAction, replay } from './replay'

function aWin(columns = 6): { seed: number; log: ReturnType<typeof hintPlayout>['log'] } {
  for (let seed = 1; seed < 500; seed++) {
    const p = hintPlayout(seed, columns)
    if (p.won) return { seed, log: p.log }
  }
  throw new Error('no winning deal found')
}

describe('replay', () => {
  it('accepts a real winning game for every deal size', () => {
    for (const columns of [5, 6, 7]) {
      const { seed, log } = aWin(columns)
      const r = replay(seed, columns, JSON.parse(JSON.stringify(log)))
      expect(r.ok && r.won, `columns ${columns}`).toBe(true)
      if (r.ok) expect(r.state.moves).toBe(log.length)
    }
  })

  it('does not call an unfinished game a win', () => {
    const { seed, log } = aWin()
    const r = replay(seed, 6, log.slice(0, -1))
    expect(r.ok).toBe(true)
    expect(r.ok && r.won).toBe(false)
  })

  it('refuses the same log against a different deal', () => {
    const { seed, log } = aWin()
    const r = replay(seed + 1, 6, log)
    expect(r.ok && r.won).toBe(false)
  })

  it('stops at the first illegal move and says where', () => {
    const { seed, log } = aWin()
    const bad = [...log]
    bad.splice(3, 0, { t: 'm', from: { pile: 'foundation', service: 'navy' }, to: { pile: 'tableau', col: 0 } })
    const r = replay(seed, 6, bad)
    expect(r).toMatchObject({ ok: false, at: 3 })
  })

  it('refuses malformed and oversized logs', () => {
    expect(replay(1, 6, 'nope').ok).toBe(false)
    expect(replay(1, 6, [{ t: 'x' }]).ok).toBe(false)
    expect(replay(1, 6, [{ t: 'm', from: { pile: 'tableau', col: -1, index: 0 }, to: { pile: 'tableau', col: 1 } }]).ok).toBe(false)
    expect(replay(1, 6, new Array(MAX_ACTIONS + 1).fill({ t: 'd' })).ok).toBe(false)
  })

  it('keeps only the fields the engine reads', () => {
    expect(parseAction({ t: 'm', from: { pile: 'waste', extra: 1 }, to: { pile: 'foundation', service: 'army', x: 2 }, y: 3 })).toEqual({
      t: 'm',
      from: { pile: 'waste' },
      to: { pile: 'foundation', service: 'army' },
    })
    expect(parseAction({ t: 'm', from: { pile: 'foundation', service: 'marines' }, to: { pile: 'tableau', col: 0 } })).toBeNull()
  })
})
