import { describe, expect, it } from 'vitest'
import { NATIONS } from '../../shared/nations'
import { rankExamples } from './deck'

describe('rankExamples: help text names each nation’s own ranks', () => {
  it('keeps Australia’s original wording', () => {
    expect(rankExamples('au').build).toBe('A Navy Lieutenant can sit on an Army Major or an Air Force Squadron Leader, but not on a Navy Lieutenant Commander.')
    expect(rankExamples('au').kings).toEqual(['Admiral', 'General', 'Air Chief Marshal'])
  })
  it('names Chile’s ranks, not Australia’s', () => {
    expect(rankExamples('cl').build).toBe('An Armada Teniente 1° can sit on an Ejército Mayor or a FACh Comandante de Escuadrilla, but not on an Armada Capitán de Corbeta.')
    expect(rankExamples('cl').kings).toEqual(['Almirante', 'General de Ejército', 'General del Aire'])
  })
  it('names New Zealand’s ranks: its Lieutenant is the captain-level row, and its Kings are three-star', () => {
    expect(rankExamples('nz').build).toBe('A Navy Lieutenant can sit on an Army Major or an Air Force Squadron Leader, but not on a Navy Lieutenant Commander.')
    expect(rankExamples('nz').kings).toEqual(['Vice Admiral', 'Lieutenant General', 'Air Marshal'])
  })
  it('gives every nation an example from its own deck', () => {
    for (const { value } of NATIONS) {
      const e = rankExamples(value)
      expect(e.kings.length).toBeGreaterThan(0)
      expect(e.build).toMatch(/^An? .+ can sit on .+, but not on .+\.$/)
    }
  })
})
