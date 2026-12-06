// Draws a rank board from its InsigniaSpec.
//
// Board space is 100 wide × 250 tall, button end at the top, the nation's name
// ("AUSTRALIA", or the suit's boardText) at the bottom. A suit's board style
// (shared/nations.ts) picks the cloth and lace: navy, army or air. Three variants:
// - "full":    the whole board upright (rank guide).
// - "upright": the part of the board that carries the insignia, standing up.
//   Cards use this by default ("vertical" setting).
// - "strip":   the same part turned on its side, the way a shoulder board
//   lies along the shoulder ("horizontal" setting): a bigger badge on a
//   small card.
// Both card variants crop to the same window, so a covered card in a column
// still shows the badge either way.

import type { ReactElement } from 'react'
import { NATIONS, suitConfig, type BoardStyle } from '../../shared/nations'
import type { InsigniaSpec, Lace, Service } from './spec'
import { Anchor, Chevron, CoatOfArms, Crown, GOLD, GOLD_DARK, Knot, NavalStar, Pip, Propeller, RoyalArms, SILVER, SILVER_DARK, SwordBaton, Wreath } from './parts'

const BOARD = {
  army: { fill: '#76643f', edge: '#4f4229', accent: GOLD, text: GOLD },
  navy: { fill: '#121316', edge: '#000000', accent: '#e4b736', text: '#e4b736' },
  air: { fill: '#20244a', edge: '#121430', accent: '#ffffff', text: '#ffffff' },
  navyBoard: { fill: '#e2b83a', edge: '#111111', accent: SILVER, text: '#ffffff' },
}

type Palette = (typeof BOARD)['army']

const styleOf = (service: Service): BoardStyle => suitConfig(service).board ?? 'army'

function palette(service: Service, spec: InsigniaSpec): Palette {
  if (spec.kind === 'navy-board') return BOARD.navyBoard
  const suit = suitConfig(service)
  const base = BOARD[styleOf(service)]
  return { ...base, fill: suit.boardFill ?? base.fill, edge: suit.boardEdge ?? base.edge }
}

function boardText(service: Service): string {
  const suit = suitConfig(service)
  return suit.boardText ?? NATIONS.find((n) => n.value === suit.nation)!.label.toUpperCase()
}

// ── Board outlines ───────────────────────────────────────────────────────

function Outline({ service, spec, p }: { service: Service; spec: InsigniaSpec; p: Palette }): ReactElement {
  if (spec.kind === 'navy-board') {
    const lines: ReactElement[] = []
    for (let x = 14; x < 90; x += 5) lines.push(<line key={x} x1={x} y1={46} x2={x} y2={246} stroke={GOLD_DARK} strokeWidth={0.8} opacity={0.45} />)
    return (
      <g>
        <path d="M6,248 V40 L50,4 L94,40 V248 Z" fill={p.fill} stroke={p.edge} strokeWidth={6} strokeLinejoin="round" />
        {lines}
        <circle cx={50} cy={34} r={11} fill={GOLD} stroke={GOLD_DARK} strokeWidth={2} />
        <circle cx={50} cy={34} r={6} fill="none" stroke={GOLD_DARK} strokeWidth={1.4} />
      </g>
    )
  }
  if (styleOf(service) === 'army') {
    return (
      <g>
        <path d="M5,248 V50 A45,45 0 0 1 95,50 V248 Z" fill={p.fill} stroke={p.edge} strokeWidth={3} />
        <circle cx={50} cy={40} r={13} fill={GOLD} stroke={GOLD_DARK} strokeWidth={2} />
        <circle cx={50} cy={40} r={8} fill="none" stroke={GOLD_DARK} strokeWidth={1.5} />
      </g>
    )
  }
  return <rect x={3} y={3} width={94} height={245} rx={4} fill={p.fill} stroke={p.edge} strokeWidth={3} />
}

function NationName({ p, text }: { p: Palette; text: string }): ReactElement {
  // In the strip variant the whole board is rotated, so the word reads along it.
  return (
    <text
      x={50}
      y={236}
      textAnchor="middle"
      fontFamily="'Arial Narrow', Arial, sans-serif"
      fontWeight={700}
      fontSize={text.length > 11 ? 12 : 15}
      letterSpacing={0.5}
      fill={p.text}
      stroke={p.fill === BOARD.navyBoard.fill ? '#111' : 'none'}
      strokeWidth={0.6}
    >
      {text}
    </text>
  )
}

// ── Insignia layouts (board space) ──────────────────────────────────────

function armyOfficer(spec: Extract<InsigniaSpec, { kind: 'army-officer' }>): ReactElement[] {
  const out: ReactElement[] = []
  // Brigadier: three pips in a triangle under the crown.
  if (spec.crown && spec.pips === 3 && !spec.swordBaton) {
    out.push(<Pip key="p1" cx={30} cy={198} r={17} />, <Pip key="p2" cx={70} cy={198} r={17} />, <Pip key="p3" cx={50} cy={164} r={17} />)
    out.push(<Crown key="c" cx={50} cy={118} w={46} />)
    return out
  }
  // Otherwise stack from the bottom up: sword and baton, pips, crown.
  let base = 216
  const gap = 8
  if (spec.swordBaton) {
    out.push(<SwordBaton key="sb" cx={50} cy={base - 20} w={74} />)
    base -= 44 + gap
  }
  for (let i = 0; i < spec.pips; i++) {
    out.push(<Pip key={`p${i}`} cx={50} cy={base - 18} r={18} />)
    base -= 36 + gap
  }
  if (spec.crown) out.push(<Crown key="c" cx={50} cy={base - 22} w={48} />)
  return out
}

function lace(stripes: Lace[], service: 'navy' | 'air'): ReactElement[] {
  const out: ReactElement[] = []
  const heights = service === 'navy' ? { n: 9, t: 4, b: 18 } : { n: 11, t: 5, b: 22 }
  const gap = service === 'navy' ? 5 : 3.5
  let bottom = 214
  stripes.forEach((kind, i) => {
    const h = heights[kind]
    const top = bottom - h
    if (service === 'navy') {
      out.push(<rect key={i} x={3} y={top} width={94} height={h} fill={BOARD.navy.accent} />)
      out.push(<line key={`l${i}`} x1={3} y1={top + h / 2} x2={97} y2={top + h / 2} stroke={GOLD_DARK} strokeWidth={0.6} opacity={0.5} />)
    } else {
      const blue = kind === 'b' ? 6 : kind === 't' ? 1.8 : 2.6
      out.push(<rect key={i} x={3} y={top} width={94} height={h} fill="#08080c" />)
      out.push(<rect key={`b${i}`} x={3} y={top + (h - blue) / 2} width={94} height={blue} fill="#8fc6ee" />)
    }
    bottom = top - gap
  })
  if (service === 'navy') {
    // The executive curl sits on the top stripe.
    const topY = bottom + gap
    out.push(<circle key="curl" cx={50} cy={topY - 8} r={9} fill="none" stroke={BOARD.navy.accent} strokeWidth={4.5} />)
  }
  return out
}

function navyBoard(spec: Extract<InsigniaSpec, { kind: 'navy-board' }>): ReactElement[] {
  const out: ReactElement[] = [<Crown key="c" cx={50} cy={78} w={46} />]
  if (spec.emblem === 'anchor') out.push(<Anchor key="a" cx={50} cy={128} h={60} colour={SILVER} />)
  else out.push(<SwordBaton key="sb" cx={50} cy={126} w={66} colour={SILVER} dark={SILVER_DARK} />)
  const layouts: Record<number, [number, number][]> = {
    1: [[50, 190]],
    2: [[50, 172], [50, 206]],
    3: [[50, 168], [33, 202], [67, 202]],
    4: [[50, 162], [31, 186], [69, 186], [50, 210]],
  }
  layouts[spec.stars].forEach(([x, y], i) => out.push(<NavalStar key={`s${i}`} cx={x} cy={y} r={spec.stars >= 3 ? 14 : 15} />))
  return out
}

function chevrons(spec: Extract<InsigniaSpec, { kind: 'chevrons' }>, service: Service): ReactElement[] {
  const out: ReactElement[] = []
  const army = styleOf(service) === 'army'
  const fill = army ? GOLD : '#ffffff'
  const stroke = army ? GOLD_DARK : undefined
  const spacing = 17
  const depth = 22
  const t = 10
  const groupH = (spec.count - 1) * spacing + depth + t
  const bottom = 206
  const top0 = bottom - groupH
  for (let i = 0; i < spec.count; i++) {
    out.push(<Chevron key={i} cx={50} top={top0 + i * spacing} w={72} depth={depth} t={t} fill={fill} stroke={stroke} />)
  }
  if (spec.crown) out.push(<Crown key="c" cx={50} cy={top0 - 30} w={44} mono={army ? undefined : '#ffffff'} />)
  if (spec.propeller) out.push(<Propeller key="pr" cx={50} cy={top0 - 28} r={30} blades={4} colour={fill} />)
  return out
}

function insignia(service: Service, spec: InsigniaSpec, p: Palette): ReactElement[] {
  switch (spec.kind) {
    case 'blank':
      return []
    case 'army-officer':
      return armyOfficer(spec)
    case 'army-cadet':
      return [<rect key="w" x={5} y={192} width={90} height={16} fill="#ffffff" />]
    case 'chevrons':
      return chevrons(spec, service)
    case 'crown': {
      const mono = styleOf(service) === 'air' ? '#ffffff' : undefined
      if (!spec.wreath) return [<Crown key="c" cx={50} cy={150} w={66} mono={mono} />]
      return [<Wreath key="w" cx={50} cy={156} r={44} colour={p.accent} />, <Crown key="c" cx={50} cy={150} w={50} mono={mono} />]
    }
    case 'royal-arms':
      return [<RoyalArms key="a" cx={50} cy={150} w={88} colour={p.accent} mono={styleOf(service) !== 'army'} />]
    case 'propeller':
      return [<Propeller key="p" cx={50} cy={150} r={38} blades={spec.blades} ring={spec.ring} colour={p.accent} />]
    case 'arms': {
      const mono = styleOf(service) !== 'army'
      if (!spec.wreath) return [<CoatOfArms key="a" cx={50} cy={150} w={88} colour={p.accent} mono={mono} />]
      return [
        <Wreath key="w" cx={50} cy={152} r={44} colour={p.accent} />,
        <CoatOfArms key="a" cx={50} cy={150} w={62} colour={p.accent} mono={mono} />,
      ]
    }
    case 'knot':
      return [<Knot key="k" cx={50} cy={150} h={110} colour={p.accent} bg={p.fill} />]
    case 'anchor':
      return [<Anchor key="a" cx={50} cy={152} h={104} colour={p.accent} />]
    case 'crossed-anchors':
      return [
        <g key="x" transform="rotate(-28 50 172)">
          <Anchor cx={50} cy={172} h={82} colour={p.accent} />
        </g>,
        <g key="y" transform="rotate(28 50 172)">
          <Anchor cx={50} cy={172} h={82} colour={p.accent} />
        </g>,
        <Crown key="c" cx={50} cy={100} w={46} />,
      ]
    case 'anchor-wreath':
      return [
        <Crown key="c" cx={50} cy={96} w={44} />,
        <Wreath key="w" cx={50} cy={168} r={40} colour={p.accent} />,
        <Anchor key="a" cx={50} cy={166} h={54} colour={p.accent} />,
      ]
    case 'navy-lace': {
      const out = lace(spec.stripes, 'navy')
      // The game's acting mark: a gold A, drawn as strokes so no font is needed.
      if (spec.acting) {
        out.push(
          <path key="acting" d="M34,178 L50,136 L66,178 M40,164 H60" fill="none" stroke={BOARD.navy.accent} strokeWidth={7} strokeLinejoin="miter" strokeLinecap="butt" />,
        )
      }
      return out
    }
    case 'raaf-lace':
      return lace(spec.stripes, 'air')
    case 'navy-board':
      return navyBoard(spec)
    case 'navy-midshipman':
      return [
        <rect key="p" x={22} y={16} width={56} height={78} fill="#ffffff" />,
        <line key="cord" x1={50} y1={52} x2={50} y2={86} stroke="#c9c9c9" strokeWidth={3} />,
        <circle key="b" cx={50} cy={42} r={11} fill={GOLD} stroke={GOLD_DARK} strokeWidth={1.6} />,
      ]
    case 'raaf-cadet':
      return [
        <path key="t" d="M24,206 V72 L50,46 L76,72 V206 Z" fill="#dfe3e8" />,
        <line key="l" x1={50} y1={80} x2={50} y2={206} stroke="#ffffff" strokeWidth={4} />,
        <circle key="b" cx={50} cy={70} r={10} fill={GOLD} stroke={GOLD_DARK} strokeWidth={1.6} />,
      ]
  }
}

/** Where along the board (y, top to bottom) the card variants look. */
function stripWindow(spec: InsigniaSpec): [number, number] {
  switch (spec.kind) {
    case 'navy-board':
      return [50, 226]
    case 'navy-midshipman':
      return [6, 156]
    default:
      return [68, 220]
  }
}

export interface BoardProps {
  service: Service
  spec: InsigniaSpec
  variant: 'full' | 'upright' | 'strip'
  className?: string
  /** Accessible description; omit to hide the drawing from screen readers. */
  title?: string
}

export function Board({ service, spec, variant, className, title }: BoardProps): ReactElement {
  const p = palette(service, spec)
  const body = (
    <>
      <Outline service={service} spec={spec} p={p} />
      {insignia(service, spec, p)}
      {variant === 'full' && <NationName p={p} text={boardText(service)} />}
    </>
  )
  const a11y = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true }
  if (variant === 'full') {
    return (
      <svg className={className} viewBox="0 0 100 250" {...a11y}>
        {body}
      </svg>
    )
  }
  const [y0, y1] = stripWindow(spec)
  if (variant === 'upright') {
    return (
      <svg className={className} viewBox={`0 ${y0} 100 ${y1 - y0}`} preserveAspectRatio="xMidYMid meet" {...a11y}>
        {body}
      </svg>
    )
  }
  // Rotate -90°: board (x, y) lands at (y, -x). The button end sits on the left.
  // Top-aligned: a card's peek shows its top, so the strip must sit there.
  return (
    <svg className={className} viewBox={`${y0} -100 ${y1 - y0} 100`} preserveAspectRatio="xMidYMin meet" {...a11y}>
      <g transform="rotate(-90)">{body}</g>
    </svg>
  )
}
