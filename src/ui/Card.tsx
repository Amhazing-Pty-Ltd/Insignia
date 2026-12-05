import type { CSSProperties, ReactElement } from 'react'
import type { LabelMode, Orientation } from '../../shared/schema'
import { CARD_FACES, PIP_INFO, type CardDef } from '../data/deck'
import { SERVICE_INFO } from '../data/ranks'
import { Board } from '../insignia/Insignia'

/**
 * How much of a face-up card shows when another card covers it, as a fraction
 * of card height: enough for the index band and the board on its side. A
 * covered card always lies its board sideways, whatever the orientation
 * setting, so the peek is the same for both.
 */
export function peekFraction(mode: LabelMode, pips = false): number {
  // A single-service card keeps its suit in the index band even in Insignia
  // only, so its covered strip is as tall as the other modes'.
  return mode === 'insignia' && !pips ? 0.48 : 0.63
}

/**
 * The face of a card: an index band (value and abbreviation, hidden in
 * insignia-only mode) and the rank board, which fills the rest of the card.
 * The border colour carries the service. The full name and code are in the
 * card's accessible label and the rank guide, not on the face.
 *
 * A covered card (another card lies on it in a column) turns its board on its
 * side to fit the strip that still shows, so the whole badge stays readable:
 * upright, Air Force stripes sit at the foot of the board and would be hidden.
 */
export function CardFace({ card, mode, compact, orientation, covered = false }: { card: CardDef; mode: LabelMode; compact: boolean; orientation: Orientation; covered?: boolean }): ReactElement {
  const pip = card.pip ? PIP_INFO[card.pip] : null
  // A single-service card's colour is its suit's (red or black), which is what it stacks by.
  const colour = pip ? pip.colour : SERVICE_INFO[card.service].colour
  const upright = orientation === 'vertical' && !covered
  return (
    <div className={`face mode-${mode} orient-${orientation}${compact ? ' is-compact' : ''}${covered ? ' is-covered' : ''}${pip ? ' has-pip' : ''}`} style={{ '--svc': colour } as CSSProperties}>
      {(mode !== 'insignia' || pip) && (
        <div className="face-index">
          {mode === 'full' && (
            <span className="face-value" style={{ background: colour }}>
              {CARD_FACES[card.value - 1]}
            </span>
          )}
          {pip && (
            <span className="face-pip" style={{ color: pip.colour }} aria-hidden>
              {pip.symbol}
            </span>
          )}
          {mode !== 'insignia' && (
            <span className="face-abbr" style={{ '--len': card.rank.abbr.length + (pip ? 1 : 0) } as CSSProperties}>
              {card.rank.abbr}
            </span>
          )}
        </div>
      )}
      <Board
        service={card.service}
        spec={card.rank.insignia}
        variant={upright ? 'upright' : 'strip'}
        className={upright ? 'face-upright' : 'face-strip'}
      />
    </div>
  )
}

export function CardBack(): ReactElement {
  return (
    <div className="back">
      <svg viewBox="0 0 40 40" className="back-mark" aria-hidden>
        <polygon points="20,4 24.2,15.3 36.2,15.3 26.5,22.5 30.1,34 20,27 9.9,34 13.5,22.5 3.8,15.3 15.8,15.3" fill="none" stroke="#e6bd3a" strokeWidth={1.6} />
      </svg>
    </div>
  )
}
