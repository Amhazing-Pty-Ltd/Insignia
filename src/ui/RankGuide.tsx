// The rank guide: every rank of this page's nation, lined up so the services
// read across. "In the deck" shows one row per card value; "All ranks" one row
// per code, with every rank a service has at that code.
// Deck ranks carry their card value.

import { MODULES } from '../../shared/nations'
import { SegmentedControl, Text } from '@mantine/core'
import { useState, type CSSProperties, type ReactElement } from 'react'
import { cardsAtValue, deckValue, nationDeck, rankExamples } from '../data/deck'
import { codeLabel, codeOrderOf, ranksOf, SERVICE_INFO, type Rank } from '../data/ranks'
import { currentNation } from '../lib/nation'
import type { Service } from '../insignia/spec'
import { Board } from '../insignia/Insignia'
import { useSettings } from '../lib/progress'
import { CardFace, peekFraction } from './Card'

function RankCell({ ranks }: { ranks: Rank[] }): ReactElement {
  if (!ranks.length) return <div className="guide-cell is-none">No equivalent rank</div>
  return (
    <div className="guide-stack">
      {ranks.map((rank) => (
        <OneRank key={rank.id} rank={rank} />
      ))}
    </div>
  )
}

function OneRank({ rank }: { rank: Rank }): ReactElement {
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
  /** Card values (1 = Ace) of the row's ranks in the deck, lowest first; none when no rank on the row is in the deck. A code can span several values (Chile's three OF-1 rows). */
  values: number[]
  ranks: Partial<Record<Service, Rank[]>>
}

// Read at render, never at import: the address is routed to a nation after the modules load.
const deckNow = () => nationDeck(currentNation())

/** One row per card value. A row whose ranks carry different codes says so. */
function deckRows(): GuideRow[] {
  return deckNow().rows.map((row, i) => {
    // The commonest code on the row heads it; any service that differs is named.
    const counts = new Map<string, number>()
    for (const s of deckNow().services) counts.set(row[s].code, (counts.get(row[s].code) ?? 0) + 1)
    const base = deckNow().services.map((s) => row[s].code).sort((a, b) => counts.get(b)! - counts.get(a)!)[0]
    const odd = deckNow().services.filter((s) => row[s].code !== base).map((s) => `${SERVICE_INFO[s].short} ${row[s].code}`)
    const ranks = Object.fromEntries(deckNow().services.map((s) => [s, [row[s]]]))
    return { key: `v${i + 1}`, heading: odd.length ? `${codeLabel(base)} (${odd.join(', ')})` : codeLabel(base), values: [i + 1], ranks }
  })
}

/** One row per code, every rank included, junior first where a service has two at one code. */
function allRows(): GuideRow[] {
  const ranks = ranksOf(currentNation())
  return codeOrderOf(currentNation())
    .map((code) => {
      const at = Object.fromEntries(deckNow().services.map((s) => [s, ranks.filter((r) => r.service === s && r.code === code)])) as Record<Service, Rank[]>
      const values = new Set(deckNow().services.flatMap((s) => at[s].map((r) => deckValue(r.id, currentNation()))).filter((v) => v > 0))
      return { key: code, heading: codeLabel(code), values: [...values].sort((a, b) => a - b), ranks: at }
    })
    .filter((row) => deckNow().services.some((s) => row.ranks[s]!.length))
}

function RankTable({ rows }: { rows: GuideRow[] }): ReactElement {
  return (
    <>
      <div className="guide-head" aria-hidden>
        {deckNow().services.map((s) => (
          <span key={s} style={{ borderColor: SERVICE_INFO[s].colour }}>
            {SERVICE_INFO[s].short}
          </span>
        ))}
      </div>
      {[...rows].reverse().map((row) => (
        <section key={row.key} className="guide-row" aria-label={row.heading}>
          <h3 className="guide-code">
            {row.values.map((v) => (
              <span key={v} className="guide-card">
                {deckNow().faces[v - 1]}
              </span>
            ))}
            {row.heading}
            {row.values.length === 0 && <span className="guide-out">not in the deck</span>}
          </h3>
          <div className="guide-cells">
            {deckNow().services.map((s) => (
              <RankCell key={s} ranks={row.ranks[s] ?? []} />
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
  return (
    // data-peek lets the browser harness check every board stays inside the
    // part of a covered card that shows.
    <div className="guide-sheet" data-peek={peekFraction('full')}>
      {deckNow().faces.map((_, i) => deckNow().faces.length - i).map((value) => (
        <div key={value} className="guide-sheet-row">
          {cardsAtValue(value, currentNation()).map((card) => (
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
    <div className="guide" style={{ '--guide-cols': deckNow().services.length } as CSSProperties}>
      <Text size="sm" mb="sm">
        Ranks on the same row are equivalent across the services. Each row is one card value, Ace (most junior in the deck) to
        King ({rankExamples(currentNation()).topShort}).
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
        Insignia are simplified drawings for learning{currentNation() === 'au' ? ', with the Tudor Crown introduced from August 2025' : ''}. Some ranks have more than one
        form on different uniforms. An independent training aid by Amhazing Pty Ltd, not produced or endorsed by {MODULES[currentNation()].about.authority}.
      </Text>
    </div>
  )
}
