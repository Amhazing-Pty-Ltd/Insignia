import { ActionIcon, Alert, Avatar, Burger, Button, Divider, Drawer, Group, Loader, Modal, NavLink, Stack, Text, Tooltip } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { IconArrowBackUp, IconBulb, IconCards, IconPlayCard, IconCertificate, IconChartBar, IconHelp, IconMilitaryAward, IconMilitaryRank, IconPlayerTrackNext, IconSettings, IconTrophy, IconUserCircle } from '@tabler/icons-react'
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react'
import { CARDS_SETUP, isBoardLevel, levelLabelOf, levelName, playName, type Play } from '../shared/schema'
import { APP_VERSION } from '../shared/version'
import { useGame, type Message, type Submission } from './game/useGame'
import { useAccount } from './lib/account'
import { clock as clockMs } from './lib/api'
import { BUILD_SHA, BUILD_SHORT } from './lib/env'
import { currentNation } from './lib/nation'
import { useSettings } from './lib/progress'
import { AccountPanel } from './ui/AccountPanel'
import { HowToPlay } from './ui/HowToPlay'
import { NewGamePanel } from './ui/NewGamePanel'
import { LeaderboardPanel } from './ui/Leaderboard'
import { RankGuide } from './ui/RankGuide'
import { RankTestPanel } from './ui/RankTest'
import { HistoryPanel } from './ui/HistoryPanel'
import { SettingsPanel } from './ui/SettingsPanel'
import { Table } from './ui/Table'
import { GameToast } from './ui/Toast'
import { SALUTE_HASH, WhoSalutes } from './ui/WhoSalutes'
import { offersSalute } from './salute/salute'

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

/** The three online panels, each its own window: the leaderboard, the rank test and your account. */
type Panel = 'board' | 'test' | 'account'

const PANEL_TITLE: Record<Panel, string> = { board: 'Leaderboard', test: 'Rank test', account: 'Account' }

/** What the win dialog says about a ranked game. */
function RankedOutcome({ submission, columns, play, onAccount }: { submission: Submission; columns: number; play: Play; onAccount: () => void }): ReactElement | null {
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
              ? `You are number ${r.position} on the ${r.level ? levelName(r.level) : `${columns}-column`} ${playName(play, currentNation())} leaderboard.`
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
  const game = useGame(settings.setup, settings.labelMode, account.canRank)
  const [guideOpen, guide] = useDisclosure(false)
  const [helpOpen, help] = useDisclosure(false)
  const [settingsOpen, settingsModal] = useDisclosure(false)
  const [historyOpen, history] = useDisclosure(false)
  const [newOpen, newGame] = useDisclosure(false)
  const [saluteOpen, salute] = useDisclosure(false)
  const [menuOpen, menu] = useDisclosure(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [signInFailed, setSignInFailed] = useState(false)

  const openCompete = (which: Panel) => setPanel(which)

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

  // Who salutes? asked for another country's deck: that address opens it again.
  useEffect(() => {
    if (window.location.hash !== SALUTE_HASH) return
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    if (offersSalute(currentNation())) salute.open()
  }, [])

  // Escape puts a picked-up card down, unless a dialog is open (Escape closes that instead).
  const putDown = game.putDown
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('[role="dialog"]')) putDown()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [putDown])

  // Signing in turns an untouched practice deal into a ranked one.
  useEffect(() => {
    if (account.canRank && !game.runId && game.state.moves === 0 && !game.won) game.startNew()
  }, [account.canRank])

  /** What a card is called in the game on the table: a rank, or a playing card. */
  const unit = game.setup.play === 'cards' ? 'card' : 'rank'

  // Every card can go home: offer Finish in the toast (and in the menu), even after a plain move.
  const offerFinish = game.finishable && !game.won
  const toastMessage = useMemo<Message>(
    () => (offerFinish && !game.message.text.trim() ? { text: `Every ${unit} can go home from here.`, tone: 'good' } : game.message),
    [game.message, offerFinish, unit],
  )

  const menuItems = [
    { label: 'New game', hint: `Now: ${levelLabelOf(game.setup, currentNation())}${game.difficulty ? `, ${game.difficulty} deal` : ''}`, icon: <IconCards size={20} />, run: newGame.open, disabled: game.dealing },
    { label: 'Playing cards', hint: 'Classic patience with an ordinary deck', icon: <IconPlayCard size={20} />, run: () => game.startNew(CARDS_SETUP), disabled: game.dealing },
    ...(offersSalute(currentNation()) ? [{ label: 'Who salutes?', hint: 'Two ranks meet: who salutes first?', icon: <IconMilitaryAward size={20} />, run: salute.open, disabled: false }] : []),
    ...(offerFinish ? [{ label: 'Finish', hint: `Send every ${unit} home`, icon: <IconPlayerTrackNext size={20} />, run: game.finish, disabled: false }] : []),
    { label: 'Rank guide', hint: 'Every rank and its equivalents', icon: <IconMilitaryRank size={20} />, run: guide.open, disabled: false },
    { label: 'Leaderboard', hint: 'Ranked wins from around the world', icon: <IconTrophy size={20} />, run: () => openCompete('board'), disabled: false },
    { label: 'Rank test', hint: 'Test your rank knowledge for a certificate', icon: <IconCertificate size={20} />, run: () => openCompete('test'), disabled: false },
    { label: 'History', hint: 'Your games and how you are improving', icon: <IconChartBar size={20} />, run: history.open, disabled: false },
    { label: 'How to play', hint: undefined, icon: <IconHelp size={20} />, run: help.open, disabled: false },
    { label: 'Settings', hint: undefined, icon: <IconSettings size={20} />, run: settingsModal.open, disabled: false },
  ]

  return (
    <div className="app">
      <header className="bar">
        <Burger ref={menuButton} opened={menuOpen} onClick={menu.toggle} size="sm" color="#e9ecef" aria-label="Menu" aria-expanded={menuOpen} className="menu-button" />
        <div className="brand">
          {/* The Amhazing bulb, baked dark variant from md-claude's brand kit (the header is always dark). */}
          <img className="brand-logo" src="/amhazing-bulb.svg" alt="Amhazing" width={30} height={30} />
          <span className="brand-name">Insignia</span>
        </div>
        <div className="score" aria-label={`${game.runId ? 'Ranked game. ' : ''}${game.state.moves} moves, ${clock(game.seconds)} elapsed`}>
          <span>{game.state.moves} moves</span>
          <span>
            {game.runId && <IconTrophy size={12} className="ranked-mark" aria-hidden />}
            {clock(game.seconds)}
          </span>
        </div>
        <Group gap={2} wrap="nowrap" className="tools">
          <ToolButton label="Undo" onClick={game.undo} disabled={!game.canUndo}>
            <IconArrowBackUp />
          </ToolButton>
          <ToolButton label="Hint" onClick={game.showHint} disabled={game.won}>
            <IconBulb />
          </ToolButton>
          <ToolButton label={account.me ? `Account: ${account.me.user.name}` : 'Account: sign in'} onClick={() => openCompete('account')}>
            {account.me?.user.image ? <Avatar src={account.me.user.image} alt="" size={30} radius="xl" /> : <IconUserCircle />}
          </ToolButton>
        </Group>
      </header>

      {/* The menu: SpellRR's left drawer, so the table keeps the screen. */}
      <Drawer
        opened={menuOpen}
        onClose={menu.close}
        position="left"
        size={296}
        withCloseButton={false}
        padding={0}
        title="Menu"
        styles={{ header: { display: 'none' } }}
        overlayProps={{ backgroundOpacity: 0.45, blur: 1 }}
        transitionProps={{ transition: 'slide-right' }}
      >
        <Stack h="100dvh" gap={0} className="menu">
          <div className="menu-brand">
            <img src="/amhazing-bulb.svg" alt="" width={40} height={40} />
            <div>
              <div className="brand-name">Insignia</div>
              <div className="menu-sub">{currentNation() === 'uk' ? 'British forces rank solitaire' : 'ADF rank solitaire'}</div>
            </div>
          </div>
          <Divider />
          <Stack gap={2} p="sm" style={{ flex: 1 }}>
            {menuItems.map((item) => (
              <NavLink
                key={item.label}
                component="button"
                label={item.label}
                description={item.hint}
                aria-label={item.label}
                leftSection={item.icon}
                disabled={item.disabled}
                onClick={() => {
                  // Focus the menu button first, so a dialog the item opens hands focus back there.
                  menuButton.current?.focus()
                  menu.close()
                  item.run()
                }}
                styles={{ root: { borderRadius: 999, fontWeight: 600 }, label: { fontSize: 15 } }}
              />
            ))}
          </Stack>
          <Divider />
          <Text px="md" pt="sm" size="xs" c="dimmed" title={BUILD_SHA} className="menu-foot">
            Amhazing Pty Ltd · v{APP_VERSION} · build {BUILD_SHORT}
          </Text>
        </Stack>
      </Drawer>

      {/* A tap on the bare table (anything but a card or a pile, which are all buttons) puts a picked-up card down. */}
      <main
        className="felt"
        onClick={(e) => {
          if (!(e.target as Element).closest('button')) game.putDown()
        }}
      >
        <Table
          state={game.state}
          engine={game.engine}
          fan={game.setup.rules.draw === 3}
          mode={settings.labelMode}
          orientation={settings.orientation}
          selected={game.selected}
          highlight={game.highlight}
          onCard={game.tapCard}
          onTarget={game.tapTarget}
          onStock={game.tapStock}
        />
      </main>

      <GameToast
        message={toastMessage}
        hidden={menuOpen || guideOpen || helpOpen || settingsOpen || newOpen || saluteOpen || panel !== null || !!game.wonAt}
        persist={offerFinish}
        action={
          offerFinish ? (
            <Button size="compact-sm" color="yellow" className="toast-action" onClick={game.finish}>
              Finish
            </Button>
          ) : undefined
        }
      />

      <Modal opened={!!game.wonAt} onClose={game.dismissWin} title={`Every ${unit} is home`} centered>
        {game.wonAt && (
          <Text mb="md">
            You sorted all {game.engine.deck.cards.length} {unit}s in {game.wonAt.moves} moves and {clock(game.wonAt.seconds)}, with{' '}
            {game.wonAt.mistakes === 0 ? 'no mistakes' : `${game.wonAt.mistakes} mistake${game.wonAt.mistakes === 1 ? '' : 's'}`} and{' '}
            {game.wonAt.hints === 0 ? 'no hints' : `${game.wonAt.hints} hint${game.wonAt.hints === 1 ? '' : 's'}`}.
            {game.wonAt.mistakes === 0 && game.wonAt.hints === 0 ? ' A clean win.' : ''}
            {game.difficulty ? ` The solver rated this deal ${game.difficulty}.` : ''}
          </Text>
        )}
        <RankedOutcome
          submission={game.submission}
          columns={game.state.tableau.length}
          play={game.setup.play}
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
          {game.setup.play !== 'cards' && (
            <Button variant="default" onClick={guide.open}>
              Rank guide
            </Button>
          )}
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
      <Modal opened={panel !== null} onClose={() => setPanel(null)} title={panel ? PANEL_TITLE[panel] : ''} size="lg">
        {panel === 'board' && <LeaderboardPanel defaultPlay={settings.setup.play === 'cards' ? 'tri' : settings.setup.play} defaultLevel={isBoardLevel(settings.setup.level) ? settings.setup.level : 3} onAccount={() => setPanel('account')} />}
        {panel === 'test' && (
          <RankTestPanel
            onAccount={() => setPanel('account')}
            onGuide={() => {
              setPanel(null)
              guide.open()
            }}
          />
        )}
        {panel === 'account' && <AccountPanel signInFailed={signInFailed} />}
      </Modal>
      <Modal opened={saluteOpen} onClose={salute.close} title="Who salutes?" size="lg">
        <WhoSalutes
          onGuide={() => {
            salute.close()
            guide.open()
          }}
        />
      </Modal>
      <Modal opened={helpOpen} onClose={help.close} title="How to play" size="lg">
        <HowToPlay />
      </Modal>
      <Modal opened={historyOpen} onClose={history.close} title="History" size="lg">
        <HistoryPanel />
      </Modal>
      <Modal opened={settingsOpen} onClose={settingsModal.close} title="Settings" size="lg">
        <SettingsPanel />
      </Modal>
      <Modal opened={newOpen} onClose={newGame.close} title="New game" size="lg">
        <NewGamePanel
          initial={game.setup}
          signedIn={account.canRank}
          onDeal={(setup) => {
            newGame.close()
            game.startNew(setup)
          }}
        />
      </Modal>
    </div>
  )
}
