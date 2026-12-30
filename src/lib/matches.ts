export type QuarterTotal = {
  quarter: number;
  home: number;
  away: number;
  /** Running score after this quarter. */
  cumHome: number;
  cumAway: number;
};

export const parseQuarter = (value: string): { home: number; away: number } | null => {
  const match = /^\s*(\d{1,3})\s*[-–:]\s*(\d{1,3})\s*$/.exec(value);
  if (!match) return null;
  return { home: Number(match[1]), away: Number(match[2]) };
};

/** Converts ["24-22", ...] into per-quarter and cumulative scores. */
export const quarterTotals = (quarters: readonly string[]): QuarterTotal[] => {
  let cumHome = 0;
  let cumAway = 0;
  return quarters.map((raw, index) => {
    const parsed = parseQuarter(raw);
    const home = parsed?.home ?? NaN;
    const away = parsed?.away ?? NaN;
    cumHome += home;
    cumAway += away;
    return { quarter: index + 1, home, away, cumHome, cumAway };
  });
};

export const scoreLabel = (home: number, away: number) => `${home}-${away}`;
