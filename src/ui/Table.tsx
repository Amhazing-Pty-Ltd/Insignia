// The card table. Every card is positioned absolutely and keyed by its id, so
// a card that moves between piles slides there (CSS transition) rather than
// popping in and out.

import { useElementSize } from '@mantine/hooks'
import { IconRefresh } from '@tabler/icons-react'
import { Fragment, type CSSProperties, type ReactElement } from 'react'
import type { LabelMode, Orientation } from '../../shared/schema'
import { cardDef } from '../data/deck'
import { SERVICE_INFO, SERVICES } from '../data/ranks'
import { label, type GameState, type Source, type Target } from '../game/engine'
import type { Highlight } from '../game/useGame'
import type { Service } from '../insignia/spec'
import { CardBack, CardFace, peekFraction } from './Card'

interface Props {
  state: GameState
  mode: LabelMode
  orientation: Orientation
  selected: Source | null
  highlight: Highlight
  onCard: (src: Source) => void
  onCardDouble: (src: Source) => void
  onTarget: (to: Target) => void
  onStock: () => void
}

interface Placed {
  key: string
  el: ReactElement
}

function isTarget(h: Highlight, t: Target): boolean {
  return !!h.to?.some((x) => x.pile === t.pile && (x.pile === 'foundation' ? t.pile === 'foundation' && x.service === t.service : t.pile === 'tableau' && x.col === t.col))
}

function inSource(src: Source | null | undefined, s: Source): boolean {
  if (!src) return false
  if (src.pile === 'tableau' && s.pile === 'tableau') return src.col === s.col && s.index >= src.index
  if (src.pile === 'foundation' && s.pile === 'foundation') return src.service === s.service
  return src.pile === s.pile && src.pile === 'waste'
}

export function Table({ state, mode, orientation, selected, highlight, onCard, onCardDouble, onTarget, onStock }: Props): ReactElement {
  const { ref, width, height } = useElementSize()
  // Nothing to lay out until the table has been measured; rendering at a guessed
  // size first makes every card slide across the table on the first paint.
  if (!width || !height) return <div className="table-wrap" ref={ref} />
  const cols = state.tableau.length
  const W = width
  const H = height
  const gap = Math.max(4, Math.min(12, W * 0.012))
  // Width decides card size, except on short screens (a phone on its side),
  // where the top row plus a dealt column must still fit the height.
  const byWidth = (W - gap * (cols + 1)) / cols
  const byHeight = (H - gap * 4) / (1.4 * 2.4)
  const cardW = Math.floor(Math.max(40, Math.min(byWidth, byHeight, 140)))
  const cardH = Math.round(cardW * 1.4)
  const ox = Math.max(0, (W - (cols * cardW + (cols + 1) * gap)) / 2)
  const x = (slot: number) => ox + gap + slot * (cardW + gap)
  const rowY = gap
  const tabY = gap * 2 + cardH + Math.max(4, gap)
  const avail = Math.max(cardH, H - tabY - gap)
  const compact = cardW < 76

  const placed: Placed[] = []
  const slots: ReactElement[] = []
  const boxStyle = (px: number, py: number): CSSProperties => ({ left: px, top: py, width: cardW, height: cardH })

  const cardButton = (id: string, src: Source, px: number, py: number, z: number, interactive: boolean, covered = false) => {
    const card = cardDef(id)
    const cls = ['card', inSource(selected, src) ? 'is-selected' : '', inSource(highlight.from, src) ? 'is-hint' : ''].join(' ')
    placed.push({
      key: id,
      el: (
        <button
          type="button"
          className={cls}
          style={{ ...boxStyle(px, py), zIndex: z }}
          tabIndex={interactive ? 0 : -1}
          aria-hidden={interactive ? undefined : true}
          aria-label={label(card)}
          onClick={interactive ? () => onCard(src) : undefined}
          onDoubleClick={interactive ? () => onCardDouble(src) : undefined}
          data-card={id}
        >
          <CardFace card={card} mode={mode} compact={compact} orientation={orientation} covered={covered} />
        </button>
      ),
    })
  }

  // ── Top row: stock, waste, service piles ──
  const stockCount = state.stock.length
  slots.push(
    <button key="stock" type="button" className={`slot stock ${stockCount ? '' : 'is-empty'}`} style={boxStyle(x(0), rowY)} onClick={onStock} aria-label={stockCount ? `Stock, ${stockCount} cards: turn one over` : 'Turn the waste over'}>
      {stockCount ? (
        <>
          <CardBack />
          <span className="stock-count">{stockCount}</span>
        </>
      ) : (
        <IconRefresh size={cardW * 0.4} stroke={1.6} aria-hidden />
      )}
    </button>,
  )
  state.waste.forEach((id, i) => {
    const top = i === state.waste.length - 1
    cardButton(id, { pile: 'waste' }, x(1), rowY, 10 + i, top)
  })
  SERVICES.forEach((service: Service, i) => {
    const slot = cols - 3 + i
    const t: Target = { pile: 'foundation', service }
    const svc = SERVICE_INFO[service]
    slots.push(
      <button key={`f-${service}`} type="button" className={`slot foundation ${isTarget(highlight, t) ? 'is-target' : ''}`} style={{ ...boxStyle(x(slot), rowY), borderColor: svc.colour }} onClick={() => onTarget(t)} aria-label={`${svc.short} pile`}>
        <span className="slot-label">{svc.short}</span>
      </button>,
    )
    const pile = state.foundations[service]
    pile.forEach((id, k) => cardButton(id, { pile: 'foundation', service }, x(slot), rowY, 10 + k, k === pile.length - 1))
    if (pile.length && isTarget(highlight, t)) {
      slots.push(<div key={`ft-${service}`} className="target-ring" style={{ ...boxStyle(x(slot), rowY), zIndex: 60 }} aria-hidden />)
    }
  })

  // ── Tableau ──
  let maxBottom = 0
  state.tableau.forEach((pile, col) => {
    const t: Target = { pile: 'tableau', col }
    slots.push(
      <button key={`col-${col}`} type="button" className={`slot column ${isTarget(highlight, t) ? 'is-target' : ''}`} style={boxStyle(x(col), tabY)} onClick={() => onTarget(t)} aria-label={`Column ${col + 1}${pile.length ? '' : ', empty'}`} tabIndex={pile.length ? -1 : 0} />,
    )
    const hidden = pile.filter((c) => !c.up).length
    const up = pile.length - hidden
    const down = Math.max(5, Math.round(cardW * 0.14))
    // Covered cards show their index band and board; squeeze only when the column
    // would overflow the table, and never past the top of the board.
    let upOff = Math.round(cardH * peekFraction(mode, orientation))
    const need = hidden * down + Math.max(0, up - 1) * upOff + cardH
    if (need > avail && up > 1) upOff = Math.max(Math.round(cardH * 0.36), Math.floor((avail - cardH - hidden * down) / (up - 1)))
    let y = tabY
    pile.forEach((c, index) => {
      if (c.up) {
        cardButton(c.id, { pile: 'tableau', col, index }, x(col), y, 10 + index, true, index < pile.length - 1)
      } else {
        placed.push({ key: c.id, el: <div className="card is-down" style={{ ...boxStyle(x(col), y), zIndex: 10 + index }} aria-hidden data-card={c.id}><CardBack /></div> })
      }
      if (index < pile.length - 1) y += c.up ? upOff : down
    })
    maxBottom = Math.max(maxBottom, y + cardH)
    if (pile.length && isTarget(highlight, t)) {
      slots.push(<div key={`tt-${col}`} className="target-ring" style={{ ...boxStyle(x(col), y), zIndex: 60 }} aria-hidden />)
    }
  })

  const style = { '--cw': `${cardW}px`, minHeight: Math.max(H, maxBottom + gap) } as CSSProperties
  return (
    <div className="table-wrap" ref={ref}>
      <div className="table" style={style} data-mode={mode}>
        {slots}
        {placed.map((p) => (
          <Fragment key={p.key}>{p.el}</Fragment>
        ))}
      </div>
    </div>
  )
}
