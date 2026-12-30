import type { Fixture, MatchPhase } from './schedule';
import { formatFixtureDate, getPhase, sortFixtures } from './schedule';
import { quarterTotals } from './matches';
import type { Honor, MatchResult, NewsItem, Player } from '../data';

export type Issue = {
  level: 'error' | 'warn';
  code: string;
  message: string;
};

const err = (code: string, message: string): Issue => ({ level: 'error', code, message });
const warn = (code: string, message: string): Issue => ({ level: 'warn', code, message });

const TR_MONTHS: Record<string, number> = {
  Ocak: 0,
  Şubat: 1,
  Mart: 2,
  Nisan: 3,
  Mayıs: 4,
  Haziran: 5,
  Temmuz: 6,
  Ağustos: 7,
  Eylül: 8,
  Ekim: 9,
  Kasım: 10,
  Aralık: 11,
};

/** Parses "21 Aralık 2026" (Europe/Istanbul calendar date) into a timestamp. */
export const parseTurkishDate = (value: string): number | null => {
  const match = /^(\d{1,2})\s+([A-Za-zÇĞİÖŞÜçğıöşü]+)\s+(\d{4})$/.exec(value.trim());
  if (!match) return null;
  const month = TR_MONTHS[match[2]];
  if (month === undefined) return null;
  const day = Number(match[1]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month, day));
  if (date.getUTCMonth() !== month || date.getUTCDate() !== day) return null;
  // End of that day in Istanbul (UTC+3) so "bugün" results are never flagged as future.
  return Date.UTC(year, month, day, 20, 59, 59);
};

export const PERA = 'PERA 34';

/** Checks status, score and quarter totals of every result row. */
export const validateResults = (results: readonly MatchResult[], now: number = Date.now()): Issue[] => {
  const issues: Issue[] = [];
  const ids = new Set<string>();
  for (const result of results) {
    if (ids.has(result.id)) issues.push(err('result.duplicate', `Tekrarlanan sonuç kimliği: ${result.id}`));
    ids.add(result.id);

    const peraHome = result.home === PERA;
    const peraScore = peraHome ? result.homeScore : result.awayScore;
    const otherScore = peraHome ? result.awayScore : result.homeScore;
    const expected: MatchResult['status'] = peraScore > otherScore ? 'G' : 'M';
    if (result.homeScore === result.awayScore) {
      issues.push(err('result.tie', `${result.id}: basketbolda beraberlik olamaz.`));
    } else if (result.status !== expected) {
      issues.push(
        err(
          'result.status',
          `${result.id}: skor ${result.homeScore}-${result.awayScore} iken durum ${result.status} yazılmış; ${expected} olmalı.`,
        ),
      );
    }
    if (result.home !== PERA && result.away !== PERA) {
      issues.push(err('result.team', `${result.id}: PERA 34 maçta yer almıyor.`));
    }

    if (result.quarters) {
      if (result.quarters.length !== 4) {
        issues.push(err('result.quarters.length', `${result.id}: çeyrek sayısı 4 olmalı, ${result.quarters.length} bulundu.`));
      }
      const totals = quarterTotals(result.quarters);
      totals.forEach((q) => {
        if (!Number.isFinite(q.home) || !Number.isFinite(q.away)) {
          issues.push(err('result.quarters.parse', `${result.id}: ${q.quarter}. çeyrek okunamadı.`));
        } else if (q.home < 0 || q.away < 0 || q.home > 60 || q.away > 60) {
          issues.push(err('result.quarters.range', `${result.id}: ${q.quarter}. çeyrek skoru mantıksız.`));
        }
      });
      const last = totals[totals.length - 1];
      if (last && (last.cumHome !== result.homeScore || last.cumAway !== result.awayScore)) {
        issues.push(
          err(
            'result.quarters.sum',
            `${result.id}: çeyrek toplamı ${last.cumHome}-${last.cumAway}, maç sonucu ${result.homeScore}-${result.awayScore}.`,
          ),
        );
      }
    }

    const date = parseTurkishDate(result.date);
    if (date === null) {
      issues.push(err('result.date', `${result.id}: tarih "21 Aralık 2026" biçiminde değil (${result.date}).`));
    } else if (date > now) {
      issues.push(err('result.date.future', `${result.id}: sonuç tarihi gelecekte.`));
    }
  }
  return issues;
};

const SCORE_PATTERN = /\b(\d{2,3})-(\d{2,3})\b/g;

/**
 * Every score written in a linked article must be reachable on the scoreboard:
 * either a cumulative quarter score or an in-game score inside the final quarter.
 */
export const validateNews = (
  news: readonly NewsItem[],
  results: readonly MatchResult[],
): Issue[] => {
  const issues: Issue[] = [];
  const byId = new Map(results.map((result) => [result.id, result]));
  for (const item of news) {
    if (!item.resultId) continue;
    const result = byId.get(item.resultId);
    if (!result) {
      issues.push(err('news.result.missing', `${item.id}: bağlı sonuç bulunamadı (${item.resultId}).`));
      continue;
    }
    if (!result.quarters) {
      issues.push(warn('news.quarters.missing', `${item.id}: bağlı sonuçta çeyrek verisi yok.`));
      continue;
    }
    const totals = quarterTotals(result.quarters);
    const beforeLast = totals[totals.length - 2];
    const allowed = new Set(totals.map((q) => `${q.cumHome}-${q.cumAway}`));
    allowed.add(`${result.homeScore}-${result.awayScore}`);

    const texts = [item.title, item.excerpt, ...item.body, item.quote ?? ''];
    for (const text of texts) {
      for (const match of text.matchAll(SCORE_PATTERN)) {
        const home = Number(match[1]);
        const away = Number(match[2]);
        const label = `${match[1]}-${match[2]}`;
        let plausible = allowed.has(label);
        if (!plausible && beforeLast) {
          // Any intermediate score inside the last quarter is valid.
          plausible =
            home >= beforeLast.cumHome &&
            home <= result.homeScore &&
            away >= beforeLast.cumAway &&
            away <= result.awayScore &&
            (home > beforeLast.cumHome || away > beforeLast.cumAway);
        }
        if (!plausible) {
          issues.push(
            err('news.score.mismatch', `${item.id}: metindeki "${label}" skoru ${result.id} verisiyle çelişiyor.`),
          );
        }
      }
    }
  }
  return issues;
};

export const validateFixtures = (fixtures: readonly Fixture[], now: number = Date.now()): Issue[] => {
  const issues: Issue[] = [];
  const ids = new Set<string>();
  for (const fixture of fixtures) {
    if (ids.has(fixture.id)) issues.push(err('fixture.duplicate', `Tekrarlanan maç kimliği: ${fixture.id}`));
    ids.add(fixture.id);
    const time = new Date(fixture.iso).getTime();
    if (Number.isNaN(time)) {
      issues.push(err('fixture.iso', `${fixture.id}: geçersiz ISO tarihi (${fixture.iso}).`));
      continue;
    }
    const expected = formatFixtureDate(fixture.iso);
    for (const field of ['day', 'month', 'weekday', 'time', 'dateLong'] as const) {
      if (fixture[field] !== expected[field]) {
        issues.push(
          err(
            'fixture.label',
            `${fixture.id}: ${field} etiketi "${fixture[field]}" ama ISO tarihi "${expected[field]}" diyor.`,
          ),
        );
      }
    }
    if (!fixture.opponent || fixture.opponent === PERA) {
      issues.push(err('fixture.opponent', `${fixture.id}: rakip adı geçersiz.`));
    }
  }
  const sorted = sortFixtures(fixtures);
  if (sorted.some((fixture, index) => fixture.id !== fixtures[index]?.id)) {
    issues.push(warn('fixture.order', 'Maç takvimi tarih sırasına göre değil.'));
  }
  if (fixtures.some((fixture) => getPhase(fixture.iso, now) === 'upcoming') === false && fixtures.length > 0) {
    issues.push(warn('fixture.none-upcoming', 'Takvimde yaklaşan maç yok; geri sayım boş durum gösterir.'));
  }
  return issues;
};

export const validateRoster = (players: readonly Player[]): Issue[] => {
  const issues: Issue[] = [];
  const numbers = new Set<string>();
  const ids = new Set<string>();
  for (const player of players) {
    if (numbers.has(player.no)) issues.push(err('player.no', `Forma numarası tekrar ediyor: ${player.no}`));
    numbers.add(player.no);
    if (ids.has(player.id)) issues.push(err('player.id', `Oyuncu kimliği tekrar ediyor: ${player.id}`));
    ids.add(player.id);
    if (!/^\d+$/.test(player.no)) issues.push(err('player.no.format', `${player.name}: forma numarası sayı değil.`));
    if (!/^\d\.\d{2}$/.test(player.height)) issues.push(err('player.height', `${player.name}: boy formatı 1.88 olmalı.`));
    if (player.age < 16 || player.age > 45) issues.push(err('player.age', `${player.name}: yaş aralığı dışında.`));
    const limits = { pts: [0, 45], reb: [0, 25], ast: [0, 16] } as const;
    for (const stat of ['pts', 'reb', 'ast'] as const) {
      const [min, max] = limits[stat];
      const value = player[stat];
      if (!Number.isFinite(value) || value < min || value > max) {
        issues.push(err('player.stat', `${player.name}: ${stat} değeri ${value} mantıksız.`));
      }
    }
    if (!player.bio || player.bio.length < 30) issues.push(err('player.bio', `${player.name}: biyografi eksik.`));
  }
  return issues;
};

export const validateHonors = (honors: readonly Honor[]): Issue[] => {
  const issues: Issue[] = [];
  for (const honor of honors) {
    const years = honor.years.split('·').map((y) => y.trim()).filter(Boolean);
    if (Number(honor.count) !== years.length) {
      issues.push(
        err('honor.count', `${honor.title}: "${honor.count}" yazılmış ama ${years.length} yıl listelenmiş.`),
      );
    }
    for (const year of years) {
      if (!/^\d{4}$/.test(year)) issues.push(err('honor.year', `${honor.title}: geçersiz yıl "${year}".`));
    }
  }
  return issues;
};

export type ValidationInput = {
  fixtures: readonly Fixture[];
  results: readonly MatchResult[];
  news: readonly NewsItem[];
  players: readonly Player[];
  honors: readonly Honor[];
};

export const validateAll = (input: ValidationInput, now: number = Date.now()): Issue[] => [
  ...validateFixtures(input.fixtures, now),
  ...validateResults(input.results, now),
  ...validateNews(input.news, input.results),
  ...validateRoster(input.players),
  ...validateHonors(input.honors),
];

export const errorsOf = (issues: readonly Issue[]) => issues.filter((issue) => issue.level === 'error');

export const phaseLabel = (phase: MatchPhase) =>
  phase === 'upcoming' ? 'Yaklaşan' : phase === 'live' ? 'Canlı' : 'Tamamlandı';
