// The card table. Every card is positioned absolutely and keyed by its id, so
// a card that moves between piles slides there (CSS transition) rather than
// popping in and out.

import { useElementSize } from '@mantine/hooks'
import { IconRefresh } from '@tabler/icons-react'
import { Fragment, type CSSProperties, type ReactElement } from 'react'
import type { LabelMode, Orientation } from '../../shared/schema'
import { cardDef, PIP_INFO, type Pip } from '../data/deck'
import { SERVICE_INFO } from '../data/ranks'
import type { Engine, GameState, Source, Target } from '../game/engine'
import type { Highlight } from '../game/useGame'
import type { Service } from '../insignia/spec'
import { CardBack, CardFace, peekFraction } from './Card'
import { layoutTable } from './layout'

interface Props {
  state: GameState
  /** The engine the game is played under: its deck's suits, names and the draw size. */
  engine: Engine
  /** Draw three: fan the top of the waste. */
  fan: boolean
  mode: LabelMode
  orientation: Orientation
  selected: Source | null
  highlight: Highlight
  onCard: (src: Source) => void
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

export function Table({ state, engine, fan, mode, orientation, selected, highlight, onCard, onTarget, onStock }: Props): ReactElement {
  const { ref, width, height } = useElementSize()
  // Nothing to lay out until the table has been measured; rendering at a guessed
  // size first makes every card slide across the table on the first paint.
  if (!width || !height) return <div className="table-wrap" ref={ref} />
  const cols = state.tableau.length
  const W = width
  const H = height
  const suits = engine.deck.suits
  const pips = suits.some((x) => x.group !== undefined)
  const { cardW, cardH, gap, rowY, tabY, stockX, wasteX, pileX, colX, compact, fanStep } = layoutTable(W, H, cols, suits.length, fan)
  const avail = Math.max(cardH, H - tabY - gap)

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
          aria-label={engine.label(engine.card(id))}
          onClick={interactive ? () => onCard(src) : undefined}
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
    <button key="stock" type="button" className={`slot stock ${stockCount ? '' : 'is-empty'}`} style={boxStyle(stockX, rowY)} onClick={onStock} aria-label={stockCount ? `Stock, ${stockCount} cards: turn ${fan ? 'three' : 'one'} over` : 'Turn the waste over'}>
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
  // Draw three fans the top three waste cards to the right; only the top one plays.
  const fanned = fan ? Math.min(3, state.waste.length) : 1
  state.waste.forEach((id, i) => {
    const fromTop = state.waste.length - 1 - i
    const top = fromTop === 0
    const shift = fromTop < fanned ? (fanned - 1 - fromTop) * fanStep : 0
    cardButton(id, { pile: 'waste' }, wasteX + shift, rowY, 10 + i, top)
  })
  suits.forEach((suit, i) => {
    const px = pileX(i)
    const service = suit.id
    const t: Target = { pile: 'foundation', service }
    const pip = pips ? PIP_INFO[service as Pip] : null
    const colour = pip ? pip.colour : SERVICE_INFO[service as Service].colour
    slots.push(
      <button key={`f-${service}`} type="button" className={`slot foundation ${isTarget(highlight, t) ? 'is-target' : ''}${pip ? ' is-pip' : ''}`} style={{ ...boxStyle(px, rowY), borderColor: pip ? 'rgb(255 255 255 / 55%)' : colour }} onClick={() => onTarget(t)} aria-label={`${suit.short} pile`}>
        {pip ? (
          <span className="slot-pip" style={{ color: pip.group === 'red' ? '#ff8a80' : '#f1f3f5' }} aria-hidden>
            {pip.symbol}
          </span>
        ) : (
          <span className="slot-label">{suit.short}</span>
        )}
      </button>,
    )
    const pile = state.foundations[service]
    pile.forEach((id, k) => cardButton(id, { pile: 'foundation', service }, px, rowY, 10 + k, k === pile.length - 1))
    if (pile.length && isTarget(highlight, t)) {
      slots.push(<div key={`ft-${service}`} className="target-ring" style={{ ...boxStyle(px, rowY), zIndex: 60 }} aria-hidden />)
    }
  })

  // ── Tableau ──
  let maxBottom = 0
  state.tableau.forEach((pile, col) => {
    const t: Target = { pile: 'tableau', col }
    slots.push(
      <button key={`col-${col}`} type="button" className={`slot column ${isTarget(highlight, t) ? 'is-target' : ''}`} style={boxStyle(colX(col), tabY)} onClick={() => onTarget(t)} aria-label={`Column ${col + 1}${pile.length ? '' : ', empty'}`} tabIndex={pile.length ? -1 : 0} />,
    )
    const hidden = pile.filter((c) => !c.up).length
    const up = pile.length - hidden
    const down = Math.max(5, Math.round(cardW * 0.14))
    // Covered cards show their index band and sideways board; squeeze only when the column
    // would overflow the table, and never past the top of the board.
    const peek = peekFraction(mode, pips, engine.deck.id === 'cards')
    let upOff = Math.round(cardH * peek)
    const need = hidden * down + Math.max(0, up - 1) * upOff + cardH
    // The squeeze never goes below the board's top, nor above the card's own peek (plain cards peek less).
    if (need > avail && up > 1) upOff = Math.max(Math.round(cardH * Math.min(0.36, peek)), Math.floor((avail - cardH - hidden * down) / (up - 1)))
    let y = tabY
    pile.forEach((c, index) => {
      if (c.up) {
        cardButton(c.id, { pile: 'tableau', col, index }, colX(col), y, 10 + index, true, index < pile.length - 1)
      } else {
        placed.push({ key: c.id, el: <div className="card is-down" style={{ ...boxStyle(colX(col), y), zIndex: 10 + index }} aria-hidden data-card={c.id}><CardBack /></div> })
      }
      if (index < pile.length - 1) y += c.up ? upOff : down
    })
    maxBottom = Math.max(maxBottom, y + cardH)
    if (pile.length && isTarget(highlight, t)) {
      slots.push(<div key={`tt-${col}`} className="target-ring" style={{ ...boxStyle(colX(col), y), zIndex: 60 }} aria-hidden />)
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
