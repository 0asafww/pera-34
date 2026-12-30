import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { PLAYERS, ROSTER_SIZE, imgProps } from '../data';

const statWidth = (value: number, max: number) => `${Math.min(100, Math.round((value / max) * 100))}%`;

export default function Roster() {
  const [active, setActive] = useState(0);
  const panel = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  const player = PLAYERS[active];

  const selectPlayer = (index: number) => {
    if (index === active) return;
    setActive(index);
    // On stacked mobile layouts the detail panel sits below the list; bring it into view.
    if (window.matchMedia('(max-width: 1023px)').matches) {
      window.dispatchEvent(new CustomEvent('pera:scroll-to', { detail: { target: '#player-panel', offset: -128 } }));
    }
  };

  // Keyed editorial transition every time the selected player changes.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const el = panel.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo('.roster__ghost-no', { autoAlpha: 0, yPercent: 34, rotate: -4 }, { autoAlpha: 1, yPercent: 0, rotate: 0, duration: 0.65 }, 0)
        .fromTo('.roster__name-row h3', { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.55 }, 0.05)
        .fromTo('.roster__name-row span', { autoAlpha: 0, x: 14 }, { autoAlpha: 1, x: 0, duration: 0.5 }, 0.12)
        .fromTo('.roster__note, .roster__bio', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.06 }, 0.1)
        .fromTo('.roster__stats dd', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.05 }, 0.15)
        .fromTo('.roster__bar i', { scaleX: 0 }, { scaleX: 1, duration: 0.85, stagger: 0.06, ease: 'power4.out' }, 0.2);
    }, panel);
    return () => ctx.revert();
  }, [active]);

  return (
    <section id="takim" className="roster section-dark" aria-labelledby="roster-title">
      <div className="scene-wipe scene-wipe--lime" data-wipe aria-hidden="true" />
      <header className="roster__head">
        <span className="sec-label" data-reveal>
          <i>02</i> Takım
        </span>
        <h2 id="roster-title" className="roster__title" data-kinetic>
          <span>Kadro</span> <em>26/27</em>
        </h2>
        <p className="roster__lead" data-reveal>
          Beş kişi başlar, {ROSTER_SIZE} kişi bitirir. Bu sezon siyah formayı giyen isimler, kısa
          biyografileri ve sezon ortalamaları.
        </p>
      </header>

      <div className="roster__body">
        <div className="roster__list" role="group" aria-label="Oyuncu listesi">
          {PLAYERS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={`roster__row${index === active ? ' is-active' : ''}`}
              aria-pressed={index === active}
              aria-controls="player-panel"
              data-cursor="SEÇ"
              onMouseEnter={() => selectPlayer(index)}
              onFocus={() => setActive(index)}
              onClick={() => selectPlayer(index)}
              data-reveal
            >
              <span className="roster__row-no">{item.no}</span>
              <span className="roster__row-name">{item.name}</span>
              <span className="roster__row-pos">{item.pos}</span>
              <span className="roster__row-arrow" aria-hidden="true">
                ↗
              </span>
            </button>
          ))}
        </div>

        <aside id="player-panel" className="roster__panel" aria-label="Seçili oyuncu" data-reveal ref={panel}>
          <p className="sr-only" aria-live="polite">
            Seçili oyuncu: {player.name}, {player.pos}, {player.height} metre, {player.age} yaş. Sayı
            ortalaması {player.pts.toFixed(1)}.
          </p>

          <div className="roster__media" data-cursor="SEÇ">
            {PLAYERS.map((item, index) => (
              <img
                key={item.id}
                {...imgProps(item.img, '(min-width: 1024px) 38vw, 100vw')}
                alt={index === active ? `${item.name}, ${item.pos} pozisyonunda` : ''}
                aria-hidden={index !== active}
                className={index === active ? 'is-on' : ''}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            ))}
            <span className="roster__ghost-no" aria-hidden="true">
              {player.no}
            </span>
            <span className="roster__tag">
              #{player.no} / {player.pos}
            </span>
          </div>

          <div className="roster__info">
            <div className="roster__name-row">
              <h3>{player.name}</h3>
              <span>
                {player.height} m · {player.age} yaş · {player.city}
              </span>
            </div>
            <p className="roster__note">{player.note}</p>
            <p className="roster__bio">{player.bio}</p>

            <dl className="roster__stats">
              <div>
                <dt>Sayı</dt>
                <dd>{player.pts.toFixed(1)}</dd>
                <span className="roster__bar" aria-hidden="true">
                  <i style={{ width: statWidth(player.pts, 25) }} />
                </span>
              </div>
              <div>
                <dt>Ribaund</dt>
                <dd>{player.reb.toFixed(1)}</dd>
                <span className="roster__bar" aria-hidden="true">
                  <i style={{ width: statWidth(player.reb, 12) }} />
                </span>
              </div>
              <div>
                <dt>Asist</dt>
                <dd>{player.ast.toFixed(1)}</dd>
                <span className="roster__bar" aria-hidden="true">
                  <i style={{ width: statWidth(player.ast, 8) }} />
                </span>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      <p className="roster__foot" data-reveal>
        Sezon ortalamaları — 2026/27 · Lig: 15 maç · Kadro: {ROSTER_SIZE} oyuncu · Demo veri
      </p>
    </section>
  );
}
