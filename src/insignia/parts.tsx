// Vector parts for drawing rank insignia. Our own simplified drawings: every
// part uses plain fill/stroke attributes, no <style>, no ids, so many boards can
// share one page without clashing.

import type { ReactElement } from 'react'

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

/** Tudor Crown (the King's Crown, in use across Defence from 2025). Drawn in a 100 × 96 box. */
export function Crown({ cx, cy, w, mono }: { cx: number; cy: number; w: number; mono?: string }): ReactElement {
  const s = w / 100
  const metal = mono ?? GOLD
  const dark = mono ? 'none' : GOLD_DARK
  const cap = mono ? 'none' : RED
  const pearl = mono ?? '#ffffff'
  const pearls: ReactElement[] = []
  for (let i = 0; i <= 8; i++) {
    const t = (Math.PI * i) / 8
    pearls.push(<circle key={i} cx={50 - 38 * Math.cos(t)} cy={66 - 42 * Math.sin(t)} r={3.2} fill={pearl} />)
  }
  return (
    <g transform={`translate(${cx - 50 * s} ${cy - 48 * s}) scale(${s})`}>
      <path d="M14,68 Q14,28 50,26 Q86,28 86,68 Z" fill={cap} />
      <path d="M12,68 Q12,24 50,24 Q88,24 88,68" fill="none" stroke={metal} strokeWidth={7} />
      <path d="M50,24 V68" stroke={metal} strokeWidth={6} />
      {pearls}
      <circle cx={50} cy={15} r={7} fill={metal} stroke={dark} strokeWidth={1.5} />
      <rect x={48} y={0} width={4} height={10} fill={metal} />
      <rect x={44.5} y={3} width={11} height={4} fill={metal} />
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
 * The Commonwealth Coat of Arms, much simplified: Commonwealth Star, shield,
 * kangaroo and emu, ribbon. Drawn in a 100 × 92 box.
 */
export function CoatOfArms({ cx, cy, w, colour, mono }: { cx: number; cy: number; w: number; colour: string; mono: boolean }): ReactElement {
  const s = w / 100
  const star: string[] = []
  for (let i = 0; i < 14; i++) {
    const a = (Math.PI / 7) * i - Math.PI / 2
    const rad = i % 2 === 0 ? 8 : 3.4
    star.push(`${(50 + rad * Math.cos(a)).toFixed(2)},${(10 + rad * Math.sin(a)).toFixed(2)}`)
  }
  const roo = mono ? colour : '#c27a2e'
  const emu = mono ? colour : '#cfd2d4'
  const shieldFill = mono ? 'none' : '#ffffff'
  const quarter = mono ? colour : RED
  return (
    <g transform={`translate(${cx - 50 * s} ${cy - 46 * s}) scale(${s})`}>
      <polygon points={star.join(' ')} fill={mono ? colour : GOLD} />
      {/* kangaroo, facing the shield */}
      <path d="M27,22 L29,15 L31,22 Q35,25 34,29 Q30,30 28,33 Q32,36 33,41 L30,42 Q27,41 26,45 Q31,53 29,61 L35,72 L24,72 Q20,63 18,57 Q11,66 3,77 Q11,61 15,49 Q17,35 23,28 Z" fill={roo} />
      {/* emu, facing the shield */}
      <path d="M70,23 Q74,18 78,20 Q81,26 79,35 Q90,38 95,50 Q93,59 85,61 L83,72 L87,74 L79,74 L79,61 L75,61 L73,74 L68,74 L71,60 Q66,52 70,44 Q75,38 75,31 Q74,26 70,23 Z" fill={emu} />
      {/* shield in six parts */}
      <path d="M35,20 H65 V50 Q65,65 50,71 Q35,65 35,50 Z" fill={shieldFill} stroke={colour} strokeWidth={2.4} />
      <path d="M45,20 V68 M55,20 V68 M35,35 H65 M35,50 H65" stroke={colour} strokeWidth={1.4} />
      <rect x={38} y={24} width={4} height={8} fill={quarter} />
      <rect x={58} y={39} width={4} height={8} fill={quarter} />
      <rect x={48} y={53} width={4} height={8} fill={mono ? colour : '#2e5fb0'} />
      {/* ribbon */}
      <path d="M16,78 H84 L80,84 L84,90 H16 L20,84 Z" fill={mono ? colour : '#ffffff'} stroke={mono ? 'none' : colour} strokeWidth={1.2} />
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
