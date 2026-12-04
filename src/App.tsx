import { ActionIcon, Button, Group, Modal, Text, Tooltip } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { IconArrowBackUp, IconBulb, IconCards, IconHelp, IconMilitaryRank, IconSettings } from '@tabler/icons-react'
import type { ReactElement } from 'react'
import { useGame } from './game/useGame'
import { useSettings } from './lib/progress'
import { HowToPlay } from './ui/HowToPlay'
import { RankGuide } from './ui/RankGuide'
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

export default function App(): ReactElement {
  const settings = useSettings()
  const game = useGame(settings.columns, settings.labelMode)
  const [guideOpen, guide] = useDisclosure(false)
  const [helpOpen, help] = useDisclosure(false)
  const [settingsOpen, settingsModal] = useDisclosure(false)

  return (
    <div className="app">
      <header className="bar">
        <div className="brand">
          <span className="brand-name">Insignia</span>
          <span className="brand-sub">ADF rank solitaire</span>
        </div>
        <div className="score" aria-label={`${game.state.moves} moves, ${clock(game.seconds)} elapsed`}>
          <span>{game.state.moves} moves</span>
          <span>{clock(game.seconds)}</span>
        </div>
        <Group gap={2} wrap="nowrap" className="tools">
          <ToolButton label="New game" onClick={() => game.startNew()}>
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
            You sorted all 39 ranks in {game.wonAt.moves} moves and {clock(game.wonAt.seconds)}.
          </Text>
        )}
        <Group justify="flex-end">
          <Button variant="default" onClick={guide.open}>
            Rank guide
          </Button>
          <Button onClick={() => game.startNew()}>Deal again</Button>
        </Group>
      </Modal>

      <Modal opened={guideOpen} onClose={guide.close} title="Rank guide" size="xl" fullScreen={false} classNames={{ body: 'guide-body' }}>
        <RankGuide />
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
