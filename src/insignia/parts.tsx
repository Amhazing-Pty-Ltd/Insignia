// Vector parts for drawing rank insignia. Our own simplified drawings: every
// part uses plain fill/stroke attributes, no <style>, no ids, so many boards can
// share one page without clashing.

import { createContext, useContext, type ReactElement } from 'react'
import type { CrownStyle } from '../../shared/nations'

export const GOLD = '#e6bd3a'
export const GOLD_DARK = '#9a7414'
export const SILVER = '#eef1f4'
export const SILVER_DARK = '#8b939b'
export const RED = '#c0282d'

/** Eight-pointed star of the Order of the Bath: the Army "pip". */
export function Pip({ cx, cy, r }: { cx: number; cy: number; r: number }): ReactElement {
  const pts: string[] = []
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI / 8) * i - Math.PI / 2
    const rad = i % 2 === 0 ? r : r * 0.55
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`)
  }
  return (
    <g>
      <polygon points={pts.join(' ')} fill={GOLD} stroke={GOLD_DARK} strokeWidth={r * 0.08} strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={r * 0.36} fill={RED} stroke="#2f7d3a" strokeWidth={r * 0.1} />
    </g>
  )
}

/** Naval star: eight points, silver, for flag officers' boards. */
export function NavalStar({ cx, cy, r }: { cx: number; cy: number; r: number }): ReactElement {
  const pts: string[] = []
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI / 8) * i - Math.PI / 2
    const rad = i % 2 === 0 ? r : r * 0.42
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`)
  }
  return <polygon points={pts.join(' ')} fill={SILVER} stroke={SILVER_DARK} strokeWidth={r * 0.08} strokeLinejoin="round" />
}

/**
 * Which crown a board's crowns are drawn as. Board (Insignia.tsx) provides the
 * nation's (module.json `crown`), so every crown on a New Zealand board, the
 * Royal Arms' included, switches together.
 */
export const CrownStyleContext = createContext<CrownStyle>('tudor')

/** A point on a quadratic Bézier curve. */
function quad(p0: [number, number], c: [number, number], p1: [number, number], t: number): [number, number] {
  const u = 1 - t
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]
}

/** The St Edward's Crown's arches, left to right: they dip in the middle, where the orb sits. */
const ST_EDWARD_ARCHES: [[number, number], [number, number], [number, number]][] = [
  [[12, 68], [12, 28], [31, 27]],
  [[31, 27], [46, 27], [50, 44]],
  [[50, 44], [54, 27], [69, 27]],
  [[69, 27], [88, 28], [88, 68]],
]

/**
 * A crown, drawn in a 100 × 96 box: the Tudor Crown (the King's Crown, in use
 * across Australia's and the UK's services from 2025), or the St Edward's
 * Crown New Zealand's insignia keep (modules/nz/research.md, "Crown"). Both
 * share the band, jewels and cap; the St Edward's arches dip in the middle to
 * the orb, where the Tudor's rise to a point. `style` overrides the board's.
 */
export function Crown({ cx, cy, w, mono, style }: { cx: number; cy: number; w: number; mono?: string; style?: CrownStyle }): ReactElement {
  const fromBoard = useContext(CrownStyleContext)
  const edward = (style ?? fromBoard) === 'st-edward'
  const s = w / 100
  const metal = mono ?? GOLD
  const dark = mono ? 'none' : GOLD_DARK
  const cap = mono ? 'none' : RED
  const pearl = mono ?? '#ffffff'
  const pearls: ReactElement[] = []
  if (edward) {
    ST_EDWARD_ARCHES.forEach(([p0, c, p1], k) => {
      for (const t of k % 2 === 0 ? [0.2, 0.55, 0.9] : [0.35, 0.75]) {
        const [x, y] = quad(p0, c, p1, t)
        pearls.push(<circle key={`${k}-${t}`} cx={x.toFixed(2)} cy={y.toFixed(2)} r={3.2} fill={pearl} />)
      }
    })
  } else {
    for (let i = 0; i <= 8; i++) {
      const t = (Math.PI * i) / 8
      pearls.push(<circle key={i} cx={50 - 38 * Math.cos(t)} cy={66 - 42 * Math.sin(t)} r={3.2} fill={pearl} />)
    }
  }
  return (
    <g transform={`translate(${cx - 50 * s} ${cy - 48 * s}) scale(${s})`}>
      {edward ? (
        <>
          <path d="M14,68 Q14,30 31,29 Q46,29 50,46 Q54,29 69,29 Q86,30 86,68 Z" fill={cap} />
          <path d="M12,68 Q12,28 31,27 Q46,27 50,44 Q54,27 69,27 Q88,28 88,68" fill="none" stroke={metal} strokeWidth={7} strokeLinejoin="round" />
          <path d="M50,44 V68" stroke={metal} strokeWidth={6} />
          {pearls}
          <circle cx={50} cy={36} r={7} fill={metal} stroke={dark} strokeWidth={1.5} />
          <rect x={48} y={18} width={4} height={12} fill={metal} />
          <rect x={44.5} y={20} width={11} height={4} fill={metal} />
        </>
      ) : (
        <>
          <path d="M14,68 Q14,28 50,26 Q86,28 86,68 Z" fill={cap} />
          <path d="M12,68 Q12,24 50,24 Q88,24 88,68" fill="none" stroke={metal} strokeWidth={7} />
          <path d="M50,24 V68" stroke={metal} strokeWidth={6} />
          {pearls}
          <circle cx={50} cy={15} r={7} fill={metal} stroke={dark} strokeWidth={1.5} />
          <rect x={48} y={0} width={4} height={10} fill={metal} />
          <rect x={44.5} y={3} width={11} height={4} fill={metal} />
        </>
      )}
      <rect x={8} y={66} width={84} height={16} rx={2} fill={metal} stroke={dark} strokeWidth={1.5} />
      {!mono && (
        <g>
          <rect x={46} y={69} width={8} height={10} rx={1.5} fill="#2e5fb0" />
          <ellipse cx={28} cy={74} rx={5} ry={4} fill={RED} />
          <ellipse cx={72} cy={74} rx={5} ry={4} fill={RED} />
          <ellipse cx={15} cy={74} rx={3} ry={3} fill="#2f7d3a" />
          <ellipse cx={85} cy={74} rx={3} ry={3} fill="#2f7d3a" />
        </g>
      )}
      <rect x={6} y={82} width={88} height={12} rx={6} fill={mono ?? '#f4f1ea'} stroke={mono ? 'none' : '#a9a294'} strokeWidth={1.2} />
    </g>
  )
}

/** Crossed sword and baton, drawn in a 100 × 60 box. */
export function SwordBaton({ cx, cy, w, colour = GOLD, dark = GOLD_DARK }: { cx: number; cy: number; w: number; colour?: string; dark?: string }): ReactElement {
  const s = w / 100
  return (
    <g transform={`translate(${cx - 50 * s} ${cy - 30 * s}) scale(${s})`} strokeLinecap="round">
      {/* baton: bottom-left to top-right */}
      <line x1={16} y1={54} x2={84} y2={8} stroke={dark} strokeWidth={11} />
      <line x1={16} y1={54} x2={84} y2={8} stroke={colour} strokeWidth={8} />
      {/* sabre: blade from the hilt at bottom right curving to the top left */}
      <path d="M78,46 Q50,30 12,8" fill="none" stroke={dark} strokeWidth={6} />
      <path d="M78,46 Q50,30 12,8" fill="none" stroke={colour} strokeWidth={3.5} />
      <line x1={72} y1={52} x2={84} y2={38} stroke={colour} strokeWidth={4} />
      <line x1={80} y1={47} x2={92} y2={55} stroke={colour} strokeWidth={5} />
      <circle cx={94} cy={56} r={3.5} fill={colour} />
    </g>
  )
}

/** One chevron, point down. */
export function Chevron({ cx, top, w, depth, t, fill, stroke }: { cx: number; top: number; w: number; depth: number; t: number; fill: string; stroke?: string }): ReactElement {
  const x0 = cx - w / 2
  const x1 = cx + w / 2
  const d = `M${x0},${top} L${cx},${top + depth} L${x1},${top} L${x1},${top + t} L${cx},${top + depth + t} L${x0},${top + t} Z`
  return <path d={d} fill={fill} stroke={stroke ?? 'none'} strokeWidth={1.2} strokeLinejoin="round" />
}

/** Fouled anchor in a 60 × 100 box. */
export function Anchor({ cx, cy, h, colour }: { cx: number; cy: number; h: number; colour: string }): ReactElement {
  const s = h / 100
  return (
    <g transform={`translate(${cx - 30 * s} ${cy - 50 * s}) scale(${s})`} fill="none" stroke={colour} strokeLinecap="round">
      <circle cx={30} cy={8} r={6} strokeWidth={4} />
      <line x1={30} y1={14} x2={30} y2={90} strokeWidth={7} />
      <line x1={10} y1={24} x2={50} y2={24} strokeWidth={6} />
      <circle cx={8} cy={24} r={3.5} fill={colour} strokeWidth={0} />
      <circle cx={52} cy={24} r={3.5} fill={colour} strokeWidth={0} />
      <path d="M6,64 Q8,92 30,93 Q52,92 54,64" strokeWidth={6} />
      <polygon points="1,72 6,56 14,68" fill={colour} strokeWidth={0} />
      <polygon points="59,72 54,56 46,68" fill={colour} strokeWidth={0} />
      <path d="M30,9 C58,18 2,40 30,50 C58,60 8,72 18,92" strokeWidth={2.6} />
    </g>
  )
}

/** Laurel wreath: two branches meeting at the bottom. */
export function Wreath({ cx, cy, r, colour }: { cx: number; cy: number; r: number; colour: string }): ReactElement {
  const leaves: ReactElement[] = []
  const steps = 9
  for (const side of [-1, 1]) {
    for (let i = 0; i < steps; i++) {
      const phi = ((18 + (i * 140) / (steps - 1)) * Math.PI) / 180
      const x = cx + side * r * Math.sin(phi)
      const y = cy + r * Math.cos(phi)
      const angle = (side * phi * 180) / Math.PI + (side > 0 ? -60 : 60)
      leaves.push(
        <ellipse key={`${side}-${i}`} cx={x} cy={y} rx={r * 0.16} ry={r * 0.065} fill={colour} transform={`rotate(${angle.toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})`} />,
      )
    }
  }
  return (
    <g>
      <path
        d={`M${cx - r * 0.3},${cy + r * 0.95} A${r},${r} 0 0 1 ${cx - r * 0.94},${cy - r * 0.35} M${cx + r * 0.3},${cy + r * 0.95} A${r},${r} 0 0 0 ${cx + r * 0.94},${cy - r * 0.35}`}
        fill="none"
        stroke={colour}
        strokeWidth={r * 0.04}
      />
      {leaves}
      <circle cx={cx} cy={cy + r * 0.98} r={r * 0.07} fill={colour} />
    </g>
  )
}

/**
 * The Commonwealth Coat of Arms, the warrant officers' badge, in low detail
 * (Harry, 20261205): the Commonwealth Star, the shield in six parts, and the
 * kangaroo and emu as plain silhouettes. No state badges and no ribbon, so it
 * still reads at card size. Use of the Arms needs PM&C's written permission;
 * see docs/licences.md. Drawn in a 100 × 92 box.
 */
export function CoatOfArms({ cx, cy, w, colour, mono }: { cx: number; cy: number; w: number; colour: string; mono: boolean }): ReactElement {
  const s = w / 100
  const star: string[] = []
  for (let i = 0; i < 14; i++) {
    const a = (Math.PI / 7) * i - Math.PI / 2
    const rad = i % 2 === 0 ? 10 : 4.2
    star.push(`${(50 + rad * Math.cos(a)).toFixed(2)},${(11 + rad * Math.sin(a)).toFixed(2)}`)
  }
  const roo = mono ? colour : '#c27a2e'
  const emu = mono ? colour : '#cfd2d4'
  const shieldFill = mono ? 'none' : '#ffffff'
  return (
    <g transform={`translate(${cx - 50 * s} ${cy - 46 * s}) scale(${s})`}>
      <polygon points={star.join(' ')} fill={mono ? colour : GOLD} />
      {/* kangaroo, facing the shield */}
      <path d="M27,26 L29,19 L31,26 Q35,29 34,33 Q30,34 28,37 Q32,40 33,45 L30,46 Q27,45 26,49 Q31,57 29,65 L35,76 L24,76 Q20,67 18,61 Q11,70 3,81 Q11,65 15,53 Q17,39 23,32 Z" fill={roo} />
      {/* emu, facing the shield */}
      <path d="M70,27 Q74,22 78,24 Q81,30 79,39 Q90,42 95,54 Q93,63 85,65 L83,76 L87,78 L79,78 L79,65 L75,65 L73,78 L68,78 L71,64 Q66,56 70,48 Q75,42 75,35 Q74,30 70,27 Z" fill={emu} />
      {/* shield in six parts */}
      <path d="M34,24 H66 V56 Q66,72 50,79 Q34,72 34,56 Z" fill={shieldFill} stroke={colour} strokeWidth={3} />
      <path d="M44.7,24 V75 M55.3,24 V75 M34,40 H66 M34,56 H66" stroke={colour} strokeWidth={1.8} />
    </g>
  )
}

/** Navy Able Seaman's figure-of-eight knot, drawn in a 40 × 120 box. */
export function Knot({ cx, cy, h, colour, bg }: { cx: number; cy: number; h: number; colour: string; bg: string }): ReactElement {
  const s = h / 120
  const d = 'M20,60 C42,48 42,16 20,16 C-2,16 -2,48 20,60 C42,72 42,104 20,104 C-2,104 -2,72 20,60 Z'
  return (
    <g transform={`translate(${cx - 20 * s} ${cy - 60 * s}) scale(${s})`} fill="none" strokeLinecap="round">
      <path d="M14,0 V18 M26,0 V18 M14,102 V120 M26,102 V120" stroke={colour} strokeWidth={4.5} />
      <path d={d} stroke={colour} strokeWidth={10} />
      <path d={d} stroke={bg} strokeWidth={2} />
    </g>
  )
}

/**
 * The Royal Arms, the UK warrant officers' badge, in low detail: the crown,
 * the shield in four quarters, and the lion and unicorn as plain silhouettes.
 * No motto, no garter and no charges in the quarters, so it reads at card
 * size; our own drawing, not the official artwork. Drawn in a 100 × 92 box.
 */
export function RoyalArms({ cx, cy, w, colour, mono }: { cx: number; cy: number; w: number; colour: string; mono: boolean }): ReactElement {
  const s = w / 100
  const lion = mono ? colour : GOLD
  const unicorn = mono ? colour : SILVER
  const quarter = (red: boolean) => (mono ? 'none' : red ? RED : '#1f3f8f')
  return (
    <g transform={`translate(${cx - 50 * s} ${cy - 46 * s}) scale(${s})`}>
      <Crown cx={50} cy={12} w={26} mono={mono ? colour : undefined} />
      {/* lion, rampant, facing the shield */}
      <path d="M31,30 Q27,24 22,26 Q17,27 18,33 Q14,36 17,40 Q20,41 21,46 Q14,52 15,62 L10,80 L18,80 L22,66 L26,80 L33,80 L30,62 Q34,56 34,48 Q35,40 31,30 Z" fill={lion} />
      {/* unicorn, rampant, facing the shield, with its horn */}
      <path d="M69,30 L76,16 L74,29 Q80,26 83,32 Q86,37 82,41 Q80,42 79,47 Q86,53 85,62 L90,80 L82,80 L78,66 L74,80 L67,80 L70,62 Q66,56 66,48 Q65,40 69,30 Z" fill={unicorn} />
      {/* shield in four quarters */}
      <path d="M34,26 H66 V56 Q66,72 50,79 Q34,72 34,56 Z" fill={mono ? 'none' : '#ffffff'} stroke={colour} strokeWidth={3} />
      <path d="M35.5,27.5 H50 V51 H35.5 Z" fill={quarter(true)} />
      <path d="M50,51 H64.5 V56 Q64.5,70 50,77 Z" fill={quarter(true)} />
      <path d="M50,27.5 H64.5 V51 H50 Z" fill={quarter(false)} opacity={mono ? 0 : 1} />
      <path d="M50,26 V78 M34,51 H66" stroke={colour} strokeWidth={1.8} />
    </g>
  )
}

/** An RAF aircraftman's propeller: two or three blades round a hub, ringed for the technician. Drawn round its centre. */
export function Propeller({ cx, cy, r, blades, ring, colour }: { cx: number; cy: number; r: number; blades: number; ring?: boolean; colour: string }): ReactElement {
  const blade = `M0,-${(r * 0.12).toFixed(2)} Q${(r * 0.55).toFixed(2)},-${(r * 0.22).toFixed(2)} ${r.toFixed(2)},0 Q${(r * 0.55).toFixed(2)},${(r * 0.22).toFixed(2)} 0,${(r * 0.12).toFixed(2)} Z`
  const start = blades === 2 ? 0 : -90
  return (
    <g transform={`translate(${cx} ${cy})`} fill={colour}>
      {Array.from({ length: blades }, (_, i) => (
        <path key={i} d={blade} transform={`rotate(${start + (360 / blades) * i})`} />
      ))}
      <circle r={r * 0.16} />
      {ring && <circle r={r * 1.12} fill="none" stroke={colour} strokeWidth={r * 0.1} />}
    </g>
  )
}

/** Chile's colours: the Ejército's red boards and generals' crimson, the braid's gold and cord, the flag's blue and red, the FACh's silver. */
export const CL_RED = '#d71f26'
export const CL_CRIMSON = '#b30f2a'
export const CL_BRAID = '#e9bd1d'
export const CL_CORD = '#d9782a'
export const CL_FLAG_BLUE = '#25286e'
export const CL_FLAG_RED = '#d7262b'
export const FACH_SILVER = '#c6cbdd'

/**
 * A five-pointed star, point up: Chile's stars. Faceted (a line from the
 * centre to each point and notch) for the silver stars of the Ejército and
 * the FACh; plain for the Armada's gold one.
 */
export function Star5({ cx, cy, r, fill, stroke, facets }: { cx: number; cy: number; r: number; fill: string; stroke?: string; facets?: string }): ReactElement {
  const pts: [number, number][] = []
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rad = i % 2 === 0 ? r : r * 0.4
    pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)])
  }
  const poly = pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')
  return (
    <g>
      <polygon points={poly} fill={fill} stroke={stroke ?? 'none'} strokeWidth={r * 0.09} strokeLinejoin="round" />
      {facets && (
        <path
          d={[0, 2, 4, 6, 8].map((i) => `M${cx.toFixed(2)},${cy.toFixed(2)} L${pts[i][0].toFixed(2)},${pts[i][1].toFixed(2)} L${pts[i + 1][0].toFixed(2)},${pts[i + 1][1].toFixed(2)} Z`).join(' ')}
          fill={facets}
          opacity={0.3}
        />
      )}
      {facets && (
        <path
          d={pts.map(([x, y]) => `M${cx.toFixed(2)},${cy.toFixed(2)} L${x.toFixed(2)},${y.toFixed(2)}`).join(' ')}
          stroke={facets}
          strokeWidth={r * 0.06}
          fill="none"
        />
      )}
    </g>
  )
}

/**
 * The New Zealand Coat of Arms, the Army Warrant Officer Class One's badge, in
 * low detail (modules/nz/research.md, "Insignia parts"): a small St Edward's
 * Crown, the shield quartered with a pale and no charges, Zealandia with her
 * flag and the Māori warrior with his taiaha as plain silhouettes, and a plain
 * scroll with no lettering and no fern. A national emblem: our own simplified
 * drawing, not the official artwork. Drawn in a 100 × 92 box.
 */
export function NzArms({ cx, cy, w, colour, mono }: { cx: number; cy: number; w: number; colour: string; mono: boolean }): ReactElement {
  const s = w / 100
  const zealandia = mono ? colour : '#f4f1ea'
  const warrior = mono ? colour : '#9a6a3a'
  const staff = mono ? colour : GOLD_DARK
  const scroll = mono ? colour : GOLD
  return (
    <g transform={`translate(${cx - 50 * s} ${cy - 46 * s}) scale(${s})`}>
      <Crown cx={50} cy={12} w={26} mono={mono ? colour : undefined} style="st-edward" />
      {/* Zealandia: a standing figure holding the flagstaff */}
      <line x1={14} y1={80} x2={14} y2={12} stroke={staff} strokeWidth={1.8} />
      <rect x={14} y={12} width={10} height={8} fill={mono ? colour : '#1f3f8f'} />
      <circle cx={25} cy={22} r={4} fill={zealandia} />
      <path d="M21,28 H29 L33,80 H15 Z" fill={zealandia} />
      {/* the Māori warrior, holding a taiaha */}
      <line x1={86} y1={80} x2={86} y2={12} stroke={staff} strokeWidth={1.8} />
      <circle cx={75} cy={22} r={4} fill={warrior} />
      <rect x={70} y={28} width={10} height={22} fill={warrior} />
      <path d="M70,46 H80 L82,66 H68 Z" fill={warrior} />
      <path d="M71,66 H74 V80 H71 Z M76,66 H79 V80 H76 Z" fill={warrior} />
      {/* shield: quarters with a pale, no charges */}
      <path d="M34,26 H66 V56 Q66,72 50,79 Q34,72 34,56 Z" fill={mono ? 'none' : '#ffffff'} stroke={colour} strokeWidth={3} />
      <path d="M46,26 V77 M54,26 V77 M34,50 H66" stroke={colour} strokeWidth={1.8} fill="none" />
      {/* the scroll, ends notched */}
      <path d="M22,82 H78 L75,85.5 L78,89 H22 L25,85.5 Z" fill={scroll} stroke={mono ? 'none' : GOLD_DARK} strokeWidth={1} />
    </g>
  )
}
