import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PIPS } from '../data/deck'
import { PIP_LAYOUTS, PlainArt } from './PlainArt'

describe('PlainArt', () => {
  it('lays out as many pips as the card is worth, Two to Ten', () => {
    for (let v = 2; v <= 10; v++) expect(PIP_LAYOUTS[v]).toHaveLength(v)
  })

  it('draws the pips, an Ace or a framed court figure, with no style element or ids', () => {
    for (const p of PIPS) {
      for (let v = 1; v <= 13; v++) {
        const html = renderToStaticMarkup(createElement(PlainArt, { value: v, pip: p.id, colour: p.colour }))
        expect(html).not.toMatch(/<style|\sid=/)
        // Each pip is one group placed by translate().
        const groups = (html.match(/<g transform="translate\(/g) ?? []).length
        if (v <= 10) expect(groups, `${p.id} ${v}`).toBe(v)
        else expect(html, `${p.id} ${v}`).toContain('<rect')
      }
    }
  })
})
