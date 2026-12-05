// Where the table's piles go, as plain numbers so it can be tested without a
// browser. The top row holds the stock, the waste and one pile per suit; the
// columns sit below. With three suits the top row is never wider than the
// columns (5 to 7 of them). A four-suit deck (the UK's Royal Marines) needs six
// top slots, more than a five-column deal has, so the card width then comes
// from the top row and the columns are centred beneath it.

export interface TableLayout {
  cardW: number
  cardH: number
  gap: number
  /** Slots across the widest row: max(columns, 2 + suits). */
  slots: number
  /** Top edge of the stock, waste and suit piles. */
  rowY: number
  /** Top edge of the columns. */
  tabY: number
  stockX: number
  wasteX: number
  /** Left edge of suit pile i (deck order), right-aligned on the top row. */
  pileX: (i: number) => number
  /** Left edge of column i. */
  colX: (i: number) => number
  /** Small cards: the faces drop to their compact form. */
  compact: boolean
  /** How far each of draw three's fanned waste cards sits right of the one under it (0 without a fan). */
  fanStep: number
}

/**
 * @param fan draw three: the waste shows its top three cards fanned to the
 *   right, which takes one more slot on the top row.
 */
export function layoutTable(W: number, H: number, cols: number, suits: number, fan = false): TableLayout {
  const slots = Math.max(cols, 2 + suits + (fan ? 1 : 0))
  const gap = Math.max(4, Math.min(12, W * 0.012))
  // Width decides card size, except on short screens (a phone on its side),
  // where the top row plus a dealt column must still fit the height.
  const byWidth = (W - gap * (slots + 1)) / slots
  const byHeight = (H - gap * 4) / (1.4 * 2.4)
  // 40 px is the smallest readable card, but a card off the edge is worse than
  // a small one: on the narrowest phones (320 px, eight slots) width wins.
  const cardW = Math.floor(Math.min(byWidth, Math.max(40, Math.min(byHeight, 140))))
  const cardH = Math.round(cardW * 1.4)
  const ox = Math.max(0, (W - (slots * cardW + (slots + 1) * gap)) / 2)
  const x = (slot: number) => ox + gap + slot * (cardW + gap)
  // Columns centre under a wider top row; with as many columns as slots this is 0.
  const shift = ((slots - cols) * (cardW + gap)) / 2
  return {
    cardW,
    cardH,
    gap,
    slots,
    rowY: gap,
    tabY: gap * 2 + cardH + Math.max(4, gap),
    stockX: x(0),
    wasteX: x(1),
    pileX: (i) => x(slots - suits + i),
    colX: (i) => x(i) + shift,
    compact: cardW < 76,
    // Two steps cover most of the spare slot, leaving a gap before the first pile.
    fanStep: fan ? Math.floor((cardW + gap) * 0.42) : 0,
  }
}
