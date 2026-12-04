// The rank guide: every rank, lined up by its equivalence code so the three
// services read across. Deck ranks carry their card value.

import { SegmentedControl, Text } from '@mantine/core'
import { useState, type CSSProperties, type ReactElement } from 'react'
import { CARD_FACES, DECK_CODES, cardsAtValue } from '../data/deck'
import { CODE_ORDER, RANKS, SERVICE_INFO, SERVICES, codeLabel, type Rank, type RankCode } from '../data/ranks'
import { Board } from '../insignia/Insignia'
import { useSettings } from '../lib/progress'
import { CardFace, peekFraction } from './Card'

function RankCell({ rank }: { rank: Rank | undefined }): ReactElement {
  if (!rank) return <div className="guide-cell is-none">No equivalent rank</div>
  return (
    <div className="guide-cell">
      <Board service={rank.service} spec={rank.insignia} variant="full" className="guide-board" title={`${rank.name} insignia: ${rank.describe}`} />
      <div className="guide-text">
        <strong>{rank.name}</strong>
        {rank.altName && <span className="guide-alt">{rank.altName}{rank.altAbbr ? ` (${rank.altAbbr})` : ''}</span>}
        <span className="guide-abbr">{rank.abbr}</span>
        <span className="guide-desc">{rank.describe}</span>
        {rank.note && <span className="guide-note">{rank.note}</span>}
      </div>
    </div>
  )
}

function RankTable({ codes }: { codes: RankCode[] }): ReactElement {
  return (
    <>
      <div className="guide-head" aria-hidden>
        {SERVICES.map((s) => (
          <span key={s} style={{ borderColor: SERVICE_INFO[s].colour }}>
            {SERVICE_INFO[s].short}
          </span>
        ))}
      </div>
      {[...codes].reverse().map((code) => {
        const value = DECK_CODES.indexOf(code)
        return (
          <section key={code} className="guide-row" aria-label={codeLabel(code)}>
            <h3 className="guide-code">
              {value >= 0 && <span className="guide-card">{CARD_FACES[value]}</span>}
              {codeLabel(code)}
              {value < 0 && <span className="guide-out">not in the deck</span>}
            </h3>
            <div className="guide-cells">
              {SERVICES.map((s) => (
                <RankCell key={s} rank={RANKS.find((r) => r.service === s && r.code === code)} />
              ))}
            </div>
          </section>
        )
      })}
    </>
  )
}

type View = 'deck' | 'all' | 'cards'

/** All 39 cards as they look in play, King row first. */
function CardSheet(): ReactElement {
  const { orientation } = useSettings()
  const style = { '--cw': '108px' } as CSSProperties
  return (
    // data-peek lets the browser harness check every board stays inside the
    // part of a covered card that shows.
    <div className="guide-sheet" style={style} data-peek={peekFraction('full', orientation)}>
      {CARD_FACES.map((_, i) => CARD_FACES.length - i).map((value) => (
        <div key={value} className="guide-sheet-row">
          {cardsAtValue(value).map((card) => (
            <div key={card.id} className="guide-sheet-card" role="img" aria-label={`${card.rank.name}, ${card.rank.abbr}`}>
              <CardFace card={card} mode="full" compact={false} orientation={orientation} />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export function RankGuide(): ReactElement {
  const [which, setWhich] = useState<View>('deck')
  const codes: RankCode[] = which === 'all' ? CODE_ORDER : DECK_CODES
  return (
    <div className="guide">
      <Text size="sm" mb="sm">
        Ranks on the same row are equivalent across the services. Each row is one card value, Ace (most junior in the deck) to
        King (four-star).
      </Text>
      <SegmentedControl
        mb="md"
        fullWidth
        value={which}
        onChange={(v) => setWhich(v as View)}
        data={[
          { value: 'deck', label: 'In the deck' },
          { value: 'all', label: 'All ranks' },
          { value: 'cards', label: 'Cards' },
        ]}
      />
      {which === 'cards' ? <CardSheet /> : <RankTable codes={codes} />}
      <Text size="xs" c="dimmed" mt="md">
        Insignia are simplified drawings for learning, with the Tudor Crown introduced from August 2025. Some ranks have more than one
        form on different uniforms. An independent training aid by Amhazing Pty Ltd, not produced or endorsed by the Department of
        Defence.
      </Text>
    </div>
  )
}
