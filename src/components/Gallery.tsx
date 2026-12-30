import type { PointerEvent as ReactPointerEvent } from 'react';
import { GALLERY, IMG_WIDTHS, imgProps } from '../data';

const tilt = (event: ReactPointerEvent<HTMLButtonElement>) => {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--tx', ((event.clientX - rect.left) / rect.width - 0.5).toFixed(3));
  el.style.setProperty('--ty', ((event.clientY - rect.top) / rect.height - 0.5).toFixed(3));
};

const resetTilt = (event: ReactPointerEvent<HTMLButtonElement>) => {
  event.currentTarget.style.setProperty('--tx', '0');
  event.currentTarget.style.setProperty('--ty', '0');
};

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
      <div className="scene-wipe scene-wipe--lime" data-wipe aria-hidden="true" />
      <header className="gallery__head">
        <span className="sec-label" data-reveal>
          <i>07</i> Kareler
        </span>
        <h2 id="gallery-title" className="gallery__title" data-reveal data-kinetic>
          Işık, gölge, <em>ter.</em>
        </h2>
        <p className="gallery__lead" data-reveal>
          Sezonun en sert kareleri. Fotoğrafa dokun, renk geri gelsin.
        </p>
      </header>

      <div className="gallery__grid">
        {GALLERY.map((item, index) => (
          <figure className={`gallery__item gallery__item--${index + 1}`} key={item.key} data-reveal data-parallax={index % 2 === 0 ? '0.08' : '-0.05'}>
            <button
              type="button"
              className="gallery__btn"
              onClick={() => onOpen(index)}
              onPointerMove={tilt}
              onPointerLeave={resetTilt}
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
