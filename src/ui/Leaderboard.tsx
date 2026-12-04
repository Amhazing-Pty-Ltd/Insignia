// The international leaderboard: each player's best verified time on a deal
// size, filtered by country and by games played entirely from the badges.

import { Alert, Button, Group, Loader, SegmentedControl, Select, Switch, Table, Text } from '@mantine/core'
import { useEffect, useState, type ReactElement } from 'react'
import type { LeaderRow, Leaderboard } from '../../shared/api'
import { flag } from '../../shared/people'
import { COLUMN_OPTIONS, LABEL_MODES, type Columns } from '../../shared/schema'
import { useAccount } from '../lib/account'
import { api, clock } from '../lib/api'
import { COUNTRY_OPTIONS, countryName } from '../lib/countries'

const MODE_LABEL = Object.fromEntries(LABEL_MODES.map((m) => [m.value, m.label])) as Record<string, string>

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
        <span className="board-mode">{MODE_LABEL[row.labelMode]}</span>
      </Table.Td>
      <Table.Td className="board-num">{clock(row.ms)}</Table.Td>
      <Table.Td className="board-num">{row.moves}</Table.Td>
    </Table.Tr>
  )
}

export function LeaderboardPanel({ defaultColumns, onAccount }: { defaultColumns: Columns; onAccount: () => void }): ReactElement {
  const account = useAccount()
  const [columns, setColumns] = useState<Columns>(defaultColumns)
  const [country, setCountry] = useState<string | null>(null)
  const [insigniaOnly, setInsigniaOnly] = useState(false)
  const [board, setBoard] = useState<Leaderboard | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let live = true
    setLoading(true)
    api
      .leaderboard(columns, country, insigniaOnly)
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
  }, [columns, country, insigniaOnly, account.me])

  const signedOut = account.ready && !account.me && account.health?.accounts
  const noProfile = account.me && !account.me.profile

  return (
    <div className="board">
      <Text size="sm" mb="sm">
        Each player's fastest verified win. The server deals every ranked game, times it from the deal, and replays the moves before a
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
        aria-label="Deal"
        fullWidth
        mb="xs"
        value={String(columns)}
        onChange={(v) => setColumns(Number(v) as Columns)}
        data={COLUMN_OPTIONS.map((o) => ({ value: String(o.value), label: o.label }))}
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
        <Switch label="Insignia only games" checked={insigniaOnly} onChange={(e) => setInsigniaOnly(e.currentTarget.checked)} />
      </Group>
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
                <Table.Th className="board-num">Time</Table.Th>
                <Table.Th className="board-num">Moves</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {board.rows.map((r) => (
                <Row key={`${r.position}-${r.name}`} row={r} />
              ))}
              {board.mine && (
                <>
                  <Table.Tr aria-hidden>
                    <Table.Td colSpan={4} className="board-gap">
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
        Shown under the most helpful card mode used during the game. Wins faster than hands can move are kept off the board.
      </Text>
    </div>
  )
}
