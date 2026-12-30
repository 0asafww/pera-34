import { useEffect, useRef, type MutableRefObject, type PointerEvent as ReactPointerEvent } from 'react';
import { GALLERY, IMG_WIDTHS, imgProps } from '../data';
import type { NewsItem } from '../data';
import { useFocusTrap } from '../lib/useFocusTrap';

type LightboxProps = {
  index: number | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
};

export function Lightbox({ index, onClose, onPrev, onNext }: LightboxProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<number | null>(null);
  const active = index !== null;

  // Focus trap, Escape, Tab cycling and focus restore.
  useFocusTrap(active, rootRef, closeBtn, onClose);

  // Arrow keys (prev / next) while the lightbox is open.
  const handlers = useRef({ onPrev, onNext });
  handlers.current = { onPrev, onNext };
  useArrowKeys(active, handlers);

  if (index === null) return null;
  const item = GALLERY[index];
  if (!item) return null;

  const largest = IMG_WIDTHS[item.key][IMG_WIDTHS[item.key].length - 1];

  const onPointerDown = (event: ReactPointerEvent) => {
    if (event.pointerType === 'mouse') return;
    touchStart.current = event.clientX;
  };
  const onPointerUp = (event: ReactPointerEvent) => {
    if (touchStart.current === null) return;
    const delta = event.clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(delta) < 48) return;
    if (delta < 0) onNext();
    else onPrev();
  };

  return (
    <div
      className="lightbox"
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Fotoğraf görüntüleyici: ${item.title}`}
      onClick={onClose}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      data-lenis-prevent
    >
      <div className="lightbox__bar">
        <span aria-live="polite">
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
          <span className="lightbox__credit">
            Fotoğraf: {item.photographer} ·{' '}
            <a href={item.source} target="_blank" rel="noreferrer">
              Unsplash kaynağı ↗
            </a>
          </span>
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


function useArrowKeys(
  active: boolean,
  handlers: MutableRefObject<{ onPrev: () => void; onNext: () => void }>,
) {
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlers.current.onPrev();
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handlers.current.onNext();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [active, handlers]);
}

type ArticleProps = {
  item: NewsItem | null;
  onClose: () => void;
};

export function ArticleModal({ item, onClose }: ArticleProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  useFocusTrap(Boolean(item), rootRef, closeBtn, onClose);

  if (!item) return null;

  return (
    <div
      className="article-modal"
      ref={rootRef}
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
            alt={`${item.title} haberi görseli`}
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

        <div className="article-modal__body" tabIndex={0} aria-label="Haber metni">
          {item.body.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
          {item.quote && <blockquote>{item.quote}</blockquote>}
        </div>
      </article>
    </div>
  );
}
