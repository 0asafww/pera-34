import { useEffect, useState } from 'react';
import { FIXTURES, imgProps } from '../data';
import { CLUB, ticketMode } from '../config';
import { getCountdown, getFixtureStates, getLiveFixture, getNextFixture } from '../lib/schedule';
import type { Countdown } from '../lib/schedule';
import { phaseLabel } from '../lib/validate';

const EMPTY: Countdown = { days: '00', hours: '00', minutes: '00', seconds: '00', totalMs: 0, live: false };

function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
  return now;
}

export default function Schedule() {
  const now = useNow(1000);
  const states = getFixtureStates(FIXTURES, now);
  const next = getNextFixture(FIXTURES, now);
  const liveMatch = getLiveFixture(FIXTURES, now);
  const countdown = next ? getCountdown(next.iso, now) : EMPTY;
  const spotlight = liveMatch ?? next;
  const tickets = ticketMode();

  return (
    <section id="takvim" className="schedule section-dark" aria-labelledby="schedule-title">
      <div className="scene-wipe scene-wipe--ink" data-wipe aria-hidden="true" />
      <header className="schedule__head">
        <span className="sec-label" data-reveal>
          <i>04</i> Takvim
        </span>
        <h2 id="schedule-title" className="schedule__title" data-reveal data-kinetic>
          Maç <em>takvimi</em>
        </h2>
        <p className="schedule__lead" data-reveal>
          Ocak ve Şubat. Yedi hafta, yedi final. Haliç Arena’da ya da deplasmanda; biz oradayız.
        </p>
      </header>

      {spotlight ? (
        <div className={`schedule__next${liveMatch ? ' is-live' : ''}`} data-reveal>
          <div className="schedule__next-copy">
            <p className="schedule__next-label">
              <span className="schedule__pulse" aria-hidden="true" />
              {liveMatch ? 'Şu an sahada' : 'Sıradaki maç'} <span aria-hidden="true">·</span> {spotlight.comp}
            </p>

            <p className="schedule__matchup">
              <span className="schedule__team">PERA 34</span>
              <em>vs</em>
              <span className="schedule__team schedule__team--opp">{spotlight.opponent}</span>
            </p>

            <p className="schedule__next-meta">
              {spotlight.dateLong} · {spotlight.time} · {spotlight.venue}
            </p>

            {liveMatch ? (
              <p className="schedule__live-note" role="status">
                <strong>CANLI</strong> Maç başladı. Sonuçlar bölümünde güncellenecek.
              </p>
            ) : (
              <>
                <p className="sr-only" role="status">
                  Maça kalan süre: {countdown.days} gün {countdown.hours} saat {countdown.minutes} dakika.
                </p>
                <div className="countdown" aria-hidden="true">
                  <div>
                    <strong>{countdown.days}</strong>
                    <span>Gün</span>
                  </div>
                  <i>:</i>
                  <div>
                    <strong>{countdown.hours}</strong>
                    <span>Saat</span>
                  </div>
                  <i>:</i>
                  <div>
                    <strong>{countdown.minutes}</strong>
                    <span>Dakika</span>
                  </div>
                  <i>:</i>
                  <div>
                    <strong>{countdown.seconds}</strong>
                    <span>Saniye</span>
                  </div>
                </div>
              </>
            )}
          </div>

          <figure className="schedule__next-media">
            <img
              {...imgProps('arena-hoop', '(min-width: 1024px) 26vw, 100vw')}
              alt="Haliç Arena’da pota, çember ve salonun bir bölümü"
              loading="lazy"
              decoding="async"
            />
            <figcaption>Haliç Arena / 5.400 kişi</figcaption>
          </figure>
        </div>
      ) : (
        <div className="schedule__next schedule__next--empty" role="status">
          <p className="schedule__next-label">Takvim</p>
          <p className="schedule__empty-title">Yaklaşan maç yok.</p>
          <p className="schedule__next-meta">
            Yeni fikstür yayınlandığında geri sayım burada yeniden başlar. Geçmiş karşılaşmalar
            aşağıda listelenir.
          </p>
        </div>
      )}

      <ol className="schedule__list" aria-label="Maç takvimi">
        {states.map(({ fixture, phase }, index) => (
          <li className={`fixture fixture--${phase}`} key={fixture.id} data-reveal>
            <span className="fixture__idx">{String(index + 1).padStart(2, '0')}</span>
            <span className="fixture__date">
              <strong>{fixture.day}</strong>
              <span>
                {fixture.month}
                <small>{fixture.weekday}</small>
              </span>
            </span>
            <span className="fixture__opp">{fixture.opponent}</span>
            <span className={`fixture__venue${fixture.home ? ' is-home' : ''}`}>
              {fixture.home ? 'İç Saha' : 'Deplasman'}
              <small>{fixture.venue}</small>
            </span>
            <span className="fixture__time">{fixture.time}</span>
            <span className="fixture__comp">{fixture.comp}</span>
            <span className={`fixture__state fixture__state--${phase}`}>{phaseLabel(phase)}</span>
          </li>
        ))}
      </ol>

      <div className="schedule__foot" data-reveal>
        <p>Biletler maç gününden 7 gün önce açılır. Öğrenci kontenjanı her maçta 300 kişi.</p>
        {tickets === 'external' ? (
          <a className="text-link text-link--lime" href={CLUB.ticketsUrl} target="_blank" rel="noreferrer">
            Bilet al <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <span className="demo-action" aria-disabled="true">
            Bilet satışı bağlı değil <small>Demo — gerçek bilet sağlayıcısı eklenmedi</small>
          </span>
        )}
      </div>
    </section>
  );
}
