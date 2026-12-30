import { describe, expect, it } from 'vitest';
import {
  FEATURED_NEWS,
  FIXTURES,
  HONORS,
  HONOR_TOTAL,
  PLAYERS,
  RESULTS,
  ROSTER_SIZE,
  SECONDARY_NEWS,
  SECTIONS,
  STAFF,
} from '../../data';
import { quarterTotals } from '../matches';
import {
  errorsOf,
  parseTurkishDate,
  validateAll,
  validateFixtures,
  validateHonors,
  validateNews,
  validateResults,
  validateRoster,
} from '../validate';

const NOW = new Date('2026-12-30T12:00:00Z').getTime();

describe('project data is internally consistent', () => {
  it('has zero validation errors', () => {
    const issues = validateAll(
      {
        fixtures: FIXTURES,
        results: RESULTS,
        news: [FEATURED_NEWS, ...SECONDARY_NEWS],
        players: PLAYERS,
        honors: HONORS,
      },
      NOW,
    );
    expect(errorsOf(issues)).toEqual([]);
  });

  it('Galata United quarter scores add up to the final score', () => {
    const r1 = RESULTS[0];
    const totals = quarterTotals(r1.quarters!);
    expect(totals.map((q) => `${q.cumHome}-${q.cumAway}`)).toEqual(['24-22', '43-47', '70-67', '96-91']);
    expect(totals[3]).toMatchObject({ cumHome: 96, cumAway: 91 });
    // Third quarter ended 70-67, NOT 68-75 as the old article claimed.
    expect(totals[2]).toMatchObject({ cumHome: 70, cumAway: 67 });
  });

  it('featured article never contradicts the scoreboard', () => {
    const text = [FEATURED_NEWS.title, FEATURED_NEWS.excerpt, ...FEATURED_NEWS.body, FEATURED_NEWS.quote ?? ''].join(' ');
    expect(text).toContain('70-67');
    expect(text).toContain('70-76');
    expect(text).toContain('96-91');
    expect(text).not.toContain('68-75');
    expect(FEATURED_NEWS.resultId).toBe('r1');
    expect(validateNews([FEATURED_NEWS], RESULTS)).toEqual([]);
  });

  it('result status matches the score for every row', () => {
    for (const result of RESULTS) {
      const peraHome = result.home === 'PERA 34';
      const pera = peraHome ? result.homeScore : result.awayScore;
      const other = peraHome ? result.awayScore : result.homeScore;
      expect(result.status).toBe(pera > other ? 'G' : 'M');
    }
  });

  it('roster copy and data agree on the squad size (8 players)', () => {
    expect(ROSTER_SIZE).toBe(8);
    expect(PLAYERS).toHaveLength(8);
    expect(new Set(PLAYERS.map((p) => p.no)).size).toBe(PLAYERS.length);
    expect(PLAYERS.every((p) => p.bio.length > 40)).toBe(true);
  });

  it('fixtures derive their labels from ISO dates', () => {
    expect(validateFixtures(FIXTURES, NOW)).toEqual([]);
    expect(FIXTURES[0].dateLong).toBe('3 Ocak 2027, Pazar');
    expect(FIXTURES[0].time).toBe('19.00');
    expect(FIXTURES.every((f) => f.opponent !== 'PERA 34')).toBe(true);
  });

  it('honours counts match the listed years and total 23', () => {
    expect(validateHonors(HONORS)).toEqual([]);
    expect(HONOR_TOTAL).toBe(23);
    expect(HONORS.reduce((sum, h) => sum + h.years.split('·').length, 0)).toBe(23);
  });

  it('section ids are unique and the coaches section is named Bench', () => {
    const ids = SECTIONS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('bench');
    expect(ids).not.toContain('krampon');
    expect(SECTIONS.find((s) => s.id === 'bench')?.label).toBe('Bench');
    expect(STAFF).toHaveLength(6);
  });

  it('contact / SEO data no longer ships fake phone numbers or .example domains', () => {
    const serialized = JSON.stringify({ FEATURED_NEWS, SECONDARY_NEWS, FIXTURES, RESULTS });
    expect(serialized).not.toContain('pera34.example');
    expect(serialized).not.toContain('000 34 34');
    expect(JSON.stringify(FEATURED_NEWS)).not.toContain('"Ropa"');
  });
});

describe('validators catch broken data', () => {
  it('flags quarter sums that do not match the final score', () => {
    const broken = [{ ...RESULTS[0], quarters: ['24-22', '19-25', '18-20', '26-24'] }];
    const issues = validateResults(broken, NOW);
    expect(issues.some((i) => i.code === 'result.quarters.sum')).toBe(true);
  });

  it('flags a result status that contradicts the score', () => {
    const broken = [{ ...RESULTS[0], status: 'M' as const }];
    expect(validateResults(broken, NOW).some((i) => i.code === 'result.status')).toBe(true);
  });

  it('flags a news article that claims a score not on the scoreboard', () => {
    const broken = {
      ...FEATURED_NEWS,
      body: [...FEATURED_NEWS.body, 'Üçüncü çeyreğin sonunda skor 68-75’ti.'],
    };
    const issues = validateNews([broken], RESULTS);
    expect(issues.some((i) => i.code === 'news.score.mismatch')).toBe(true);
  });

  it('flags wrong fixture labels', () => {
    const broken = [{ ...FIXTURES[0], day: '04', weekday: 'PAZARTESİ' }];
    const codes = validateFixtures(broken, NOW).map((i) => i.code);
    expect(codes.filter((c) => c === 'fixture.label').length).toBe(2);
  });

  it('flags duplicate shirt numbers and empty bios', () => {
    const broken = [{ ...PLAYERS[0] }, { ...PLAYERS[1], no: PLAYERS[0].no, bio: '' }];
    const codes = validateRoster(broken).map((i) => i.code);
    expect(codes).toContain('player.no');
    expect(codes).toContain('player.bio');
  });

  it('flags an honour count that does not match its years', () => {
    const broken = [{ count: '04', title: 'Test Kupası', years: '2001 · 2002 · 2003' }];
    expect(validateHonors(broken).some((i) => i.code === 'honor.count')).toBe(true);
  });

  it('parses Turkish result dates', () => {
    expect(parseTurkishDate('21 Aralık 2026')).not.toBeNull();
    expect(parseTurkishDate('21 Aralk 2026')).toBeNull();
  });
});
