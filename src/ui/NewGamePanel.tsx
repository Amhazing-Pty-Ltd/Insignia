// The new game screen: nation, what to play with (all three services, or one
// service in four suits), and a level from Recruit to Elite, or Custom. It
// starts from the last game's choices and remembers the new ones on Deal.

import { Button, Divider, Group, Radio, SegmentedControl, Stack, Text, Title } from '@mantine/core'
import { useMediaQuery } from '@mantine/hooks'
import { useState, type ReactElement } from 'react'
import { flag } from '../../shared/people'
import {
  boardLevel,
  defaultSetup,
  extraColumns,
  isRankable,
  levelHelp,
  levelName,
  levelLabelOf,
  playName,
  rankedColumns,
  LABEL_MODES,
  LEVELS,
  NATIONS,
  playsFor,
  setupFor,
  type GameSetup,
  type HouseRules,
  type LabelMode,
  type Level,
  type Nation,
  type Play,
} from '../../shared/schema'
import { currentNation, goToNation } from '../lib/nation'
import { rankExamples } from '../data/deck'

const PASSES: { value: string; label: string; redeals: number | null }[] = [
  { value: 'unlimited', label: 'Unlimited', redeals: null },
  { value: '3', label: 'Three', redeals: 2 },
  { value: '1', label: 'One', redeals: 0 },
]

const passesValue = (r: HouseRules): string => PASSES.find((p) => p.redeals === r.redeals)?.value ?? 'unlimited'

export function NewGamePanel({ initial, signedIn, onDeal }: { initial: GameSetup; signedIn: boolean; onDeal: (setup: GameSetup) => void }): ReactElement {
  // From a game of Playing cards (the menu item), the choices start at a rank game.
  const nation = currentNation()
  const [setup, setSetup] = useState<GameSetup>(initial.play === 'cards' ? defaultSetup(nation) : initial)
  const plays = playsFor(nation)
  const narrow = useMediaQuery('(max-width: 30em)') ?? false
  // Four choices fit across a 390 px phone but not a 360 px one.
  const small = useMediaQuery('(max-width: 24em)') ?? false

  const choosePlay = (play: Play) => setSetup((s) => (s.level === 0 ? { ...s, play } : setupFor(play, s.level, nation)))
  const chooseLevel = (level: Level) =>
    // Custom starts from the level that was chosen, so it is one tweak away from it.
    setSetup((s) => (level === 0 ? { ...s, level: 0 } : setupFor(s.play, level, nation)))
  const custom = (change: Partial<GameSetup>) => setSetup((s) => ({ ...s, ...change, level: 0 }))
  const rule = (change: Partial<HouseRules>) => setSetup((s) => ({ ...s, rules: { ...s.rules, ...change }, level: 0 }))

  const playHelp = plays.find((p) => p.value === setup.play)?.help
  const rankable = isRankable(setup, nation)

  return (
    <Stack gap="lg">
      {/* One tap for the same game again, before any of the choices. */}
      <div>
        <Group justify="space-between" wrap="nowrap" align="center" className="deal-again">
          <div>
            <Text fw={700} lh={1.2}>
              Same again
            </Text>
            <Text size="sm" c="dimmed">
              {levelLabelOf(initial, nation)}
              {initial.level === 0 && initial.play !== 'cards' ? `, ${initial.columns} columns` : ''}
            </Text>
          </div>
          <Button size="md" style={{ flex: 'none' }} onClick={() => onDeal(initial)}>
            Deal again
          </Button>
        </Group>
        <Divider mt="lg" label="Or choose a new game" labelPosition="center" />
      </div>

      <div>
        <Title order={4} mb={6}>
          Country
        </Title>
        <SegmentedControl
          fullWidth
          // Three countries with their flags do not fit across a phone: stack them.
          orientation={NATIONS.length > 2 && narrow ? 'vertical' : 'horizontal'}
          aria-label="Country"
          value={nation}
          onChange={(v) => goToNation(v as Nation)}
          data={NATIONS.map((n) => ({ value: n.value, label: `${flag(n.flag)} ${n.label}` }))}
        />
        <Text size="sm" c="dimmed" mt={6}>
          Each country is its own deck, at its own address. Canada and the United States are on the way.
        </Text>
      </div>

      <div>
        <Title order={4} mb={6}>
          Services
        </Title>
        <SegmentedControl
          fullWidth
          // Five choices (a four-service nation) do not fit across a phone, nor four across a small one: stack them.
          orientation={(plays.length > 4 && narrow) || (plays.length > 3 && small) ? 'vertical' : 'horizontal'}
          aria-label="Services"
          value={setup.play}
          onChange={(v) => choosePlay(v as Play)}
          data={plays.map((p) => ({ value: p.value, label: p.label }))}
        />
        <Text size="sm" c="dimmed" mt={6}>
          {playHelp}
        </Text>
      </div>

      <Radio.Group value={String(setup.level)} onChange={(v) => chooseLevel(Number(v) as Level)} label={<Title order={4}>Level</Title>} aria-label="Level">
        <Stack gap={6} mt={6}>
          {LEVELS.map((l) => {
            const cols = l.columns + extraColumns(setup.play, nation)
            return (
              <Radio.Card key={l.value} value={String(l.value)} className="level-card" p="sm" radius="md" aria-label={l.name}>
                <Group wrap="nowrap" align="flex-start" gap="sm">
                  <Radio.Indicator />
                  <div>
                    <Text fw={700} lh={1.2}>
                      {l.value}. {l.name} <Text span size="sm" c="dimmed" fw={500}>· {cols} columns</Text>
                    </Text>
                    <Text size="sm" c="dimmed">
                      {levelHelp(l, nation)}
                    </Text>
                  </div>
                </Group>
              </Radio.Card>
            )
          })}
          <Radio.Card value="0" className="level-card" p="sm" radius="md" aria-label="Custom">
            <Group wrap="nowrap" align="flex-start" gap="sm">
              <Radio.Indicator />
              <div>
                <Text fw={700} lh={1.2}>
                  Custom
                </Text>
                <Text size="sm" c="dimmed">
                  Set your own deal, labels and house rules.
                </Text>
              </div>
            </Group>
          </Radio.Card>
        </Stack>
      </Radio.Group>

      {setup.level === 0 && (
        <Stack gap="sm" className="custom-rules">
          <div>
            <Text fw={600} size="sm" mb={4}>
              Columns
            </Text>
            <SegmentedControl fullWidth aria-label="Columns" value={String(setup.columns)} onChange={(v) => custom({ columns: Number(v) })} data={['5', '6', '7', '8']} />
          </div>
          <div>
            <Text fw={600} size="sm" mb={4}>
              Card labels
            </Text>
            <SegmentedControl
              fullWidth
              aria-label="Card labels for this game"
              value={setup.labelMode}
              onChange={(v) => custom({ labelMode: v as LabelMode })}
              data={LABEL_MODES.map((m) => ({ value: m.value, label: m.label }))}
            />
          </div>
          <div>
            <Text fw={600} size="sm" mb={4}>
              Turn from the stock
            </Text>
            <SegmentedControl
              fullWidth
              aria-label="Turn from the stock"
              value={String(setup.rules.draw)}
              onChange={(v) => rule({ draw: v === '3' ? 3 : 1 })}
              data={[
                { value: '1', label: 'One card' },
                { value: '3', label: 'Three cards' },
              ]}
            />
          </div>
          <div>
            <Text fw={600} size="sm" mb={4}>
              Passes through the stock
            </Text>
            <SegmentedControl
              fullWidth
              aria-label="Passes through the stock"
              value={passesValue(setup.rules)}
              onChange={(v) => rule({ redeals: PASSES.find((p) => p.value === v)!.redeals })}
              data={PASSES.map((p) => ({ value: p.value, label: p.label }))}
            />
          </div>
          <div>
            <Text fw={600} size="sm" mb={4}>
              An empty column takes
            </Text>
            <SegmentedControl
              fullWidth
              aria-label="An empty column takes"
              value={setup.rules.emptyColumn}
              onChange={(v) => rule({ emptyColumn: v === 'any' ? 'any' : 'top' })}
              data={[
                { value: 'top', label: `A ${rankExamples(nation).topShort} only` },
                { value: 'any', label: 'Any card' },
              ]}
            />
          </div>
          <Text size="xs" c="dimmed">
            Three cards at a time is the hardest rule here: the hint bot wins about one deal in fifty. Any card into an empty column is the easiest.
          </Text>
        </Stack>
      )}

      <Group justify="space-between" wrap="nowrap" align="center">
        <Text size="sm" c="dimmed">
          {signedIn
            ? rankable
              ? `Ranked: your win goes on the ${levelName(boardLevel(setup.play, setup.columns, setup.labelMode, nation))} ${playName(setup.play, nation)} leaderboard.`
              : setup.level === 1
                ? 'Practice: Recruit is not ranked.'
                : `Practice: ranked games use the standard rules, and ${playName(setup.play, nation)} boards are ${rankedColumns(setup.play, nation).join(', ')} columns.`
            : 'Practice. Sign in to put your wins on the leaderboards.'}
        </Text>
        <Button size="md" style={{ flex: 'none' }} onClick={() => onDeal(setup)}>
          Deal
        </Button>
      </Group>
    </Stack>
  )
}
