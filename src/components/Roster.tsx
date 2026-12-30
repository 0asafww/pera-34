import { useState } from 'react';
import { PLAYERS, imgProps } from '../data';

export default function Roster() {
  const [active, setActive] = useState(0);
  const player = PLAYERS[active];
  const statWidth = (value: number, max: number) => `${Math.min(100, Math.round((value / max) * 100))}%`;

  const selectPlayer = (index: number) => {
    setActive(index);
    // On stacked mobile layouts the detail panel sits below the list; bring it into view.
    if (window.matchMedia('(max-width: 1023px)').matches) {
      window.dispatchEvent(new CustomEvent('pera:scroll-to', { detail: { target: '#player-panel', offset: -128 } }));
    }
  };

  return (
    <section id="takim" className="roster section-dark" aria-labelledby="roster-title">
      <header className="roster__head">
        <span className="sec-label" data-reveal>
          <i>02</i> Takım
        </span>
        <h2 id="roster-title" className="roster__title">
          <span data-reveal>Kadro</span> <em data-reveal>26/27</em>
        </h2>
        <p className="roster__lead" data-reveal>
          Beş kişi başlar, on iki kişi bitirir. Bu sezon siyah formayı giyen isimler ve sezon
          ortalamaları.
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
              onMouseEnter={() => setActive(index)}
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

        <aside id="player-panel" className="roster__panel" aria-label="Seçili oyuncu" data-reveal>
          <p className="sr-only" aria-live="polite">
            Seçili oyuncu: {player.name}, {player.pos}
          </p>

          <div className="roster__media">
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
        Sezon ortalamaları — 2026/27 · Lig: 15 maç
      </p>
    </section>
  );
}
