import { ActionIcon, Alert, Button, Group, Loader, Modal, SegmentedControl, Text, Tooltip } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { IconArrowBackUp, IconBulb, IconCards, IconHelp, IconMilitaryRank, IconSettings, IconTrophy } from '@tabler/icons-react'
import { useEffect, useState, type ReactElement } from 'react'
import { COLUMN_OPTIONS } from '../shared/schema'
import { DECK } from './data/deck'
import { useGame, type Submission } from './game/useGame'
import { useAccount } from './lib/account'
import { clock as clockMs } from './lib/api'
import { useSettings } from './lib/progress'
import { AccountPanel } from './ui/AccountPanel'
import { HowToPlay } from './ui/HowToPlay'
import { LeaderboardPanel } from './ui/Leaderboard'
import { RankGuide } from './ui/RankGuide'
import { RankTestPanel } from './ui/RankTest'
import { SettingsPanel } from './ui/SettingsPanel'
import { Table } from './ui/Table'

function clock(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

/** An icon-only button with a real accessible name (a Tooltip alone gives none). */
function ToolButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactElement }): ReactElement {
  return (
    <Tooltip label={label} openDelay={400}>
      <ActionIcon variant="subtle" color="gray" size="xl" aria-label={label} onClick={onClick} disabled={disabled} className="tool">
        {children}
      </ActionIcon>
    </Tooltip>
  )
}

type CompeteTab = 'board' | 'test' | 'account'

const DEAL_NAME = Object.fromEntries(COLUMN_OPTIONS.map((o) => [o.value, o.label])) as Record<number, string>

/** What the win dialog says about a ranked game. */
function RankedOutcome({ submission, columns, onAccount }: { submission: Submission; columns: number; onAccount: () => void }): ReactElement | null {
  const account = useAccount()
  switch (submission.status) {
    case 'none':
      return null
    case 'checking':
      return (
        <Group gap="xs" mb="md">
          <Loader size="xs" />
          <Text size="sm">Checking your moves with the server…</Text>
        </Group>
      )
    case 'done': {
      const r = submission.result
      if (r.tooFast) {
        return (
          <Alert variant="light" color="yellow" mb="md">
            Recorded, but that was faster than hands can move, so it stays off the leaderboard.
          </Alert>
        )
      }
      return (
        <Alert variant="light" color="green" mb="md" title="Verified">
          <Text size="sm">
            Official time {clockMs(r.ms)}, {r.moves} moves{r.personalBest ? ': a personal best' : ''}.{' '}
            {r.position !== null
              ? `You are number ${r.position} on the ${DEAL_NAME[columns]} leaderboard.`
              : account.me?.profile
                ? 'You have chosen not to appear on the leaderboards.'
                : 'Choose a leaderboard name to appear on the boards.'}
          </Text>
          {r.position === null && !account.me?.profile && (
            <Button size="compact-sm" mt="xs" onClick={onAccount}>
              Choose a name
            </Button>
          )}
        </Alert>
      )
    }
    case 'waiting':
      return (
        <Alert variant="light" color="yellow" mb="md">
          {submission.error}
        </Alert>
      )
    case 'failed':
      return (
        <Alert variant="light" color="red" mb="md">
          The server could not verify this game: {submission.error}
        </Alert>
      )
  }
}

export default function App(): ReactElement {
  const settings = useSettings()
  const account = useAccount()
  const game = useGame(settings.columns, settings.labelMode, account.canRank)
  const [guideOpen, guide] = useDisclosure(false)
  const [helpOpen, help] = useDisclosure(false)
  const [settingsOpen, settingsModal] = useDisclosure(false)
  const [competeOpen, compete] = useDisclosure(false)
  const [tab, setTab] = useState<CompeteTab>('board')
  const [signInFailed, setSignInFailed] = useState(false)

  const openCompete = (which: CompeteTab) => {
    setTab(which)
    compete.open()
  }

  // Back from Google: show the account, then tidy the address bar.
  useEffect(() => {
    const url = new URL(window.location.href)
    const back = url.searchParams.get('signed-in')
    if (back === null) return
    setSignInFailed(back !== '1')
    openCompete('account')
    url.searchParams.delete('signed-in')
    url.searchParams.delete('error')
    window.history.replaceState(null, '', url.pathname + url.search + url.hash)
  }, [])

  // Signing in turns an untouched practice deal into a ranked one.
  useEffect(() => {
    if (account.canRank && !game.runId && game.state.moves === 0 && !game.won) game.startNew()
  }, [account.canRank])

  return (
    <div className="app">
      <header className="bar">
        <div className="brand">
          {/* The Amhazing bulb, baked dark variant from md-claude's brand kit (the header is always dark). */}
          <img className="brand-logo" src="/amhazing-bulb.svg" alt="Amhazing" width={34} height={34} />
          <div className="brand-text">
            <span className="brand-name">Insignia</span>
            <span className="brand-sub">ADF rank solitaire</span>
          </div>
        </div>
        <div className="score" aria-label={`${game.runId ? 'Ranked game. ' : ''}${game.state.moves} moves, ${clock(game.seconds)} elapsed`}>
          <span>{game.state.moves} moves</span>
          <span>
            {game.runId && <IconTrophy size={12} className="ranked-mark" aria-hidden />}
            {clock(game.seconds)}
          </span>
        </div>
        <Group gap={2} wrap="nowrap" className="tools">
          <ToolButton label="New game" onClick={() => game.startNew()} disabled={game.dealing}>
            <IconCards />
          </ToolButton>
          <ToolButton label="Undo" onClick={game.undo} disabled={!game.canUndo}>
            <IconArrowBackUp />
          </ToolButton>
          <ToolButton label="Hint" onClick={game.showHint} disabled={game.won}>
            <IconBulb />
          </ToolButton>
          <ToolButton label="Rank guide" onClick={guide.open}>
            <IconMilitaryRank />
          </ToolButton>
          <ToolButton label="Leaderboard, test and account" onClick={() => openCompete('board')}>
            <IconTrophy />
          </ToolButton>
          <ToolButton label="How to play" onClick={help.open}>
            <IconHelp />
          </ToolButton>
          <ToolButton label="Settings" onClick={settingsModal.open}>
            <IconSettings />
          </ToolButton>
        </Group>
      </header>

      <div className={`message tone-${game.message.tone}`} role="status" aria-live="polite">
        <span>{game.message.text}</span>
        {game.finishable && !game.won && (
          <Button size="compact-sm" color="yellow" onClick={game.finish}>
            Finish
          </Button>
        )}
      </div>

      <main className="felt">
        <Table
          state={game.state}
          mode={settings.labelMode}
          orientation={settings.orientation}
          selected={game.selected}
          highlight={game.highlight}
          onCard={game.tapCard}
          onCardDouble={game.autoMove}
          onTarget={game.tapTarget}
          onStock={game.tapStock}
        />
      </main>

      <Modal opened={!!game.wonAt} onClose={game.dismissWin} title="Every rank is home" centered>
        {game.wonAt && (
          <Text mb="md">
            You sorted all {DECK.length} ranks in {game.wonAt.moves} moves and {clock(game.wonAt.seconds)}.
          </Text>
        )}
        <RankedOutcome
          submission={game.submission}
          columns={game.state.tableau.length}
          onAccount={() => {
            game.dismissWin()
            openCompete('account')
          }}
        />
        {game.submission.status === 'none' && account.health?.accounts && !account.me && (
          <Text size="sm" c="dimmed" mb="md">
            Sign in and your next wins go on the international leaderboard.
          </Text>
        )}
        <Group justify="flex-end">
          <Button variant="default" onClick={guide.open}>
            Rank guide
          </Button>
          {game.submission.status === 'done' && (
            <Button
              variant="default"
              onClick={() => {
                game.dismissWin()
                openCompete('board')
              }}
            >
              Leaderboard
            </Button>
          )}
          <Button onClick={() => game.startNew()}>Deal again</Button>
        </Group>
      </Modal>

      <Modal opened={guideOpen} onClose={guide.close} title="Rank guide" size="xl" fullScreen={false} classNames={{ body: 'guide-body' }}>
        <RankGuide />
      </Modal>
      <Modal opened={competeOpen} onClose={compete.close} title="Ranked play" size="lg">
        <SegmentedControl
          aria-label="Ranked play"
          fullWidth
          mb="md"
          value={tab}
          onChange={(v) => setTab(v as CompeteTab)}
          data={[
            { value: 'board', label: 'Leaderboard' },
            { value: 'test', label: 'Rank test' },
            { value: 'account', label: account.me ? 'Account' : 'Sign in' },
          ]}
        />
        {tab === 'board' && <LeaderboardPanel defaultColumns={settings.columns} onAccount={() => setTab('account')} />}
        {tab === 'test' && (
          <RankTestPanel
            onAccount={() => setTab('account')}
            onGuide={() => {
              compete.close()
              guide.open()
            }}
          />
        )}
        {tab === 'account' && <AccountPanel signInFailed={signInFailed} />}
      </Modal>
      <Modal opened={helpOpen} onClose={help.close} title="How to play" size="lg">
        <HowToPlay />
      </Modal>
      <Modal opened={settingsOpen} onClose={settingsModal.close} title="Settings" size="lg">
        <SettingsPanel onNewGame={(cols) => { game.startNew(cols); settingsModal.close() }} />
      </Modal>
    </div>
  )
}
