import { Badge, Group, Select, Stack, Text, Title } from '@mantine/core'
import { useMemo, useState, type ReactElement } from 'react'
import { useTable } from 'tinybase/ui-react'
import type { GameRecord } from '../../shared/schema'
import { historyFor, kindOf, kindsIn, progressLine, weeklyTrend } from '../lib/history'
import { currentNation } from '../lib/nation'
import { store } from '../store/store'

const WEEKS = 8
const RECENT = 40

function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`
}

const WHEN = new Intl.DateTimeFormat('en-AU', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const WEEK_OF = new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'short' })

function weekLabel(start: string): string {
  const [y, m, d] = start.split('-').map(Number)
  return WEEK_OF.format(new Date(y, m - 1, d))
}

/** This device's games: how the last eight weeks went, then every recent game. */
export function HistoryPanel(): ReactElement {
  const table = useTable('games', store)
  const all = useMemo(() => Object.values(table) as unknown as GameRecord[], [table])
  const nation = currentNation()
  const everything = useMemo(() => historyFor(all, nation), [all, nation])
  const kinds = useMemo(() => kindsIn(everything), [everything])
  const [kind, setKind] = useState<string | null>(null)
  const rows = useMemo(() => (kind ? everything.filter((r) => kindOf(r) === kind) : everything), [everything, kind])
  const weeks = useMemo(() => weeklyTrend(rows, WEEKS), [rows])
  const line = progressLine(rows)
  const most = Math.max(1, ...weeks.map((w) => w.played))

  if (!everything.length) {
    return (
      <Text size="sm" className="history-empty">
        No games finished on this device yet. Every game you win or leave for a new deal is kept here, with its time, moves, mistakes and hints, so
        you can see yourself improve.
      </Text>
    )
  }

  return (
    <Stack gap="md" className="history">
      <Select
        label="Games"
        aria-label="Games"
        value={kind ?? 'all'}
        onChange={(v) => setKind(!v || v === 'all' ? null : v)}
        data={[{ value: 'all', label: `Every game (${everything.length})` }, ...kinds.map((k) => ({ value: k.kind, label: `${k.kind} (${k.played})` }))]}
        allowDeselect={false}
      />
      {line && (
        <Text size="sm" className="history-progress">
          {line}
        </Text>
      )}
      <div>
        <Title order={5} id="history-weeks" mb={4}>
          The last {WEEKS} weeks
        </Title>
        <div className="history-scroll" tabIndex={0} role="region" aria-labelledby="history-weeks">
          <table className="history-weeks">
            <thead>
              <tr>
                <th scope="col">Week of</th>
                <th scope="col">Won</th>
                <th scope="col" aria-hidden="true" className="history-barcol" />
                <th scope="col">Fastest</th>
                <th scope="col">Mistakes</th>
              </tr>
            </thead>
            <tbody>
              {weeks.map((w) => (
                <tr key={w.start} className={w.played ? undefined : 'history-quiet'}>
                  <th scope="row">{weekLabel(w.start)}</th>
                  <td>{w.played ? `${w.won} of ${w.played}` : '–'}</td>
                  <td aria-hidden="true" className="history-barcol">
                    <span className="history-bar" style={{ inlineSize: `${(w.played / most) * 100}%` }}>
                      <span className="history-bar-won" style={{ inlineSize: w.played ? `${(w.won / w.played) * 100}%` : 0 }} />
                    </span>
                  </td>
                  <td>{w.bestSeconds !== null ? clock(w.bestSeconds) : '–'}</td>
                  <td>{w.mistakes !== null ? w.mistakes.toFixed(1) : '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Text size="xs" c="dimmed" mt={4}>
          The bar is games played that week; its green part is the wins. Mistakes are a game's average.
        </Text>
      </div>
      <div>
        <Title order={5} id="history-recent" mb={4}>
          Recent games
        </Title>
        <ol className="history-list" aria-labelledby="history-recent">
          {rows.slice(0, RECENT).map((r, i) => (
            <li key={`${r.endedAt}-${i}`} className="history-game">
              <Group justify="space-between" gap={6} wrap="nowrap">
                <Text size="sm" fw={600} className="history-kind">
                  {kindOf(r)}
                </Text>
                <Badge color={r.won ? 'green' : 'gray'} variant={r.won ? 'filled' : 'light'} size="sm">
                  {r.won ? 'Won' : 'Left'}
                </Badge>
              </Group>
              <Text size="xs" c="dimmed">
                {WHEN.format(new Date(r.endedAt))} · {clock(r.seconds)} · {r.moves} {r.moves === 1 ? 'move' : 'moves'}
                {typeof r.mistakes === 'number' && ` · ${r.mistakes} ${r.mistakes === 1 ? 'mistake' : 'mistakes'}`}
                {typeof r.hints === 'number' && ` · ${r.hints} ${r.hints === 1 ? 'hint' : 'hints'}`}
                {r.difficulty && ` · ${r.difficulty} deal`}
              </Text>
            </li>
          ))}
        </ol>
        {rows.length > RECENT && (
          <Text size="xs" c="dimmed">
            Showing the latest {RECENT} of {rows.length}. The weeks above count them all.
          </Text>
        )}
      </div>
      <Text size="xs" c="dimmed">
        Kept on this device only, for this nation. Verified ranked wins are under Account.
      </Text>
    </Stack>
  )
}
