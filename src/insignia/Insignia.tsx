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
import { NATIONS, crownOf, suitConfig, type BoardStyle } from '../../shared/nations'
import type { ChevronFill, ChevronWidth, InsigniaSpec, Lace, Service } from './spec'
import {
  Anchor,
  Chevron,
  CL_BRAID,
  CL_CORD,
  CL_CRIMSON,
  CL_FLAG_BLUE,
  CL_FLAG_RED,
  CL_RED,
  CoatOfArms,
  Crown,
  CrownStyleContext,
  FACH_SILVER,
  GOLD,
  GOLD_DARK,
  Knot,
  NavalStar,
  NzArms,
  Pip,
  Propeller,
  RED,
  RoyalArms,
  SILVER,
  SILVER_DARK,
  Star5,
  SwordBaton,
  Wreath,
} from './parts'

const BOARD = {
  army: { fill: '#76643f', edge: '#4f4229', accent: GOLD, text: GOLD },
  navy: { fill: '#121316', edge: '#000000', accent: '#e4b736', text: '#e4b736' },
  air: { fill: '#20244a', edge: '#121430', accent: '#ffffff', text: '#ffffff' },
  navyBoard: { fill: '#e2b83a', edge: '#111111', accent: SILVER, text: '#ffffff' },
}

type Palette = (typeof BOARD)['army']

const styleOf = (service: Service): BoardStyle => suitConfig(service).board ?? 'army'

/** Chile's Ejército officer boards bring their own cloth (Outline draws them whole). */
const CL_BOARDS: Partial<Record<InsigniaSpec['kind'], Palette>> = {
  'braid-board': { fill: CL_BRAID, edge: CL_RED, accent: SILVER, text: RED },
  'plaited-board': { fill: CL_RED, edge: CL_RED, accent: SILVER, text: GOLD },
  'scalloped-board': { fill: CL_CRIMSON, edge: CL_CRIMSON, accent: SILVER, text: GOLD },
}

function palette(service: Service, spec: InsigniaSpec): Palette {
  if (spec.kind === 'navy-board') return BOARD.navyBoard
  const own = CL_BOARDS[spec.kind]
  if (own) return own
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
  if (spec.kind === 'braid-board') return braidOutline()
  if (spec.kind === 'plaited-board') return plaitedOutline()
  if (spec.kind === 'scalloped-board') return scallopedOutline()
  if (styleOf(service) === 'army' && suitConfig(service).nation === 'cl') {
    // Chile's NCO badges are cloth sleeve patches: the board without its button.
    return <path d="M5,248 V50 A45,45 0 0 1 95,50 V248 Z" fill={p.fill} stroke={p.edge} strokeWidth={3} />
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

/**
 * The board name's font size: 15 for a short name (AUSTRALIA fits), smaller
 * for a longer one so it fits across the board. A capital in this face and
 * spacing runs up to about 0.71 em, measured in Chromium: NEW ZEALAND at 15
 * was 116 units wide and ROYAL MARINES at 12 was 106, both cut off.
 */
const nameSize = (text: string): number => (text.length <= 9 ? 15 : Math.floor((92 / (text.length * 0.72)) * 10) / 10)

function NationName({ p, text }: { p: Palette; text: string }): ReactElement {
  // In the strip variant the whole board is rotated, so the word reads along it.
  return (
    <text
      x={50}
      y={236}
      textAnchor="middle"
      fontFamily="'Arial Narrow', Arial, sans-serif"
      fontWeight={700}
      fontSize={nameSize(text)}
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
    // The executive curl sits on the top stripe, in the same lace: thin when the top stripe is (New Zealand's Ensign).
    const topY = bottom + gap
    const thin = stripes[stripes.length - 1] === 't'
    out.push(<circle key="curl" cx={50} cy={topY - (thin ? 7 : 8)} r={thin ? 8 : 9} fill="none" stroke={BOARD.navy.accent} strokeWidth={thin ? 2.5 : 4.5} />)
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
  if (spec.starPoints === 5) {
    // New Zealand's five-pointed silver stars; the Rear Admiral's two sit side by side (S1).
    const five: Record<number, [number, number][]> = { ...layouts, 2: [[31, 196], [69, 196]] }
    five[spec.stars].forEach(([x, y], i) => out.push(<Star5 key={`s${i}`} cx={x} cy={y} r={spec.stars >= 2 ? 16 : 18} fill={SILVER} stroke={SILVER_DARK} facets={SILVER_DARK} />))
    return out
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

// ── Chile (modules/cl/research.md, "Insignia drawn") ────────────────────

/** Silver stars up the middle of an Ejército board, the lowest at `base`. */
function starColumn(count: number, base: number, step: number, r: number): ReactElement[] {
  return Array.from({ length: count }, (_, i) => <Star5 key={`s${i}`} cx={50} cy={base - i * step} r={r} fill={SILVER} stroke={SILVER_DARK} facets={SILVER_DARK} />)
}

/** Zigzag rows of flag-coloured chevrons, blue over red (white between on the plait), from y0 to y1. */
function tricolourRows(y0: number, y1: number, step: number, x0: number, x1: number, white: boolean): ReactElement[] {
  const out: ReactElement[] = []
  const peaks = 6
  const w = (x1 - x0) / peaks
  for (let y = y0; y <= y1; y += step) {
    const zig = (dy: number) => Array.from({ length: peaks + 1 }, (_, k) => `${(x0 + k * w).toFixed(2)},${(y + dy + (k % 2 === 0 ? 0 : -6)).toFixed(2)}`).join(' ')
    out.push(<polyline key={`b${y}`} points={zig(0)} fill="none" stroke={CL_FLAG_BLUE} strokeWidth={3} strokeLinejoin="miter" />)
    if (white) out.push(<polyline key={`w${y}`} points={zig(3)} fill="none" stroke="#ffffff" strokeWidth={3} strokeLinejoin="miter" />)
    out.push(<polyline key={`r${y}`} points={zig(white ? 6 : 3.4)} fill="none" stroke={CL_FLAG_RED} strokeWidth={3} strokeLinejoin="miter" />)
  }
  return out
}

/** Braid board (Alférez to Capitán): gold braid edged red, tricolour chevrons, two orange cords looped over the top and one up the centre. */
function braidOutline(): ReactElement {
  return (
    <g>
      <path d="M4,248 V48 A46,46 0 0 1 96,48 V248 Z" fill={CL_RED} />
      <path d="M11,244 V50 A39,39 0 0 1 89,50 V244 Z" fill={CL_BRAID} />
      {tricolourRows(66, 214, 20, 12, 88, false)}
      <path d="M31,222 V76 A19,19 0 0 1 69,76 V222 M50,92 V222" fill="none" stroke={CL_CORD} strokeWidth={2.8} />
    </g>
  )
}

/** Plaited board (Mayor to Brigadier): red cloth, a gold-and-white cord plaited in loops, tricolour chevrons between them, a plain gilt button. */
function plaitedOutline(): ReactElement {
  const loop = (key: string, cx: number, cy: number, rx: number, ry: number) => (
    <g key={key}>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#ffffff" stroke={CL_CORD} strokeWidth={6.6} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={CL_BRAID} strokeWidth={4.4} />
      <ellipse cx={cx} cy={cy} rx={rx - 7} ry={ry - 6} fill="none" stroke={CL_CORD} strokeWidth={0.7} />
    </g>
  )
  // Two cords, one looping down each side, each loop overlapping the other cord's: the plait.
  const loops: ReactElement[] = [loop('top', 50, 46, 34, 32)]
  for (let i = 0; i < 8; i++) loops.push(loop(`l${i}`, i % 2 === 0 ? 38 : 62, 82 + i * 18, 25, 17))
  return (
    <g>
      <rect x={4} y={22} width={92} height={226} rx={10} fill={CL_RED} />
      {tricolourRows(82, 212, 30, 12, 88, true)}
      {loops}
      <circle cx={50} cy={42} r={15} fill={GOLD} stroke={GOLD_DARK} strokeWidth={2} />
      <circle cx={50} cy={42} r={10} fill="none" stroke={GOLD_DARK} strokeWidth={1.2} />
    </g>
  )
}

/** General's board: crimson inside a double gold line, gold scallops round the inside. */
function scallopedOutline(): ReactElement {
  // The border stops above the foot, where the full board prints the service's name.
  const r = 8
  const scallops: string[] = []
  for (let y = 24; y <= 208; y += 2 * r) scallops.push(`M12,${y - r} A${r},${r} 0 0 1 12,${y + r} Z M88,${y - r} A${r},${r} 0 0 0 88,${y + r} Z`)
  for (let x = 28; x <= 72; x += 2 * r) scallops.push(`M${x - r},12 A${r},${r} 0 0 0 ${x + r},12 Z M${x - r},220 A${r},${r} 0 0 1 ${x + r},220 Z`)
  return (
    <g>
      <rect x={3} y={3} width={94} height={245} rx={3} fill={CL_CRIMSON} />
      <rect x={6} y={6} width={88} height={220} fill="none" stroke={GOLD} strokeWidth={2.2} />
      <rect x={10.5} y={10.5} width={79} height={211} fill="none" stroke={GOLD} strokeWidth={1.4} />
      <path d={scallops.join(' ')} fill={GOLD} />
    </g>
  )
}

/** Star over lace (Armada gold on black; FACh silver edged black on blue), the star alone when there is no lace. */
function starLace(stripes: Lace[], service: Service): ReactElement[] {
  const out: ReactElement[] = []
  const navy = styleOf(service) === 'navy'
  const heights = navy ? { t: 9, n: 15, b: 30 } : { t: 5, n: 9, b: 20 }
  const gap = navy ? 6 : 3.5
  const edge = navy ? 0 : 1.6
  let bottom = 214
  stripes.forEach((kind, i) => {
    const h = heights[kind]
    const top = bottom - h
    if (navy) {
      out.push(<rect key={i} x={3} y={top} width={94} height={h} fill={BOARD.navy.accent} />)
      out.push(<rect key={`d${i}`} x={3} y={top + h * 0.6} width={94} height={h * 0.4} fill={GOLD_DARK} opacity={0.35} />)
    } else {
      out.push(<rect key={`e${i}`} x={3} y={top - edge} width={94} height={h + edge * 2} fill="#0b0c12" />)
      out.push(<rect key={i} x={3} y={top} width={94} height={h} fill={FACH_SILVER} />)
    }
    bottom = top - gap - edge * 2
  })
  const stackTop = bottom + gap + edge * 2
  if (navy) out.push(<Star5 key="star" cx={50} cy={Math.min(96, stackTop - 28)} r={15} fill={BOARD.navy.accent} />)
  else out.push(<Star5 key="star" cx={50} cy={stripes.length ? stackTop - 20 : 190} r={14} fill={FACH_SILVER} stroke="#0b0c12" facets="#3a4058" />)
  return out
}

const CHEVRON_FILLS: Record<Exclude<ChevronFill, 'gold'>, string> = { silver: FACH_SILVER, red: CL_FLAG_RED, blue: CL_FLAG_BLUE }
const CHEVRON_EDGES = { red: CL_FLAG_RED, blue: CL_FLAG_BLUE, black: '#0b0c12' }

/** A chevron's outline: point down or up, or a flat bar when depth is 0. */
function chevronPath(top: number, t: number, depth: number, point: 'down' | 'up' | 'flat'): string {
  const [x0, x1, cx] = [12, 88, 50]
  if (point === 'up') return `M${x0},${top + depth} L${cx},${top} L${x1},${top + depth} L${x1},${top + depth + t} L${cx},${top + t} L${x0},${top + depth + t} Z`
  return `M${x0},${top} L${cx},${top + depth} L${x1},${top} L${x1},${top + t} L${cx},${top + depth + t} L${x0},${top + t} Z`
}

/** Chilean NCO badges: a stack of chevrons (or bars), each edged if the badge is, with an anchor or a star above. */
function chevronStack(spec: Extract<InsigniaSpec, { kind: 'chevron-stack' }>, service: Service, p: Palette): ReactElement[] {
  const out: ReactElement[] = []
  const navy = styleOf(service) === 'navy'
  const fill = spec.fill === 'gold' ? (navy ? BOARD.navy.accent : GOLD) : CHEVRON_FILLS[spec.fill]
  const edge = spec.edge ? CHEVRON_EDGES[spec.edge] : undefined
  const thick: Record<ChevronWidth, number> = { n: 10, b: 15 }
  const depth = spec.point === 'flat' ? 0 : 26
  const gap = edge ? 10 : 6
  const total = spec.chevrons.reduce((sum, c) => sum + thick[c], 0) + gap * (spec.chevrons.length - 1) + depth
  let top = 210 - total
  const stackTop = top
  spec.chevrons.forEach((c, i) => {
    const d = chevronPath(top, thick[c], depth, spec.point)
    if (edge) out.push(<path key={`e${i}`} d={d} fill={edge} stroke={edge} strokeWidth={7} strokeLinejoin="miter" />)
    out.push(<path key={i} d={d} fill={fill} />)
    top += thick[c] + gap
  })
  // Room above the stack, down to the card window's top edge (y 70).
  const room = stackTop - (edge ? 10 : 8) - 72
  if (spec.above === 'anchor') {
    const h = Math.min(74, room)
    out.push(<Anchor key="anchor" cx={50} cy={stackTop - (edge ? 10 : 8) - h / 2} h={h} colour={p.accent} />)
  } else if (spec.above === 'star') {
    const r = Math.min(15, room / 2)
    const silver = spec.fill === 'silver'
    out.push(<Star5 key="star" cx={50} cy={stackTop - 10 - r} r={r} fill={fill} stroke={silver ? '#0b0c12' : undefined} facets={silver ? '#3a4058' : undefined} />)
  }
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
    case 'star-lace':
      return starLace(spec.stripes, service)
    case 'star-buttons':
      return [
        <Star5 key="star" cx={50} cy={96} r={15} fill={p.accent} />,
        ...Array.from({ length: spec.buttons }, (_, i) => {
          const cx = 50 + (i - (spec.buttons - 1) / 2) * 24
          return (
            <g key={`b${i}`}>
              <circle cx={cx} cy={200} r={9} fill={GOLD} stroke={GOLD_DARK} strokeWidth={1.6} />
              <circle cx={cx} cy={200} r={4.5} fill="none" stroke={GOLD_DARK} strokeWidth={1.2} />
            </g>
          )
        }),
      ]
    case 'chevron-stack':
      return chevronStack(spec, service, p)
    case 'braid-board':
      return starColumn(spec.stars, 196, 38, 13)
    case 'plaited-board':
      return starColumn(spec.stars, 200, 36, 14)
    case 'scalloped-board':
      return starColumn(spec.stars, 142 + ((spec.stars - 1) * 36) / 2, 36, 16)
    case 'star-bars': {
      const rows = Array.from({ length: spec.bars }, (_, i) => 146 + (i - (spec.bars - 1) / 2) * 11)
      return [
        <rect key="tab" x={8} y={146 - 8 - spec.bars * 6} width={84} height={16 + spec.bars * 12} rx={2} fill={p.fill} stroke="#0b0c12" strokeWidth={2.4} />,
        ...rows.flatMap((y, i) => [
          <rect key={`l${i}`} x={15} y={y - 3.5} width={21} height={7} fill={FACH_SILVER} stroke="#0b0c12" strokeWidth={1} />,
          <rect key={`r${i}`} x={64} y={y - 3.5} width={21} height={7} fill={FACH_SILVER} stroke="#0b0c12" strokeWidth={1} />,
        ]),
        <Star5 key="star" cx={50} cy={146} r={13} fill={FACH_SILVER} stroke="#0b0c12" facets="#3a4058" />,
      ]
    }
    case 'nz-arms':
      return [<NzArms key="a" cx={50} cy={150} w={88} colour={p.accent} mono={styleOf(service) !== 'army'} />]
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
  // Every crown on the board is the nation's (New Zealand's are St Edward's).
  const body = (
    <CrownStyleContext.Provider value={crownOf(suitConfig(service).nation)}>
      <Outline service={service} spec={spec} p={p} />
      {insignia(service, spec, p)}
      {variant === 'full' && <NationName p={p} text={boardText(service)} />}
    </CrownStyleContext.Provider>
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
