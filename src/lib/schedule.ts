export const TIME_ZONE = 'Europe/Istanbul';

/** A match is treated as live for 2.5 hours after the tip-off time. */
export const MATCH_WINDOW_MS = 150 * 60 * 1000;

export type MatchPhase = 'upcoming' | 'live' | 'finished';

export type Countdown = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  totalMs: number;
  live: boolean;
};

export type Fixture = {
  id: string;
  /** Single source of truth. Every label below is derived from this value. */
  iso: string;
  day: string;
  month: string;
  weekday: string;
  time: string;
  dateLong: string;
  opponent: string;
  home: boolean;
  venue: string;
  comp: string;
};

export type FixtureInput = Pick<Fixture, 'id' | 'iso' | 'opponent' | 'home' | 'venue' | 'comp'>;

const ISTANBUL = 'tr-TR';

const partsOf = (iso: string, options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat(ISTANBUL, { timeZone: TIME_ZONE, ...options });
  const map: Record<string, string> = {};
  for (const part of formatter.formatToParts(new Date(iso))) {
    if (part.type !== 'literal') map[part.type] = part.value;
  }
  return map;
};

const upperTr = (value: string) => value.toLocaleUpperCase('tr-TR');

export type FixtureDate = Pick<Fixture, 'day' | 'month' | 'weekday' | 'time' | 'dateLong'>;

/** Formats a match date in Europe/Istanbul, independent of the visitor's time zone. */
export const formatFixtureDate = (iso: string): FixtureDate => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) throw new Error(`Geçersiz maç tarihi: ${iso}`);
  const d = partsOf(iso, { day: '2-digit', month: 'long', weekday: 'long', year: 'numeric' });
  const short = partsOf(iso, { month: 'short' });
  const t = partsOf(iso, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const day = d.day;
  const monthLong = d.month;
  const weekday = d.weekday;
  return {
    day,
    month: upperTr(short.month.replace('.', '')).slice(0, 3),
    weekday: upperTr(weekday),
    time: `${t.hour}.${t.minute}`,
    dateLong: `${Number(day)} ${monthLong} ${d.year}, ${weekday}`,
  };
};

export const makeFixture = (input: FixtureInput): Fixture => ({
  ...input,
  ...formatFixtureDate(input.iso),
});

export const startTime = (iso: string) => new Date(iso).getTime();

export const getPhase = (iso: string, now: number = Date.now()): MatchPhase => {
  const start = startTime(iso);
  if (Number.isNaN(start)) return 'finished';
  if (now < start) return 'upcoming';
  if (now < start + MATCH_WINDOW_MS) return 'live';
  return 'finished';
};

export const sortFixtures = <T extends { iso: string }>(fixtures: readonly T[]): T[] =>
  [...fixtures].sort((a, b) => startTime(a.iso) - startTime(b.iso));

/** First match that has not started yet. Live and finished matches are skipped. */
export const getNextFixture = <T extends { iso: string }>(
  fixtures: readonly T[],
  now: number = Date.now(),
): T | null => sortFixtures(fixtures).find((fixture) => startTime(fixture.iso) > now) ?? null;

/** The match that is live right now, if any. */
export const getLiveFixture = <T extends { iso: string }>(
  fixtures: readonly T[],
  now: number = Date.now(),
): T | null => fixtures.find((fixture) => getPhase(fixture.iso, now) === 'live') ?? null;

export const getFixtureStates = <T extends { iso: string }>(
  fixtures: readonly T[],
  now: number = Date.now(),
): { fixture: T; phase: MatchPhase }[] =>
  sortFixtures(fixtures).map((fixture) => ({ fixture, phase: getPhase(fixture.iso, now) }));

/** Countdown to an upcoming match. Never returns `live: true` for a past date. */
export const getCountdown = (targetIso: string, now: number = Date.now()): Countdown => {
  const diff = startTime(targetIso) - now;
  if (!Number.isFinite(diff) || diff <= 0) {
    return { days: '00', hours: '00', minutes: '00', seconds: '00', totalMs: 0, live: false };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const pad = (value: number) => String(value).padStart(2, '0');
  return {
    days: pad(Math.floor(totalSeconds / 86400)),
    hours: pad(Math.floor((totalSeconds % 86400) / 3600)),
    minutes: pad(Math.floor((totalSeconds % 3600) / 60)),
    seconds: pad(totalSeconds % 60),
    totalMs: diff,
    live: true,
  };
};
