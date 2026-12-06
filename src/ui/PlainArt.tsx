// The body of an ordinary playing card (the menu's Playing cards): the
// traditional pip layout for Ace to 10, and a double-ended court figure for
// Jack, Queen and King. Our own simple drawings in plain shapes, with plain
// fill attributes, no <style> and no ids, so a table of them shares a page.

import type { ReactElement } from 'react'
import type { Pip } from '../data/deck'

/** The drawing area, in SVG units: the part of the card below the index band. */
const W = 100
const H = 110
const MID = H / 2

const GOLD = '#e0a923'
const BLUE = '#2d5b9c'
const SKIN = '#f3d4b4'
const LINE = '#1d1d1f'

/** Each suit's symbol, drawn in a 100 by 100 box. */
function SuitShape({ pip, fill }: { pip: Pip; fill: string }): ReactElement {
  switch (pip) {
    case 'hearts':
      return <path fill={fill} d="M50 90C20 66 5 47 5 31 5 16 17 6 29 6c10 0 17 6 21 14 4-8 11-14 21-14 12 0 24 10 24 25 0 16-15 35-45 59Z" />
    case 'diamonds':
      return <path fill={fill} d="M50 3 85 50 50 97 15 50Z" />
    case 'spades':
      return (
        <path
          fill={fill}
          d="M50 4C36 24 6 40 6 61c0 13 10 21 22 21 8 0 14-4 17-9-1 9-5 17-12 23h34c-7-6-11-14-12-23 3 5 9 9 17 9 12 0 22-8 22-21C94 40 64 24 50 4Z"
        />
      )
    case 'clubs':
      return (
        <g fill={fill}>
          <circle cx="50" cy="27" r="19" />
          <circle cx="27" cy="57" r="19" />
          <circle cx="73" cy="57" r="19" />
          <circle cx="50" cy="52" r="11" />
          <path d="M46 58c-1 17-5 29-12 38h32c-7-9-11-21-12-38Z" />
        </g>
      )
  }
}

/** One suit symbol of width `size`, centred on (x, y); turned upside down below the middle, as on a real card. */
function PipAt({ pip, fill, x, y, size, flip }: { pip: Pip; fill: string; x: number; y: number; size: number; flip: boolean }): ReactElement {
  const s = size / 100
  return (
    <g transform={`translate(${x} ${y})${flip ? ' rotate(180)' : ''} scale(${s}) translate(-50 -50)`}>
      <SuitShape pip={pip} fill={fill} />
    </g>
  )
}

const L = 29
const C = 50
const R = 71
const TOP = 15
const BOT = H - 15
/** Four evenly spaced rows, for the 9 and 10. */
const Q1 = TOP + (BOT - TOP) / 3
const Q3 = TOP + (2 * (BOT - TOP)) / 3

/** Where each value's pips go: the traditional layouts. */
export const PIP_LAYOUTS: Record<number, [number, number][]> = {
  2: [[C, TOP], [C, BOT]],
  3: [[C, TOP], [C, MID], [C, BOT]],
  4: [[L, TOP], [R, TOP], [L, BOT], [R, BOT]],
  5: [[L, TOP], [R, TOP], [C, MID], [L, BOT], [R, BOT]],
  6: [[L, TOP], [R, TOP], [L, MID], [R, MID], [L, BOT], [R, BOT]],
  7: [[L, TOP], [R, TOP], [C, (TOP + MID) / 2], [L, MID], [R, MID], [L, BOT], [R, BOT]],
  8: [[L, TOP], [R, TOP], [C, (TOP + MID) / 2], [L, MID], [R, MID], [C, (MID + BOT) / 2], [L, BOT], [R, BOT]],
  9: [[L, TOP], [R, TOP], [L, Q1], [R, Q1], [C, MID], [L, Q3], [R, Q3], [L, BOT], [R, BOT]],
  10: [[L, TOP], [R, TOP], [C, (TOP + Q1) / 2], [L, Q1], [R, Q1], [L, Q3], [R, Q3], [C, (Q3 + BOT) / 2], [L, BOT], [R, BOT]],
}

/** The top half of a court figure, drawn in the half above MID; the card shows it twice, the second turned round. */
function CourtHalf({ value, colour }: { value: 11 | 12 | 13; colour: string }): ReactElement {
  const robe = (
    <>
      {/* A tunic in the suit's colour with gold sleeves, a blue front and a gold collar and sash. */}
      <path fill={GOLD} stroke={LINE} strokeWidth="0.7" d={`M21 ${MID}V43c0-5 3-8 8-9l5-1v${MID - 33}Z`} />
      <path fill={GOLD} stroke={LINE} strokeWidth="0.7" d={`M79 ${MID}V43c0-5-3-8-8-9l-5-1v${MID - 33}Z`} />
      <path fill={colour} stroke={LINE} strokeWidth="0.8" d={`M30 ${MID}V33l8-2h24l8 2v${MID - 33}Z`} />
      <path fill={BLUE} stroke={LINE} strokeWidth="0.6" d={`M44 33h12l2 ${MID - 33}H42Z`} />
      <path fill={GOLD} stroke={LINE} strokeWidth="0.6" d={`M30 44l40 9v-4l-40-9Z`} />
      <path fill={GOLD} stroke={LINE} strokeWidth="0.7" d="M37 33c5 4 21 4 26 0l-2-3c-5 2-17 2-22 0Z" />
    </>
  )
  const head = <circle cx="50" cy="22" r="8.5" fill={SKIN} stroke={LINE} strokeWidth="0.8" />
  const eyes = (
    <g fill={LINE}>
      <circle cx="47" cy="21" r="0.9" />
      <circle cx="53" cy="21" r="0.9" />
    </g>
  )
  if (value === 13) {
    // The King: a crown, a beard, and a sword held upright.
    return (
      <g>
        <path stroke={LINE} strokeWidth="2.2" d="M76 52V18" />
        <path stroke={GOLD} strokeWidth="1.2" d="M71 26h10" />
        {robe}
        {head}
        <path fill="#8a5a2b" stroke={LINE} strokeWidth="0.6" d="M42 23c1 9 4 12 8 12s7-3 8-12c-2 3-5 4-8 4s-6-1-8-4Z" />
        {eyes}
        <path fill={GOLD} stroke={LINE} strokeWidth="0.7" d="M40 15l2-9 4 5 4-7 4 7 4-5 2 9Z" />
        <path fill={colour} d="M41 14h18v2H41Z" />
      </g>
    )
  }
  if (value === 12) {
    // The Queen: long hair, a small crown, and a flower.
    return (
      <g>
        <path fill="#6b3d1e" stroke={LINE} strokeWidth="0.6" d="M40 23c-2 8-1 12 2 14h16c3-2 4-6 2-14-1-7-5-10-10-10s-9 3-10 10Z" />
        {robe}
        {head}
        {eyes}
        <path fill={colour} d="M48 26.5h4l-2 1.2Z" />
        <path fill={GOLD} stroke={LINE} strokeWidth="0.7" d="M42 15l2-6 3 3 3-5 3 5 3-3 2 6Z" />
        <circle cx="50" cy="6" r="1.6" fill={GOLD} stroke={LINE} strokeWidth="0.5" />
        <path stroke="#3d7a3a" strokeWidth="1.2" fill="none" d="M75 52c-1-8-1-14 1-20" />
        <circle cx="76" cy="29" r="4" fill={colour} stroke={LINE} strokeWidth="0.6" />
        <circle cx="76" cy="29" r="1.5" fill={GOLD} />
      </g>
    )
  }
  // The Jack: a feathered cap and a staff.
  return (
    <g>
      <path stroke={LINE} strokeWidth="1.6" d="M76 54V12" />
      <path fill={GOLD} stroke={LINE} strokeWidth="0.6" d="M76 7l-4 6h8Z" />
      {robe}
      {head}
      {eyes}
      <path fill="#a8692f" d="M41.5 19c1-5 4-7 8.5-7s7.5 2 8.5 7c-2-2-5-3-8.5-3s-6.5 1-8.5 3Z" />
      <path fill={colour} stroke={LINE} strokeWidth="0.7" d="M39 15c2-6 7-8 12-8s9 2 11 8Z" />
      <path fill={GOLD} stroke={LINE} strokeWidth="0.5" d="M58 12c4-4 8-5 11-4-3 1-6 3-9 6Z" />
    </g>
  )
}

/** A court card's body: a framed double-ended figure, with the suit at its shoulder. */
function Court({ value, pip, colour }: { value: 11 | 12 | 13; pip: Pip; colour: string }): ReactElement {
  const half = (
    <g>
      <CourtHalf value={value} colour={colour} />
      <PipAt pip={pip} fill={colour} x={22} y={12} size={11} flip={false} />
    </g>
  )
  return (
    <g>
      <rect x="12" y="3" width="76" height={H - 6} rx="3" fill="#fbf7ec" stroke={colour} strokeWidth="1.2" />
      <svg x="12" y="3" width="76" height={MID - 3} viewBox={`12 3 76 ${MID - 3}`} overflow="hidden">
        {half}
      </svg>
      <g transform={`rotate(180 ${W / 2} ${MID})`}>
        <svg x="12" y="3" width="76" height={MID - 3} viewBox={`12 3 76 ${MID - 3}`} overflow="hidden">
          {half}
        </svg>
      </g>
      <path stroke={colour} strokeWidth="0.8" d={`M12 ${MID}h76`} />
    </g>
  )
}

/** The body of a plain card: pips for Ace to 10, a court figure for Jack, Queen and King. */
export function PlainArt({ value, pip, colour }: { value: number; pip: Pip; colour: string }): ReactElement {
  return (
    <svg className="plain-art" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" aria-hidden focusable="false">
      {value >= 11 ? (
        <Court value={value as 11 | 12 | 13} pip={pip} colour={colour} />
      ) : value === 1 ? (
        <PipAt pip={pip} fill={colour} x={C} y={MID} size={pip === 'spades' ? 56 : 44} flip={false} />
      ) : (
        PIP_LAYOUTS[value].map(([x, y], i) => <PipAt key={i} pip={pip} fill={colour} x={x} y={y} size={value >= 9 ? 19 : 22} flip={y > MID + 1} />)
      )}
    </svg>
  )
}
