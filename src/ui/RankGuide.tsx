// The rank guide: every rank, lined up so the three services read across.
// "In the deck" shows one row per card value; "All ranks" one row per ADF code.
// Deck ranks carry their card value.

import { SegmentedControl, Text } from '@mantine/core'
import { useState, type CSSProperties, type ReactElement } from 'react'
import { CARD_FACES, DECK_ROWS, cardsAtValue, deckValue } from '../data/deck'
import { CODE_ORDER, RANKS, SERVICE_INFO, SERVICES, codeLabel, type Rank } from '../data/ranks'
import type { Service } from '../insignia/spec'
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

interface GuideRow {
  key: string
  heading: string
  /** Card value (1 = Ace), or 0 when no rank on the row is in the deck. */
  value: number
  ranks: Record<Service, Rank | undefined>
}

/** One row per card value. A row whose ranks carry different codes says so. */
function deckRows(): GuideRow[] {
  return DECK_ROWS.map((row, i) => {
    const base = row.navy.code
    const odd = SERVICES.filter((s) => row[s].code !== base).map((s) => `${SERVICE_INFO[s].short} ${row[s].code}`)
    return { key: `v${i + 1}`, heading: odd.length ? `${codeLabel(base)} (${odd.join(', ')})` : codeLabel(base), value: i + 1, ranks: row }
  })
}

/** One row per ADF code, every rank included. */
function allRows(): GuideRow[] {
  return CODE_ORDER.map((code) => {
    const ranks = Object.fromEntries(SERVICES.map((s) => [s, RANKS.find((r) => r.service === s && r.code === code)])) as Record<Service, Rank | undefined>
    const values = new Set(SERVICES.map((s) => (ranks[s] ? deckValue(ranks[s].id) : 0)).filter((v) => v > 0))
    return { key: code, heading: codeLabel(code), value: values.size === 1 ? [...values][0] : 0, ranks }
  })
}

function RankTable({ rows }: { rows: GuideRow[] }): ReactElement {
  return (
    <>
      <div className="guide-head" aria-hidden>
        {SERVICES.map((s) => (
          <span key={s} style={{ borderColor: SERVICE_INFO[s].colour }}>
            {SERVICE_INFO[s].short}
          </span>
        ))}
      </div>
      {[...rows].reverse().map((row) => (
        <section key={row.key} className="guide-row" aria-label={row.heading}>
          <h3 className="guide-code">
            {row.value > 0 && <span className="guide-card">{CARD_FACES[row.value - 1]}</span>}
            {row.heading}
            {row.value === 0 && <span className="guide-out">not in the deck</span>}
          </h3>
          <div className="guide-cells">
            {SERVICES.map((s) => (
              <RankCell key={s} rank={row.ranks[s]} />
            ))}
          </div>
        </section>
      ))}
    </>
  )
}

type View = 'deck' | 'all' | 'cards'

/** Every card as it looks in play, King row first. */
function CardSheet(): ReactElement {
  const { orientation } = useSettings()
  const style = { '--cw': '108px' } as CSSProperties
  return (
    // data-peek lets the browser harness check every board stays inside the
    // part of a covered card that shows.
    <div className="guide-sheet" style={style} data-peek={peekFraction('full')}>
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
      {which === 'cards' ? <CardSheet /> : <RankTable rows={which === 'all' ? allRows() : deckRows()} />}
      <Text size="xs" c="dimmed" mt="md">
        Insignia are simplified drawings for learning, with the Tudor Crown introduced from August 2025. Some ranks have more than one
        form on different uniforms. An independent training aid by Amhazing Pty Ltd, not produced or endorsed by the Department of
        Defence.
      </Text>
    </div>
  )
}
