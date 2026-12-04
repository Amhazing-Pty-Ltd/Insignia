import type { CSSProperties, ReactElement } from 'react'
import type { LabelMode, Orientation } from '../../shared/schema'
import { CARD_FACES, type CardDef } from '../data/deck'
import { SERVICE_INFO } from '../data/ranks'
import { Board } from '../insignia/Insignia'

/**
 * How much of a face-up card shows when another card covers it, as a fraction
 * of card height: enough for the index band and the board. An upright board
 * needs more height than one lying on its side.
 */
export function peekFraction(mode: LabelMode, orientation: Orientation): number {
  if (orientation === 'vertical') return mode === 'insignia' ? 0.6 : 0.7
  return mode === 'insignia' ? 0.48 : 0.63
}

/**
 * The face of a card: an index band (value and abbreviation, hidden in
 * insignia-only mode) and the rank board, which fills the rest of the card.
 * The border colour carries the service. The full name and code are in the
 * card's accessible label and the rank guide, not on the face.
 *
 * A covered card (another card lies on it in a column) shrinks its board to
 * fit the part that still shows, so the whole badge stays readable: Air Force
 * stripes sit at the foot of the board and would otherwise be hidden.
 */
export function CardFace({ card, mode, compact, orientation, covered = false }: { card: CardDef; mode: LabelMode; compact: boolean; orientation: Orientation; covered?: boolean }): ReactElement {
  const svc = SERVICE_INFO[card.service]
  return (
    <div className={`face mode-${mode} orient-${orientation}${compact ? ' is-compact' : ''}${covered ? ' is-covered' : ''}`} style={{ borderColor: svc.colour }}>
      {mode !== 'insignia' && (
        <div className="face-index">
          {mode === 'full' && (
            <span className="face-value" style={{ background: svc.colour }}>
              {CARD_FACES[card.value - 1]}
            </span>
          )}
          <span className="face-abbr" style={{ '--len': card.rank.abbr.length } as CSSProperties}>
            {card.rank.abbr}
          </span>
        </div>
      )}
      <Board
        service={card.service}
        spec={card.rank.insignia}
        variant={orientation === 'vertical' ? 'upright' : 'strip'}
        className={orientation === 'vertical' ? 'face-upright' : 'face-strip'}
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
