// The international leaderboard: each player's best verified win on a deal
// size, filtered by country, by games played entirely from the badges, and by
// clean wins (no hints, no mistakes recorded).

import { Alert, Button, Group, Loader, SegmentedControl, Select, Switch, Table, Text } from '@mantine/core'
import { useEffect, useState, type ReactElement } from 'react'
import type { BoardSort, LeaderRow, Leaderboard } from '../../shared/api'
import { flag } from '../../shared/people'
import { LABEL_MODES, PLAYS, rankedColumns, type LabelMode, type Play } from '../../shared/schema'
import { useAccount } from '../lib/account'
import { api, clock } from '../lib/api'
import { COUNTRY_OPTIONS, countryName } from '../lib/countries'

const MODE_LABEL = Object.fromEntries(LABEL_MODES.map((m) => [m.value, m.label])) as Record<string, string>

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

/** The line under a player's name: the card mode and the hints. */
const detail = (row: LeaderRow): string => `${MODE_LABEL[row.labelMode]} · ${plural(row.hints, 'hint')}`

const SORTS: { value: BoardSort; label: string }[] = [
  { value: 'time', label: 'Time' },
  { value: 'moves', label: 'Moves' },
  { value: 'mistakes', label: 'Mistakes' },
]

function Row({ row }: { row: LeaderRow }): ReactElement {
  return (
    <Table.Tr className={row.me ? 'board-me' : undefined} aria-current={row.me ? 'true' : undefined}>
      <Table.Td className="board-pos">{row.position}</Table.Td>
      <Table.Td>
        <span className="board-name">
          {row.country && (
            <span className="board-flag" role="img" aria-label={countryName(row.country)} title={countryName(row.country)}>
              {flag(row.country)}
            </span>
          )}
          {row.name}
          {row.me && <span className="board-you"> (you)</span>}
        </span>
        <span className="board-mode">{detail(row)}</span>
      </Table.Td>
      <Table.Td className="board-num">{clock(row.ms)}</Table.Td>
      <Table.Td className="board-num">{row.moves}</Table.Td>
      {/* A dash for wins recorded before mistakes were counted. */}
      <Table.Td className="board-num">{row.mistakes ?? '–'}</Table.Td>
    </Table.Tr>
  )
}

export function LeaderboardPanel({ defaultPlay, defaultColumns, onAccount }: { defaultPlay: Play; defaultColumns: number; onAccount: () => void }): ReactElement {
  const account = useAccount()
  const [play, setPlay] = useState<Play>(defaultPlay)
  const sizes = rankedColumns(play)
  // The board for the game you play, or the middle size when that one has no board.
  const [columns, setColumns] = useState<number>(sizes.includes(defaultColumns) ? defaultColumns : sizes[1])
  const [country, setCountry] = useState<string | null>(null)
  const [mode, setMode] = useState<LabelMode | null>(null)
  const [clean, setClean] = useState(false)
  const [sort, setSort] = useState<BoardSort>('time')
  const [board, setBoard] = useState<Leaderboard | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let live = true
    setLoading(true)
    api
      .leaderboard({ play, columns, country, mode, clean, sort })
      .then((b) => {
        if (!live) return
        setBoard(b)
        setError(null)
      })
      .catch((e: Error) => live && setError(e.message))
      .finally(() => live && setLoading(false))
    return () => {
      live = false
    }
  }, [play, columns, country, mode, clean, sort, account.me])

  const signedOut = account.ready && !account.me && account.health?.accounts
  const noProfile = account.me && !account.me.profile

  return (
    <div className="board">
      <Text size="sm" mb="sm">
        Each player's best verified win. The server deals every ranked game, times it from the deal, and replays the moves before a
        time goes up.
      </Text>
      {signedOut && (
        <Alert variant="light" color="yellow" mb="sm">
          <Group justify="space-between" gap="xs">
            <span>Sign in to put your wins on the board.</span>
            <Button size="compact-sm" onClick={onAccount}>
              Sign in
            </Button>
          </Group>
        </Alert>
      )}
      {noProfile && (
        <Alert variant="light" color="yellow" mb="sm">
          <Group justify="space-between" gap="xs">
            <span>Choose a leaderboard name to appear here.</span>
            <Button size="compact-sm" onClick={onAccount}>
              Choose a name
            </Button>
          </Group>
        </Alert>
      )}
      <SegmentedControl
        aria-label="Services"
        fullWidth
        mb="xs"
        value={play}
        onChange={(v) => {
          const next = v as Play
          // Each set of boards has its own sizes: keep the same step (Trained, Standard, Veteran).
          setColumns(rankedColumns(next)[Math.max(0, sizes.indexOf(columns))])
          setPlay(next)
        }}
        data={PLAYS.map((p) => ({ value: p.value, label: p.label }))}
      />
      <SegmentedControl
        aria-label="Deal"
        fullWidth
        mb="xs"
        value={String(columns)}
        onChange={(v) => setColumns(Number(v))}
        data={sizes.map((n) => ({ value: String(n), label: `${n} columns` }))}
      />
      <Group gap="sm" mb="sm" align="center" wrap="wrap">
        <Select
          aria-label="Country"
          placeholder="All countries"
          data={COUNTRY_OPTIONS}
          value={country}
          onChange={setCountry}
          searchable
          clearable
          nothingFoundMessage="No country by that name"
          className="board-country"
        />
        <Select
          aria-label="Card mode"
          placeholder="Every card mode"
          data={LABEL_MODES.map((m) => ({ value: m.value, label: `${m.label} games` }))}
          value={mode}
          onChange={(v) => setMode(v as LabelMode | null)}
          clearable
          allowDeselect
          className="board-mode-filter"
        />
        <Switch label="Clean wins" checked={clean} onChange={(e) => setClean(e.currentTarget.checked)} />
      </Group>
      <div className="board-sort">
        <Text size="sm" component="span" aria-hidden>
          Sort by
        </Text>
        <SegmentedControl aria-label="Sort by" size="xs" value={sort} onChange={(v) => setSort(v as BoardSort)} data={SORTS} />
      </div>
      {clean && (
        <Text size="xs" c="dimmed" mb="sm">
          Clean wins: no hints and no mistakes recorded. The server checks every mistake it is sent, but it cannot see one an app
          leaves out, so a clean win is taken on trust.
        </Text>
      )}
      {error ? (
        <Alert color="red" variant="light">
          {error}
        </Alert>
      ) : loading && !board ? (
        <Group justify="center" py="lg">
          <Loader size="sm" />
        </Group>
      ) : board && board.rows.length === 0 ? (
        <Text c="dimmed" ta="center" py="lg">
          No ranked wins on this board yet.{account.me ? ' Win a ranked game to be first.' : ''}
        </Text>
      ) : (
        board && (
          <Table striped className="board-table" aria-label="Leaderboard" aria-busy={loading}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th className="board-pos">#</Table.Th>
                <Table.Th>Player</Table.Th>
                <Table.Th className="board-num" aria-sort={sort === 'time' ? 'ascending' : undefined}>
                  Time
                </Table.Th>
                <Table.Th className="board-num" aria-sort={sort === 'moves' ? 'ascending' : undefined}>
                  Moves
                </Table.Th>
                <Table.Th className="board-num" aria-sort={sort === 'mistakes' ? 'ascending' : undefined}>
                  Mistakes
                </Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {board.rows.map((r) => (
                <Row key={`${r.position}-${r.name}`} row={r} />
              ))}
              {board.mine && (
                <>
                  <Table.Tr aria-hidden>
                    <Table.Td colSpan={5} className="board-gap">
                      ⋯
                    </Table.Td>
                  </Table.Tr>
                  <Row row={board.mine} />
                </>
              )}
            </Table.Tbody>
          </Table>
        )
      )}
      <Text size="xs" c="dimmed" mt="sm">
        Each player's best game for the chosen order; ties go to the faster win. Under each name: the most helpful card mode used
        and the hints taken. A dash means the win came before mistakes were counted. Wins faster than hands can move are kept off
        the board.
      </Text>
    </div>
  )
}
