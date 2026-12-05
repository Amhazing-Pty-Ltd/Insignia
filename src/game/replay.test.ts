import { describe, expect, it } from 'vitest'
import { hintPlayout } from './bot'
import { SERVICES } from '../data/ranks'
import { isMistake, legalTargets, newGame, pickedUp, type GameState, type Source, type Target } from './engine'
import { apply, MAX_ACTIONS, parseAction, replay, type Action } from './replay'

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

  describe('mistakes', () => {
    /** The state after the first n actions of a log. */
    const after = (seed: number, log: Action[], n: number): GameState => log.slice(0, n).reduce<GameState>((st, a) => apply(st, a)!, newGame(seed, 6))

    /** A refused move from a face-up card at this point of the game. */
    function aMistake(state: GameState): { from: Source; to: Target } | null {
      for (let col = 0; col < state.tableau.length; col++) {
        const from: Source = { pile: 'tableau', col, index: state.tableau[col].length - 1 }
        if (state.tableau[col].length === 0 || pickedUp(state, from).length === 0) continue
        for (const to of [
          ...state.tableau.map((_, c): Target => ({ pile: 'tableau', col: c })),
          ...SERVICES.map((service): Target => ({ pile: 'foundation', service })),
        ]) {
          if (isMistake(state, from, to)) return { from, to }
        }
      }
      return null
    }

    it('counts a real mistake and leaves the table as it was', () => {
      const { seed, log } = aWin()
      const m = aMistake(after(seed, log, 5))!
      expect(m).not.toBeNull()
      const withMistake: Action[] = [...log.slice(0, 5), { t: 'x', ...m }, ...log.slice(5)]
      const r = replay(seed, 6, JSON.parse(JSON.stringify(withMistake)))
      expect(r.ok && r.won).toBe(true)
      expect(r.ok && r.mistakes).toBe(1)
      if (r.ok) expect(r.state.moves).toBe(log.length)
    })

    it('refuses a "mistake" that was a legal move, so nobody is charged one they did not make', () => {
      const { seed, log } = aWin()
      const legal = log.slice(5).find((a): a is Extract<Action, { t: 'm' }> => a.t === 'm' && legalTargets(after(seed, log, log.indexOf(a)), a.from).length > 0 && a.to.pile === 'tableau')!
      const at = log.indexOf(legal)
      const bad: Action[] = [...log.slice(0, at), { t: 'x', from: legal.from, to: legal.to }, ...log.slice(at)]
      expect(replay(seed, 6, bad)).toMatchObject({ ok: false, at, reason: 'A mistake in the log was a legal move.' })
    })

    it('refuses padding: a mistake from a face-down card or an empty place, or a card dropped back on its own column', () => {
      const { seed, log } = aWin()
      const state = newGame(seed, 6)
      const faceDown: Action = { t: 'x', from: { pile: 'tableau', col: 5, index: 0 }, to: { pile: 'tableau', col: 0 } }
      const emptyWaste: Action = { t: 'x', from: { pile: 'waste' }, to: { pile: 'tableau', col: 0 } }
      const ownColumn: Action = { t: 'x', from: { pile: 'tableau', col: 2, index: state.tableau[2].length - 1 }, to: { pile: 'tableau', col: 2 } }
      for (const a of [faceDown, emptyWaste, ownColumn]) expect(replay(seed, 6, [a, ...log]).ok, JSON.stringify(a)).toBe(false)
    })

    it('parses a mistake from JSON like a move', () => {
      expect(parseAction({ t: 'x', from: { pile: 'waste' }, to: { pile: 'tableau', col: 1 } })).toEqual({ t: 'x', from: { pile: 'waste' }, to: { pile: 'tableau', col: 1 } })
    })
  })
})
