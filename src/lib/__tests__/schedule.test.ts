import { describe, expect, it } from 'vitest';
import {
  MATCH_WINDOW_MS,
  formatFixtureDate,
  getCountdown,
  getFixtureStates,
  getLiveFixture,
  getNextFixture,
  getPhase,
  makeFixture,
} from '../schedule';

const fixture = (id: string, iso: string) =>
  makeFixture({ id, iso, opponent: `Rakip ${id}`, home: true, venue: 'Haliç Arena', comp: 'Lig' });

const F1 = fixture('f1', '2027-01-03T19:00:00+03:00');
const F2 = fixture('f2', '2027-01-09T20:30:00+03:00');
const F3 = fixture('f3', '2027-01-17T18:00:00+03:00');
const FIXTURES = [F2, F1, F3]; // deliberately unsorted

const at = (iso: string) => new Date(iso).getTime();

describe('formatFixtureDate (Europe/Istanbul)', () => {
  it('derives every label from the ISO timestamp', () => {
    const date = formatFixtureDate('2027-01-03T19:00:00+03:00');
    expect(date).toEqual({
      day: '03',
      month: 'OCA',
      weekday: 'PAZAR',
      time: '19.00',
      dateLong: '3 Ocak 2027, Pazar',
    });
  });

  it('converts UTC input to Istanbul time regardless of the host time zone', () => {
    // 16:00 UTC in winter is 19:00 in Istanbul (UTC+3).
    const date = formatFixtureDate('2027-01-03T16:00:00Z');
    expect(date.time).toBe('19.00');
    expect(date.day).toBe('03');
    // 21:30 UTC is already the next day in Istanbul.
    const late = formatFixtureDate('2027-01-09T21:30:00Z');
    expect(late.day).toBe('10');
    expect(late.weekday).toBe('PAZAR');
    expect(late.time).toBe('00.30');
  });

  it('supports Turkish month abbreviations', () => {
    expect(formatFixtureDate('2027-02-14T18:00:00+03:00').month).toBe('ŞUB');
  });

  it('throws on invalid dates', () => {
    expect(() => formatFixtureDate('not-a-date')).toThrow();
  });
});

describe('match phases', () => {
  const start = at('2027-01-03T19:00:00+03:00');

  it('separates upcoming, live and finished matches', () => {
    expect(getPhase(F1.iso, start - 1)).toBe('upcoming');
    expect(getPhase(F1.iso, start)).toBe('live');
    expect(getPhase(F1.iso, start + MATCH_WINDOW_MS - 1)).toBe('live');
    expect(getPhase(F1.iso, start + MATCH_WINDOW_MS)).toBe('finished');
  });

  it('getLiveFixture returns the match inside its window', () => {
    expect(getLiveFixture(FIXTURES, start + 1000)?.id).toBe('f1');
    expect(getLiveFixture(FIXTURES, start - 1000)).toBeNull();
  });

  it('getFixtureStates returns fixtures sorted by date', () => {
    const states = getFixtureStates(FIXTURES, start - 1000);
    expect(states.map((s) => s.fixture.id)).toEqual(['f1', 'f2', 'f3']);
    expect(states[0].phase).toBe('upcoming');
  });
});

describe('next fixture selection', () => {
  it('picks the earliest upcoming match, not array order', () => {
    expect(getNextFixture(FIXTURES, at('2026-12-30T12:00:00Z'))?.id).toBe('f1');
  });

  it('moves to the next match as soon as the tip-off time passes', () => {
    const justAfterStart = at('2027-01-03T19:00:01+03:00');
    expect(getPhase(F1.iso, justAfterStart)).toBe('live');
    expect(getNextFixture(FIXTURES, justAfterStart)?.id).toBe('f2');
  });

  it('skips a finished match and still picks the correct next one', () => {
    expect(getNextFixture(FIXTURES, at('2027-01-10T12:00:00+03:00'))?.id).toBe('f3');
  });

  it('returns null when every match is in the past', () => {
    expect(getNextFixture(FIXTURES, at('2027-02-01T00:00:00+03:00'))).toBeNull();
  });

  it('returns null for an empty schedule', () => {
    expect(getNextFixture([], Date.now())).toBeNull();
  });
});

describe('countdown', () => {
  const start = at('2027-01-03T19:00:00+03:00');

  it('counts down to an upcoming match', () => {
    const c = getCountdown(F1.iso, start - (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000);
    expect(c).toMatchObject({ days: '02', hours: '03', minutes: '04', seconds: '05', live: true });
  });

  it('never shows a live countdown for a started or finished match', () => {
    expect(getCountdown(F1.iso, start)).toMatchObject({
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      live: false,
    });
    expect(getCountdown(F1.iso, start + 99999999).live).toBe(false);
  });

  it('pads values and handles invalid input', () => {
    const c = getCountdown('geçersiz', 0);
    expect(c.live).toBe(false);
    expect(c.days).toBe('00');
  });
});
