import { FEATURED_NEWS, SECONDARY_NEWS, SHORT_NEWS, imgProps } from '../data';
import type { NewsItem } from '../data';

type Props = {
  onOpenArticle: (item: NewsItem) => void;
};

const NEWS_ALTS: Record<string, string> = {
  n1: 'Bench molasında antrenörü dinleyen Pera 34 oyuncuları',
  n2: 'Gökyüzüne doğru topu bırakan bir basketbolcu',
  n3: 'Haliç Arena’da maç öncesi takım halkası',
};

export default function News({ onOpenArticle }: Props) {
  return (
    <section id="haberler" className="news section-bone" aria-labelledby="news-title">
      <div className="scene-wipe scene-wipe--ink" data-wipe aria-hidden="true" />
      <header className="news__head">
        <span className="sec-label sec-label--dark" data-reveal>
          <i>06</i> Haberler
        </span>
        <div className="news__masthead">
          <h2 id="news-title" data-reveal data-kinetic>
            Saha <em>dışı</em>
          </h2>
          <p data-reveal>
            Röportaj, topluluk, akademi. Pera 34’ün sahadan taşan hikâyeleri.
          </p>
        </div>
      </header>

      <div className="news__grid">
        <article className="news__feature" data-reveal>
          <button
            type="button"
            className="news__feature-media"
            data-mask
            onClick={() => onOpenArticle(FEATURED_NEWS)}
            aria-label={`Haberi oku: ${FEATURED_NEWS.title}`}
            data-cursor="OKU"
          >
            <img
              {...imgProps(FEATURED_NEWS.img, '(min-width: 1024px) 56vw, 100vw')}
              alt={NEWS_ALTS[FEATURED_NEWS.id]}
              loading="lazy"
              decoding="async"
            />
            <span className="news__media-cursor" aria-hidden="true">
              Haberi oku ↗
            </span>
          </button>

          <div className="news__feature-meta">
            <span>{FEATURED_NEWS.category}</span>
            <span>{FEATURED_NEWS.date}</span>
            <span>{FEATURED_NEWS.readTime} okuma</span>
          </div>

          <h3>
            <button type="button" className="news__link" onClick={() => onOpenArticle(FEATURED_NEWS)}>
              {FEATURED_NEWS.title}
            </button>
          </h3>
          <p className="news__feature-excerpt">{FEATURED_NEWS.excerpt}</p>
          <button type="button" className="text-link text-link--dark" onClick={() => onOpenArticle(FEATURED_NEWS)}>
            Haberin tamamı <span aria-hidden="true">↗</span>
          </button>
        </article>

        <div className="news__side">
          {SECONDARY_NEWS.map((item) => (
            <article className="news__item" key={item.id} data-reveal>
              <button
                type="button"
                className="news__item-media"
                data-mask
                onClick={() => onOpenArticle(item)}
                aria-label={`Haberi oku: ${item.title}`}
                data-cursor="OKU"
              >
                <img
                  {...imgProps(item.img, '(min-width: 1024px) 22vw, 100vw')}
                  alt={NEWS_ALTS[item.id]}
                  loading="lazy"
                  decoding="async"
                />
              </button>

              <div className="news__meta">
                <span>{item.category}</span>
                <span>{item.date}</span>
              </div>
              <h3>
                <button type="button" className="news__link" onClick={() => onOpenArticle(item)}>
                  {item.title}
                </button>
              </h3>
              <p>{item.excerpt}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="news__shorts" data-reveal>
        <span className="news__shorts-title">Kısa notlar</span>
        {SHORT_NEWS.map((item) => (
          <div className="short" key={item.title}>
            <span>
              {item.category} — {item.date}
            </span>
            <strong>{item.title}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
