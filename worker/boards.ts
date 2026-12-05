// The board a ranked win goes on, in SQL: shared/schema.ts boardLevel, for a
// query over the run table aliased `r`. boards.test.ts runs both over every
// combination and holds them together.

export const BOARD_LEVEL_SQL = `(CASE
  WHEN r.columns - (r.play <> 'tri') >= 7 AND r.label_mode = 'insignia' THEN 5
  WHEN r.columns - (r.play <> 'tri') >= 7 AND r.label_mode IN ('abbr', 'insignia') THEN 4
  WHEN r.columns - (r.play <> 'tri') >= 6 AND r.label_mode IN ('abbr', 'insignia') THEN 3
  ELSE 2 END)`
