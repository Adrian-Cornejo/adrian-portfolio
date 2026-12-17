/**
 * Christmas season window (inclusive), in the visitor's local time.
 * Months are 0-based like `Date#getMonth`. The window wraps the year end:
 * Dec 1 through Jan 6 (Día de Reyes).
 */
export const CHRISTMAS_SEASON = {
  start: { month: 11, day: 1 },
  end: { month: 0, day: 6 },
} as const;

/** Add `?season=christmas` to any URL to preview the seasonal theme out of season. */
export const SEASON_PREVIEW_PARAM = "season";
export const CHRISTMAS_SEASON_VALUE = "christmas";
