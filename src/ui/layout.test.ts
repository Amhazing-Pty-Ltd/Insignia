import { describe, expect, it } from 'vitest'
import { layoutTable } from './layout'

// Table areas the shots drive (desktop, phone portrait, phone on its side), plus a small phone.
const AREAS: [string, number, number][] = [
  ['desktop', 1280, 640],
  ['phone', 390, 700],
  ['landscape', 844, 330],
  ['small phone', 320, 560],
]

/** The layout before suits were counted: three suit piles, sized by the columns. */
function threeSuitLayout(W: number, H: number, cols: number) {
  const gap = Math.max(4, Math.min(12, W * 0.012))
  const cardW = Math.floor(Math.max(40, Math.min((W - gap * (cols + 1)) / cols, (H - gap * 4) / (1.4 * 2.4), 140)))
  const ox = Math.max(0, (W - (cols * cardW + (cols + 1) * gap)) / 2)
  const x = (slot: number) => ox + gap + slot * (cardW + gap)
  return { cardW, piles: [0, 1, 2].map((i) => x(cols - 3 + i)), cols: Array.from({ length: cols }, (_, i) => x(i)) }
}

describe('layoutTable', () => {
  it('lays out three suits exactly as before', () => {
    for (const [, W, H] of AREAS)
      for (const cols of [5, 6, 7]) {
        const l = layoutTable(W, H, cols, 3)
        const old = threeSuitLayout(W, H, cols)
        expect(l.cardW).toBe(old.cardW)
        expect([0, 1, 2].map(l.pileX)).toEqual(old.piles)
        expect(Array.from({ length: cols }, (_, i) => l.colX(i))).toEqual(old.cols)
      }
  })

  for (const suits of [3, 4])
    for (const cols of [5, 6, 7, 8])
      it(`${suits} suits, ${cols} columns: the top row fits without overlaps and the columns stay under it`, () => {
        for (const [where, W, H] of AREAS) {
          const l = layoutTable(W, H, cols, suits)
          const top = [l.stockX, l.wasteX, ...Array.from({ length: suits }, (_, i) => l.pileX(i))]
          const columns = Array.from({ length: cols }, (_, i) => l.colX(i))
          for (const xs of [top, columns]) {
            xs.slice(1).forEach((x, i) => expect(x - xs[i], `${where}: overlap`).toBeGreaterThanOrEqual(l.cardW))
            expect(xs[0], `${where}: off the left edge`).toBeGreaterThanOrEqual(0)
            expect(xs[xs.length - 1] + l.cardW, `${where}: off the right edge`).toBeLessThanOrEqual(W)
          }
          // The columns never reach past the top row on either side.
          expect(columns[0]).toBeGreaterThanOrEqual(l.stockX)
          expect(columns[cols - 1]).toBeLessThanOrEqual(l.pileX(suits - 1))
          // Left and right margins of the columns match: they are centred.
          expect(Math.abs(columns[0] - l.stockX - (l.pileX(suits - 1) - columns[cols - 1]))).toBeLessThan(1e-9)
          expect(l.tabY).toBeGreaterThan(l.rowY + l.cardH)
        }
      })

  it('four suits on five columns size the cards by the six top slots', () => {
    const four = layoutTable(390, 700, 5, 4)
    const three = layoutTable(390, 700, 5, 3)
    expect(four.slots).toBe(6)
    expect(four.cardW).toBeLessThan(three.cardW)
    expect(four.colX(0)).toBeGreaterThan(four.stockX) // centred, half a slot in
  })
})

describe('draw three', () => {
  for (const suits of [3, 4])
    for (const cols of [5, 6, 7, 8])
      it(`${suits} suits, ${cols} columns: the fanned waste ends before the first suit pile`, () => {
        for (const [where, W, H] of AREAS) {
          const l = layoutTable(W, H, cols, suits, true)
          const fanEnd = l.wasteX + 2 * l.fanStep + l.cardW
          expect(fanEnd, `${where}: fan ends at ${fanEnd}, first pile at ${l.pileX(0)}`).toBeLessThanOrEqual(l.pileX(0))
          expect(l.fanStep, where).toBeGreaterThan(l.cardW * 0.25)
          expect(l.pileX(suits - 1) + l.cardW, where).toBeLessThanOrEqual(W)
        }
      })

  it('takes no room when drawing one', () => {
    expect(layoutTable(1280, 640, 6, 3).fanStep).toBe(0)
  })
})
