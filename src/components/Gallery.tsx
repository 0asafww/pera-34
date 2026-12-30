import { GALLERY, IMG_WIDTHS, imgProps } from '../data';

type Props = {
  onOpen: (index: number) => void;
};

const GALLERY_SIZES = [
  '(min-width: 1024px) 46vw, 100vw',
  '(min-width: 1024px) 32vw, 50vw',
  '(min-width: 1024px) 20vw, 50vw',
  '(min-width: 1024px) 32vw, 50vw',
  '(min-width: 1024px) 20vw, 50vw',
  '(min-width: 1024px) 50vw, 100vw',
];

export default function Gallery({ onOpen }: Props) {
  return (
    <section id="kareler" className="gallery section-dark" aria-labelledby="gallery-title">
      <header className="gallery__head">
        <span className="sec-label" data-reveal>
          <i>07</i> Kareler
        </span>
        <h2 id="gallery-title" className="gallery__title" data-reveal>
          Işık, gölge, <em>ter.</em>
        </h2>
        <p className="gallery__lead" data-reveal>
          Sezonun en sert kareleri. Fotoğrafa dokun, renk geri gelsin.
        </p>
      </header>

      <div className="gallery__grid">
        {GALLERY.map((item, index) => (
          <figure className={`gallery__item gallery__item--${index + 1}`} key={item.key} data-reveal>
            <button
              type="button"
              className="gallery__btn"
              onClick={() => onOpen(index)}
              data-cursor="GÖR"
              aria-label={`${item.title} — ${item.meta}. Fotoğrafı büyüt`}
            >
              <img
                {...imgProps(item.key, GALLERY_SIZES[index], IMG_WIDTHS[item.key][1])}
                alt={item.alt}
                loading="lazy"
                decoding="async"
              />
            </button>
            <figcaption>
              <span>
                {String(index + 1).padStart(2, '0')} / {item.title}
              </span>
              <small>{item.meta}</small>
            </figcaption>
          </figure>
        ))}
      </div>

      <p className="gallery__hint" aria-hidden="true">
        Fotoğrafa tıkla <span>·</span> renk geri gelsin
      </p>
    </section>
  );
}
