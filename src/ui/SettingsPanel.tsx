import { Anchor, SegmentedControl, Stack, Text, Title } from '@mantine/core'
import { useMediaQuery } from '@mantine/hooks'
import type { ReactElement } from 'react'
import { flag } from '../../shared/people'
import { LABEL_MODES, NATIONS, ORIENTATIONS, type LabelMode, type Nation, type Orientation } from '../../shared/schema'
import { APP_VERSION } from '../../shared/version'
import { BUILD_DATE, BUILD_SHA, BUILD_SHORT } from '../lib/env'
import { currentNation } from '../lib/nation'
import { setLabelMode, setNation, setOrientation, useSettings, useStats } from '../lib/progress'

function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`
}

export function SettingsPanel(): ReactElement {
  const { labelMode, orientation, nation } = useSettings()
  const stats = useStats()
  const narrow = useMediaQuery('(max-width: 30em)') ?? false
  const modeHelp = LABEL_MODES.find((m) => m.value === labelMode)?.help
  const orientHelp = ORIENTATIONS.find((o) => o.value === orientation)?.help
  return (
    <Stack gap="lg">
      <div>
        <Title order={4} mb={6}>
          Nation
        </Title>
        <SegmentedControl
          fullWidth
          // Three nations with their flags do not fit across a phone: stack them.
          orientation={NATIONS.length > 2 && narrow ? 'vertical' : 'horizontal'}
          aria-label="Nation"
          value={nation}
          onChange={(v) => setNation(v as Nation)}
          data={NATIONS.map((n) => ({ value: n.value, label: `${flag(n.flag)} ${n.label}` }))}
        />
        <Text size="sm" c="dimmed" mt={6}>
          Each nation's ranks are their own deck at their own address (this page is /{currentNation()}). Your choice here is the deck the
          plain address opens. New Zealand, Canada and the United States are coming.
        </Text>
      </div>
      <div>
        <Title order={4} mb={6}>
          Cards show
        </Title>
        <SegmentedControl
          fullWidth
          aria-label="Cards show"
          value={labelMode}
          onChange={(v) => setLabelMode(v as LabelMode)}
          data={LABEL_MODES.map((m) => ({ value: m.value, label: m.label }))}
        />
        <Text size="sm" c="dimmed" mt={6}>
          {modeHelp} Each new game sets this from its level; change it here mid-game.
        </Text>
      </div>
      <div>
        <Title order={4} mb={6}>
          Rank board
        </Title>
        <SegmentedControl
          fullWidth
          aria-label="Rank board"
          value={orientation}
          onChange={(v) => setOrientation(v as Orientation)}
          data={ORIENTATIONS.map((o) => ({ value: o.value, label: o.label }))}
        />
        <Text size="sm" c="dimmed" mt={6}>
          {orientHelp}
        </Text>
      </div>
      <div>
        <Title order={4} mb={6}>
          Your record
        </Title>
        <Text size="sm">
          {stats.played === 0
            ? 'No games finished yet.'
            : `Won ${stats.won} of ${stats.played}${stats.bestSeconds !== null ? `. Fastest win ${clock(stats.bestSeconds)}, fewest moves ${stats.bestMoves}.` : '.'}`}
          {stats.cleanWins > 0 && ` Clean wins (no hints, no mistakes): ${stats.cleanWins}.`}
          {stats.recentMistakes !== null && ` Mistakes over your last ten games: ${stats.recentMistakes.toFixed(1)} a game.`}
        </Text>
        <Text size="xs" c="dimmed" mt={4}>
          Every game on this device, ranked or not. Verified ranked wins are under Account (the person icon at the top right).
        </Text>
      </div>
      <Text size="xs" c="dimmed">
        Insignia is an independent training aid by Amhazing Pty Ltd. It is not produced or endorsed by the Department of Defence.{' '}
        <Anchor href="/privacy.html" target="_blank" size="xs">
          Privacy
        </Anchor>
        .{' '}
        <span title={BUILD_SHA}>
          v{APP_VERSION} · build {BUILD_SHORT} · {BUILD_DATE}
        </span>
      </Text>
    </Stack>
  )
}
