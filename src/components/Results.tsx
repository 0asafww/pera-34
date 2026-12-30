import { RESULTS, imgProps } from '../data';

export default function Results() {
  const featured = RESULTS[0];
  const rest = RESULTS.slice(1);

  return (
    <section id="sonuclar" className="results section-dark" aria-labelledby="results-title">
      <div className="scene-wipe scene-wipe--lime" data-wipe aria-hidden="true" />
      <div className="results__bg" aria-hidden="true" data-parallax="0.14">
        <img
          {...imgProps('arena-bw', '100vw', 1200)}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className="results__inner">
        <header className="results__head">
          <span className="sec-label" data-reveal>
            <i>05</i> Sonuçlar
          </span>
          <h2 id="results-title" className="results__title" data-reveal data-kinetic>
            Skor <em>tahtası</em>
          </h2>
        </header>

        <div className="results__top">
          <article className="results__featured" data-reveal>
            <p className="results__comp">
              Lig — 11. Hafta <span>·</span> {featured.date} <span>·</span> {featured.venue}
            </p>

            <div className="results__score" aria-label={`${featured.home} ${featured.homeScore}, ${featured.away} ${featured.awayScore}`}>
              <div className="results__side">
                <span>{featured.home}</span>
                <strong>{featured.homeScore}</strong>
              </div>
              <span className="results__dash" aria-hidden="true">
                —
              </span>
              <div className="results__side results__side--away">
                <span>{featured.away}</span>
                <strong>{featured.awayScore}</strong>
              </div>
            </div>

            <p className="results__note">{featured.note}</p>

            {featured.quarters && (
              <dl className="results__quarters" aria-label="Çeyrek sonuçları">
                {featured.quarters.map((quarter, index) => {
                  const [home, away] = quarter.split('-');
                  return (
                    <div key={quarter}>
                      <dt>{index + 1}. Çeyrek</dt>
                      <dd>
                        {home} — {away}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            )}
          </article>

          <aside className="results__form" data-reveal>
            <p className="results__form-label">Son beş maç</p>
            <div
              className="results__form-dots"
              role="img"
              aria-label="Son beş maç: Galibiyet, Mağlubiyet, Galibiyet, Galibiyet, Galibiyet"
            >
              {RESULTS.map((result) => (
                <span key={result.id} className={result.status === 'G' ? 'is-win' : 'is-loss'} aria-hidden="true">
                  {result.status}
                </span>
              ))}
            </div>

            <p className="results__standing">
              <strong>11</strong> Galibiyet <span>/</span> <strong>4</strong> Mağlubiyet{' '}
              <span>/</span> Lig <strong>2.</strong>
            </p>
            <p className="results__micro">Bir maç fazlamız var. Sıradaki hedef: zirve.</p>
          </aside>
        </div>

        <div className="results__list" role="list" aria-label="Diğer sonuçlar">
          {rest.map((result) => (
            <div className="result-row" role="listitem" key={result.id} data-reveal>
              <span className="result-row__date">
                {result.date}
                <small>{result.venue}</small>
              </span>
              <span className="result-row__teams">
                <strong>{result.home}</strong>
                <span>
                  {result.homeScore} — {result.awayScore}
                </span>
                <strong>{result.away}</strong>
              </span>
              <span className={`result-row__badge${result.status === 'G' ? ' is-win' : ' is-loss'}`}>
                {result.status === 'G' ? 'Galibiyet' : 'Mağlubiyet'}
              </span>
              <span className="result-row__note">{result.note}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
