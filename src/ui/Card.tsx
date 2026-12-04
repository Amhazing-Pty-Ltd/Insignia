import type { CSSProperties, ReactElement } from 'react'
import type { LabelMode } from '../../shared/schema'
import { CARD_FACES, type CardDef } from '../data/deck'
import { SERVICE_INFO } from '../data/ranks'
import { Board } from '../insignia/Insignia'

/** How much of a face-up card shows when another card covers it, as a fraction of card height. */
export function peekFraction(mode: LabelMode): number {
  return mode === 'insignia' ? 0.48 : 0.63
}

/**
 * The face of a card. Top to bottom: an index band (value and abbreviation,
 * hidden in insignia-only mode), the rank board laid sideways, then the full
 * name and service. The index band and board are what stay visible when the
 * card is covered in a column.
 */
export function CardFace({ card, mode, compact }: { card: CardDef; mode: LabelMode; compact: boolean }): ReactElement {
  const svc = SERVICE_INFO[card.service]
  return (
    <div className={`face mode-${mode}${compact ? ' is-compact' : ''}`} style={{ borderColor: svc.colour }}>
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
      <Board service={card.service} spec={card.rank.insignia} variant="strip" className="face-strip" />
      {compact ? (
        // Small cards (a phone held upright): the border colour carries the
        // service, so the foot keeps only what is still readable.
        <div className="face-foot">{mode === 'full' && <span className="face-code">{card.rank.code}</span>}</div>
      ) : (
        <div className="face-foot">
          {mode === 'full' && <span className="face-name">{card.rank.name}</span>}
          <span className="face-meta">
            {svc.short}
            {mode === 'full' ? ` · ${card.rank.code}` : ''}
          </span>
        </div>
      )}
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
