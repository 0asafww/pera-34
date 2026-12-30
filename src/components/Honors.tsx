import { HONORS } from '../data';

const TICKER_YEARS = ['1979', '1987', '1994', '2008', '2024', '1982', '1990', '1997', '2011', '2018', '2025'];

export default function Honors() {
  return (
    <section id="kupalar" className="honors" aria-labelledby="honors-title">
      <header className="honors__head">
        <span className="sec-label sec-label--dark" data-reveal>
          <i>08</i> Kupalar
        </span>
        <p className="honors__eyebrow" data-reveal>
          Kupa odası / 1968—2026
        </p>
      </header>

      <div className="honors__top">
        <div className="honors__hero" data-reveal>
          <span className="honors__big" aria-hidden="true">
            05
          </span>
          <h2 id="honors-title" className="honors__title">
            kez lig <em>şampiyonu.</em>
          </h2>
          <p>
            Beş yıldız, yirmi üç resmî kupa ve tek bir alışkanlık: son topa kadar inanmak.
          </p>
        </div>

        <aside className="honors__note" data-reveal>
          <p>“Kupa, o geceyi hatırlayanların sayısı kadar ağırdır.”</p>
          <span>Kuzey Tribünü / 2024</span>
        </aside>
      </div>

      <div className="honors__list">
        {HONORS.map((honor) => (
          <div className="honor" key={honor.title} data-reveal>
            <span className="honor__count">{honor.count}</span>
            <h3>{honor.title}</h3>
            <p>{honor.years}</p>
          </div>
        ))}
      </div>

      <div className="honors__ticker" aria-hidden="true">
        <div className="ticker__track">
          {[0, 1].map((dup) => (
            <div className="ticker__group" key={dup}>
              {TICKER_YEARS.map((year) => (
                <span key={`${year}-${dup}`}>
                  {year}
                  <i>✦</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
