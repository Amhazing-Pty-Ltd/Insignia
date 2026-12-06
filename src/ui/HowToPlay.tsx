import { List, Text, Title } from '@mantine/core'
import { Fragment, type ReactElement } from 'react'
import { playsFor } from '../../shared/schema'
import { currentNation } from '../lib/nation'

/** "a, b and c" (or "or"). */
const join = (xs: string[], last: string): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${last} ${xs[xs.length - 1]}`)

export function HowToPlay(): ReactElement {
  const nation = currentNation()
  const uk = nation === 'uk'
  const plays = playsFor(nation)
  const singles = plays.slice(1).map((p) => p.label)
  return (
    <div className="howto">
      {uk ? (
        <Text mb="sm">
          Insignia is patience (solitaire) played with British Armed Forces rank insignia. There are four suits, one for each service: the
          Royal Navy, the Royal Marines, the British Army and the Royal Air Force. Each suit runs from Ace to King, most junior rank in the deck
          to four-star. The Australian deck, where the game began, is at <a href="/au">/au</a>.
        </Text>
      ) : (
        <Text mb="sm">
          Insignia is patience (solitaire) played with Australian Defence Force rank boards. There are three suits, one for each service:
          Navy, Army and Air Force. Each suit runs from Ace to King, most junior rank in the deck to four-star.
        </Text>
      )}
      <Title order={4} mt="md" mb="xs">
        The aim
      </Title>
      <Text mb="sm">Build each service&rsquo;s pile at the top, in rank order, from its Ace up to its King.</Text>
      <Title order={4} mt="md" mb="xs">
        Moving cards
      </Title>
      <List spacing={6} mb="sm">
        <List.Item>Tap a card to pick it up, then tap where it goes. Tap a card twice to send it to its best spot (not in Insignia only, where finding the spot is the point). Changed your mind? Tap the table (or press Escape) to put it down.</List.Item>
        <List.Item>
          In the columns, a card goes on the next rank <em>up</em>, from a <em>different</em> service. A Navy Lieutenant can sit on an
          Army Major or an Air Force Squadron Leader, but not on a Navy Lieutenant Commander.
        </List.Item>
        <List.Item>You can move a run of face-up cards together, as long as its top card fits where it goes.</List.Item>
        <List.Item>Only a four-star officer (Admiral, General, Air Chief Marshal) can go into an empty column, unless the level says any card can.</List.Item>
        <List.Item>Tap the stock to turn a card over (three at a time under that house rule, when only the top one plays). When it runs out, tap again to turn the waste back over.</List.Item>
      </List>
      <Title order={4} mt="md" mb="xs">
        New game: services and levels
      </Title>
      <List spacing={6} mb="sm">
        <List.Item>
          <strong>{uk ? 'All four services' : 'Tri-service'}</strong> is the game above: {uk ? 'four' : 'three'} services, and each rank goes on the next one up from another service. It teaches
          equivalence.
        </List.Item>
        <List.Item>
          {singles.map((name, i) => (
            <Fragment key={name}>
              {i === 0 ? '' : i === singles.length - 1 ? ' or ' : ', '}
              <strong>{name}</strong>
            </Fragment>
          ))}{' '}
          plays one service&rsquo;s ranks in the four playing-card suits.
          Stack red on black, as in ordinary patience. It teaches one service&rsquo;s ladder, and deals one more column because four suits play easier.
        </List.Item>
        <List.Item>
          Five levels run from <strong>Recruit</strong> (every card labelled, any card into an empty column) to <strong>Elite</strong> (seven
          columns and the badge alone). <strong>Custom</strong> sets your own deal, labels and house rules. Your last choice is remembered.
        </List.Item>
        <List.Item>
          <strong>Playing cards</strong>, in the menu, deals classic patience with an ordinary deck: seven columns, Ace to King in four
          suits, red on black. It is practice, with no leaderboard.
        </List.Item>
      </List>
      <Title order={4} mt="md" mb="xs">
        Learning the ranks
      </Title>
      <List spacing={6} mb="sm">
        <List.Item>
          <strong>Training</strong> shows every rank&rsquo;s name and lights up the legal moves.
        </List.Item>
        <List.Item>
          <strong>Standard</strong> shows abbreviations only.
        </List.Item>
        <List.Item>
          <strong>Insignia only</strong> shows just the badge. This is the real test.
        </List.Item>
      </List>
      <Text size="sm" c="dimmed">
        Each level sets these when you deal, and Settings changes them mid-game. The Rank guide shows every rank side by side, including the ones not in the deck.
      </Text>
      <Title order={4} mt="md" mb="xs">
        Who salutes?
      </Title>
      <List spacing={6} mb="sm">
        <List.Item>
          A game in the menu: two people meet, and you tap the one who salutes first, or <strong>Neither</strong>. Only commissioned officers are
          saluted, so salute a sergeant and you will hear about it. The junior salutes first, and equal ranks do not salute each other
          first, whatever their service.
        </List.Item>
        <List.Item>
          Practice explains every answer. A drill is 20 pairs against the clock, with five seconds added for each wrong one; your best drill at each card
          label setting is kept on this device. Keys: the left and right arrows pick the left and right card; the up and down arrows and Space are Neither.
        </List.Item>
      </List>
      <Title order={4} mt="md" mb="xs">
        Ranked play
      </Title>
      <List spacing={6} mb="sm">
        <List.Item>
          Sign in (the person icon at the top right) and every new deal at Trained, Standard, Veteran or Elite is ranked: the server deals it,
          times it from the deal, and checks your moves before your time goes on the international leaderboard. {join([plays[0].label, ...singles], 'and')} each
          have their own boards. Recruit and Custom house rules are practice.
        </List.Item>
        <List.Item>
          The leaderboards split by level, Trained to Elite. A win goes on the hardest level its deal and card labels reach, so switching Training labels on in a Veteran game puts the win on Trained. You can filter by country and by clean wins.
        </List.Item>
        <List.Item>
          A mistake is a move the rules refuse. Each one is counted, and undo does not take it back; putting a card down is not a
          mistake. The Clean wins board shows wins with no hints and no mistakes.
        </List.Item>
        <List.Item>
          The rank test asks 20 timed questions. Score 18 or more for a certificate of rank equivalency you can print and share.
        </List.Item>
      </List>
    </div>
  )
}
