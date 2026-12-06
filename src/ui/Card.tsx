import type { CSSProperties, ReactElement } from 'react'
import type { LabelMode, Orientation } from '../../shared/schema'
import { nationDeck, PIP_INFO, PLAIN_FACES, type AnyCard, type PlainCard } from '../data/deck'
import { nationOfService } from '../../shared/nations'
import { SERVICE_INFO } from '../data/ranks'
import { Board } from '../insignia/Insignia'

/**
 * How much of a face-up card shows when another card covers it, as a fraction
 * of card height: enough for the index band and the board on its side. A
 * covered card always lies its board sideways, whatever the orientation
 * setting, so the peek is the same for both.
 */
export function peekFraction(mode: LabelMode, pips = false, plain = false): number {
  // An ordinary card needs only its index band to show.
  if (plain) return 0.3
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
/**
 * An ordinary playing card: the value and suit in the index band (always
 * shown: there is no rank to read), and a large suit, or a court card's
 * letter over its suit, below it.
 */
function PlainFace({ card, compact, covered }: { card: PlainCard; compact: boolean; covered: boolean }): ReactElement {
  const pip = PIP_INFO[card.pip]
  const face = PLAIN_FACES[card.value - 1]
  const court = card.value > 10
  return (
    <div className={`face face-plain${compact ? ' is-compact' : ''}${covered ? ' is-covered' : ''}`} style={{ '--svc': pip.colour } as CSSProperties}>
      <div className="face-index" style={{ color: pip.colour }}>
        <span className="plain-value">{face}</span>
        <span className="face-pip" aria-hidden>
          {pip.symbol}
        </span>
      </div>
      <div className="plain-body" style={{ color: pip.colour }} aria-hidden>
        {court && <span className="plain-court">{face}</span>}
        <span className={court ? 'plain-pip is-small' : 'plain-pip'}>{pip.symbol}</span>
      </div>
    </div>
  )
}

export function CardFace({ card, mode, compact, orientation, covered = false }: { card: AnyCard; mode: LabelMode; compact: boolean; orientation: Orientation; covered?: boolean }): ReactElement {
  if ('plain' in card) return <PlainFace card={card} compact={compact} covered={covered} />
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
              {nationDeck(nationOfService(card.service)).faces[card.value - 1]}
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
