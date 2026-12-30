import { useEffect, useState } from 'react';
import { FIXTURES, imgProps } from '../data';

type Countdown = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  live: boolean;
};

const getCountdown = (targetIso: string): Countdown => {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: '00', hours: '00', minutes: '00', seconds: '00', live: false };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, '0');
  return { days: pad(days), hours: pad(hours), minutes: pad(minutes), seconds: pad(seconds), live: true };
};

function useCountdown(targetIso: string) {
  const [value, setValue] = useState<Countdown>(() => getCountdown(targetIso));

  useEffect(() => {
    const tick = () => setValue(getCountdown(targetIso));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [targetIso]);

  return value;
}

export default function Schedule() {
  const next = FIXTURES[0];
  const countdown = useCountdown(next.iso);

  return (
    <section id="takvim" className="schedule section-dark" aria-labelledby="schedule-title">
      <header className="schedule__head">
        <span className="sec-label" data-reveal>
          <i>04</i> Takvim
        </span>
        <h2 id="schedule-title" className="schedule__title" data-reveal>
          Maç <em>takvimi</em>
        </h2>
        <p className="schedule__lead" data-reveal>
          Ocak ve Şubat. Yedi hafta, yedi final. Haliç Arena’da ya da deplasmanda; biz oradayız.
        </p>
      </header>

      <div className="schedule__next" data-reveal>
        <div className="schedule__next-copy">
          <p className="schedule__next-label">
            <span className="schedule__pulse" aria-hidden="true" />
            Sıradaki maç <span aria-hidden="true">·</span> {next.comp}
          </p>

          <p className="schedule__matchup">
            <span className="schedule__team">PERA 34</span>
            <em>vs</em>
            <span className="schedule__team schedule__team--opp">{next.opponent}</span>
          </p>

          <p className="schedule__next-meta">
            3 Ocak 2027, Pazar · 19.00 · Haliç Arena
          </p>
          <p className="sr-only">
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
            {!countdown.live && <span className="countdown__live">Maç günü</span>}
          </div>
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

      <ol className="schedule__list" aria-label="Maç takvimi">
        {FIXTURES.map((fixture, index) => (
          <li className="fixture" key={fixture.id} data-reveal>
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
          </li>
        ))}
      </ol>

      <div className="schedule__foot" data-reveal>
        <p>Biletler maç gününden 7 gün önce açılır. Öğrenci kontenjanı her maçta 300 kişi.</p>
        <a
          className="text-link text-link--lime"
          href="mailto:bilet@pera34.example?subject=PERA%2034%20Bilet%20Talebi"
        >
          Bilet için yaz <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
