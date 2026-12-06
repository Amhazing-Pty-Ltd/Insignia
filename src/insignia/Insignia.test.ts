// The drawings as markup: every board of every nation draws with plain fill
// attributes (no <style>, no ids, so many share a page), and New Zealand's
// boards wear the St Edward's Crown where everyone else's wear the Tudor.

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { NATIONS } from '../../shared/nations'
import { ranksOf } from '../data/ranks'
import { Board } from './Insignia'

const draw = (nation: Parameters<typeof ranksOf>[0], id: string) => {
  const r = ranksOf(nation).find((x) => x.id === id)!
  return renderToStaticMarkup(createElement(Board, { service: r.service, spec: r.insignia, variant: 'full' }))
}

/** The St Edward's arches dip to the orb; the Tudor's rise to a point. */
const ST_EDWARD = 'M12,68 Q12,28 31,27 Q46,27 50,44'
const TUDOR = 'M12,68 Q12,24 50,24 Q88,24 88,68'

describe('Board', () => {
  it('draws every rank of every nation with no style element and no ids', () => {
    for (const n of NATIONS) {
      for (const r of ranksOf(n.value)) {
        const html = renderToStaticMarkup(createElement(Board, { service: r.service, spec: r.insignia, variant: 'full' }))
        expect(html, r.id).not.toMatch(/<style|\sid=/)
        expect(html, r.id).toMatch(/<path|<rect/)
      }
    }
  })

  it('every crown on a New Zealand board is the St Edward\'s, the Royal Arms\' and the Arms\' included', () => {
    for (const id of ['rnzn-po', 'rnzn-cpo', 'rnzn-wo', 'rnzn-vadm', 'nza-ssgt', 'nza-wo2', 'nza-wo1', 'nza-maj', 'nza-ltgen', 'rnzaf-fs', 'rnzaf-wo']) {
      const html = draw('nz', id)
      expect(html, id).toContain(ST_EDWARD)
      expect(html, id).not.toContain(TUDOR)
    }
  })

  it('Australia and the UK keep the Tudor Crown', () => {
    for (const [n, id] of [['au', 'army-maj'], ['uk', 'rn-wo1'], ['au', 'navy-po']] as const) {
      const html = draw(n, id)
      expect(html, id).toContain(TUDOR)
      expect(html, id).not.toContain(ST_EDWARD)
    }
  })

  it('New Zealand\'s Navy flag boards wear five-pointed stars, the Rear Admiral\'s side by side', () => {
    const polys = (html: string) => [...html.matchAll(/<polygon points="([^"]+)"/g)].map((m) => m[1].split(' '))
    const points = (html: string) => polys(html).map((p) => p.length)
    expect(points(draw('nz', 'rnzn-radm')).filter((n) => n === 10)).toHaveLength(2)
    expect(points(draw('nz', 'rnzn-radm'))).not.toContain(16)
    expect(points(draw('au', 'navy-radm'))).toContain(16)
    // Side by side: both stars' top points at one height.
    const ys = polys(draw('nz', 'rnzn-radm')).filter((p) => p.length === 10).map((p) => Number(p[0].split(',')[1]))
    expect(Math.abs(ys[0] - ys[1])).toBeLessThan(1)
  })

  it('the Ensign\'s curl is thin lace, like its stripe; the Sub Lieutenant\'s is not', () => {
    const curl = (html: string) => html.match(/<circle[^>]*fill="none"[^>]*stroke-width="([\d.]+)"/)?.[1]
    expect(curl(draw('nz', 'rnzn-ens'))).toBe('2.5')
    expect(curl(draw('nz', 'rnzn-slt'))).toBe('4.5')
  })
})
