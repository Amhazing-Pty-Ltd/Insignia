// The international leaderboard: each player's best verified win at a level
// (Trained to Elite, for tri-service or one service), filtered by country and
// by clean wins (no hints, no mistakes recorded).

import { Alert, Button, Group, Loader, SegmentedControl, Select, Switch, Table, Text } from '@mantine/core'
import { useEffect, useState, type ReactElement } from 'react'
import type { BoardSort, LeaderRow, Leaderboard } from '../../shared/api'
import { flag } from '../../shared/people'
import { BOARD_LEVELS, LABEL_MODES, LEVELS, playsFor, type BoardLevel, type Play } from '../../shared/schema'
import { currentNation } from '../lib/nation'
import { useAccount } from '../lib/account'
import { api, clock } from '../lib/api'
import { COUNTRY_OPTIONS, countryName } from '../lib/countries'

const MODE_LABEL = Object.fromEntries(LABEL_MODES.map((m) => [m.value, m.label])) as Record<string, string>

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

/** The line under a player's name: the card mode and the hints. */
const detail = (row: LeaderRow): string => `${MODE_LABEL[row.labelMode]} · ${plural(row.hints, 'hint')}`

/** What puts a win on each board: the hardest level its deal and card labels reach. */
const LEVEL_RULE: Record<BoardLevel, string> = {
  2: 'Wins at Trained, and wins at any deal played with Training labels on.',
  3: 'Wins at Standard’s deal or bigger, read from abbreviations or badges.',
  4: 'Wins at Veteran’s deal, read from abbreviations.',
  5: 'Wins at Veteran’s deal, read from the badges alone.',
}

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

export function LeaderboardPanel({ defaultPlay, defaultLevel, onAccount }: { defaultPlay: Play; defaultLevel: BoardLevel; onAccount: () => void }): ReactElement {
  const account = useAccount()
  const [play, setPlay] = useState<Play>(defaultPlay)
  const [level, setLevel] = useState<BoardLevel>(defaultLevel)
  const [country, setCountry] = useState<string | null>(null)
  const [clean, setClean] = useState(false)
  const [sort, setSort] = useState<BoardSort>('time')
  const [board, setBoard] = useState<Leaderboard | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let live = true
    setLoading(true)
    api
      .leaderboard({ play, level, country, clean, sort })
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
  }, [play, level, country, clean, sort, account.me])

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
        onChange={(v) => setPlay(v as Play)}
        data={playsFor(currentNation()).map((p) => ({ value: p.value, label: p.label }))}
      />
      <SegmentedControl
        aria-label="Level"
        fullWidth
        mb="xs"
        value={String(level)}
        onChange={(v) => setLevel(Number(v) as BoardLevel)}
        data={BOARD_LEVELS.map((l) => ({ value: String(l), label: LEVELS.find((x) => x.value === l)!.name }))}
      />
      <Text size="xs" c="dimmed" mb="xs">
        {LEVEL_RULE[level]}
      </Text>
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
