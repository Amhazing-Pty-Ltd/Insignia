// The board a ranked win goes on, in SQL: shared/schema.ts boardLevel, for a
// query over the run table aliased `r`. boards.test.ts runs both over every
// combination and holds them together.

import { NATIONS, servicesOf } from '../shared/nations'

/** Nations whose all-services deck has four suits: their tri deals add a column too (extraColumns). */
const FOUR_SUIT = NATIONS.filter((n) => servicesOf(n.value).length >= 4).map((n) => `'${n.value}'`)

/** The extra column a four-suit deal adds: any single service, or all of a four-service nation's. */
const EXTRA = FOUR_SUIT.length ? `(r.play <> 'tri' OR r.nation IN (${FOUR_SUIT.join(', ')}))` : `(r.play <> 'tri')`

export const BOARD_LEVEL_SQL = `(CASE
  WHEN r.columns - ${EXTRA} >= 7 AND r.label_mode = 'insignia' THEN 5
  WHEN r.columns - ${EXTRA} >= 7 AND r.label_mode IN ('abbr', 'insignia') THEN 4
  WHEN r.columns - ${EXTRA} >= 6 AND r.label_mode IN ('abbr', 'insignia') THEN 3
  ELSE 2 END)`
