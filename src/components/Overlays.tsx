import { useEffect, useRef } from 'react';
import { GALLERY, IMG_WIDTHS, imgProps } from '../data';
import type { NewsItem } from '../data';

type LightboxProps = {
  index: number | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
};

export function Lightbox({ index, onClose, onPrev, onNext }: LightboxProps) {
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (index === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onPrev();
      if (event.key === 'ArrowRight') onNext();
    };

    document.addEventListener('keydown', onKeyDown);
    closeBtn.current?.focus();
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [index, onClose, onPrev, onNext]);

  if (index === null) return null;
  const item = GALLERY[index];
  if (!item) return null;

  const largest = IMG_WIDTHS[item.key][IMG_WIDTHS[item.key].length - 1];

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Fotoğraf görüntüleyici: ${item.title}`}
      onClick={onClose}
      data-lenis-prevent
    >
      <div className="lightbox__bar">
        <span>
          {String(index + 1).padStart(2, '0')} / {String(GALLERY.length).padStart(2, '0')} — {item.title}
        </span>
        <button ref={closeBtn} type="button" className="lightbox__close" onClick={onClose}>
          Kapat <span aria-hidden="true">✕</span>
        </button>
      </div>

      <button
        type="button"
        className="lightbox__nav lightbox__nav--prev"
        onClick={(event) => {
          event.stopPropagation();
          onPrev();
        }}
        aria-label="Önceki fotoğraf"
      >
        ←
      </button>

      <figure className="lightbox__figure" onClick={(event) => event.stopPropagation()}>
        <img key={item.key} {...imgProps(item.key, '88vw', largest)} alt={item.alt} decoding="async" />
        <figcaption>
          <span>{item.title}</span>
          <span>{item.meta}</span>
        </figcaption>
      </figure>

      <button
        type="button"
        className="lightbox__nav lightbox__nav--next"
        onClick={(event) => {
          event.stopPropagation();
          onNext();
        }}
        aria-label="Sonraki fotoğraf"
      >
        →
      </button>
    </div>
  );
}

type ArticleProps = {
  item: NewsItem | null;
  onClose: () => void;
};

const ARTICLE_ALTS: Record<string, string> = {
  n1: 'Bench molasında antrenörü dinleyen Pera 34 oyuncuları',
  n2: 'Gökyüzüne doğru topu bırakan bir basketbolcu',
  n3: 'Haliç Arena’da maç öncesi takım halkası',
};

export function ArticleModal({ item, onClose }: ArticleProps) {
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    closeBtn.current?.focus();
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="article-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-title"
      onClick={onClose}
      data-lenis-prevent
    >
      <article className="article-modal__paper" onClick={(event) => event.stopPropagation()}>
        <div className="article-modal__top">
          <span>Pera 34 — Haberler</span>
          <button ref={closeBtn} type="button" className="article-modal__close" onClick={onClose}>
            Kapat <span aria-hidden="true">✕</span>
          </button>
        </div>

        <div className="article-modal__media">
          <img
            {...imgProps(item.img, '(min-width: 900px) 60vw, 100vw')}
            alt={ARTICLE_ALTS[item.id] ?? item.title}
            decoding="async"
          />
        </div>

        <div className="article-modal__head">
          <p className="article-modal__meta">
            <span>{item.category}</span>
            <span>{item.date}</span>
            <span>{item.readTime} okuma</span>
          </p>
          <h2 id="article-title">{item.title}</h2>
          <p className="article-modal__lead">{item.excerpt}</p>
        </div>

        <div className="article-modal__body">
          {item.body.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
          {item.quote && <blockquote>{item.quote}</blockquote>}
        </div>
      </article>
    </div>
  );
}
