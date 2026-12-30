import { HONORS, HONOR_TOTAL, HONOR_YEARS } from '../data';

export default function Honors() {
  return (
    <section id="kupalar" className="honors" aria-labelledby="honors-title">
      <div className="scene-wipe scene-wipe--ink" data-wipe aria-hidden="true" />
      <header className="honors__head">
        <span className="sec-label sec-label--dark" data-reveal>
          <i>08</i> Kupalar
        </span>
        <p className="honors__eyebrow" data-reveal>
          Kupa odası / 1968—2026
        </p>
        <p className="honors__demo" data-reveal>
          <strong>Demo içerik</strong> — kupa ve şampiyonluk verileri kurgusaldır.
        </p>
      </header>

      <div className="honors__top">
        <div className="honors__hero" data-reveal>
          <span className="honors__big" aria-hidden="true">
            05
          </span>
          <h2 id="honors-title" className="honors__title" data-kinetic>
            kez lig <em>şampiyonu.</em>
          </h2>
          <p>
            Beş yıldız, {HONOR_TOTAL} kupa ve tek bir alışkanlık: son topa kadar inanmak.
          </p>
        </div>

        <aside className="honors__note" data-reveal>
          <p>“Kupa, o geceyi hatırlayanların sayısı kadar ağırdır.”</p>
          <span>Kuzey Tribünü / 2024</span>
        </aside>
      </div>

      <div className="honors__list">
        {HONORS.map((honor, index) => (
          <div className="honor" key={honor.title} data-reveal>
            <span className="honor__count">{honor.count}</span>
            <span className="honor__idx" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3>{honor.title}</h3>
            <p>{honor.years}</p>
          </div>
        ))}
      </div>

      <div className="honors__timeline" aria-labelledby="honors-timeline-title">
        <div className="honors__timeline-head">
          <span className="sec-label sec-label--dark">
            <i>✦</i> Zaman çizelgesi
          </span>
          <h3 id="honors-timeline-title">
            {HONOR_YEARS[0].year} — {HONOR_YEARS[HONOR_YEARS.length - 1].year}
          </h3>
        </div>
        <div className="honors__track">
          <i className="honors__track-fill" aria-hidden="true" />
          <ol className="honors__years">
            {HONOR_YEARS.map((item) => (
              <li key={`${item.year}-${item.title}`} data-year>
                <span>{item.year}</span>
                <small>{item.title}</small>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
