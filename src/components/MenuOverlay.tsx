import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CLUB } from '../config';
import { IMG_WIDTHS, SECTIONS, imgUrl } from '../data';

type Props = {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: string) => void;
  activeId: string;
};

export default function MenuOverlay({ open, onClose, onNavigate, activeId }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [preview, setPreview] = useState(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (open) {
      const previousFocus = document.activeElement as HTMLElement | null;
      gsap.killTweensOf(el);
      gsap.set(el, { display: 'flex' });

      let focusTimer = 0;
      if (reduce) {
        gsap.set(el, { clipPath: 'inset(0% 0% 0% 0%)' });
        gsap.set(q('.menu__label > span, .menu__preview, .menu__foot'), { clearProps: 'all' });
        closeBtn.current?.focus();
      } else {
        const tl = gsap.timeline();
        tl.fromTo(
          el,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.78, ease: 'power4.inOut' },
        )
          .fromTo(
            q('.menu__label > span'),
            { yPercent: 115 },
            { yPercent: 0, duration: 0.75, stagger: 0.045, ease: 'power4.out' },
            '-=0.3',
          )
          .fromTo(
            q('.menu__preview'),
            { autoAlpha: 0, scale: 0.94, y: 24 },
            { autoAlpha: 1, scale: 1, y: 0, duration: 0.8, ease: 'power3.out' },
            '-=0.62',
          )
          .fromTo(q('.menu__foot'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45 }, '-=0.4');
        focusTimer = window.setTimeout(() => closeBtn.current?.focus(), 420);
      }

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose();
          return;
        }
        if (event.key !== 'Tab') return;

        const focusables = Array.from(
          el.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
        ).filter((node) => node.offsetParent !== null);
        if (!focusables.length) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      };

      document.addEventListener('keydown', onKeyDown);
      return () => {
        window.clearTimeout(focusTimer);
        document.removeEventListener('keydown', onKeyDown);
        previousFocus?.focus?.({ preventScroll: true });
      };
    }

    gsap.killTweensOf(el);
    if (reduce || el.style.display === 'none') {
      gsap.set(el, { display: 'none' });
      return;
    }

    gsap.to(el, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 0.58,
      ease: 'power4.inOut',
      onComplete: () => gsap.set(el, { display: 'none' }),
    });
  }, [open, onClose]);

  return (
    <div
      id="site-menu"
      className="menu"
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="Site menüsü"
      aria-hidden={!open}
      inert={!open}
      data-lenis-prevent
    >
      <div className="menu__grain" aria-hidden="true" />
      <div className="menu__deco" aria-hidden="true">
        <div className="menu__bg-word">Menü</div>
      </div>

      <div className="menu__top">
        <span className="menu__mark">P/34 — İçindekiler</span>
        <button ref={closeBtn} type="button" className="menu__close" onClick={onClose} aria-label="Menüyü kapat">
          Kapat <span aria-hidden="true">✕</span>
        </button>
      </div>

      <div className="menu__body">
        <nav className="menu__nav" aria-label="Bölümler">
          {SECTIONS.map((section, index) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={`menu__item${activeId === section.id ? ' is-active' : ''}`}
              onMouseEnter={() => setPreview(index)}
              onFocus={() => setPreview(index)}
              onClick={(event) => {
                event.preventDefault();
                onNavigate(section.id);
              }}
            >
              <span className="menu__no">{section.no}</span>
              <span className="menu__label">
                <span>{section.label}</span>
              </span>
              <span className="menu__hint">{section.hint}</span>
            </a>
          ))}
        </nav>

        <aside className="menu__preview" aria-hidden="true">
          <div className="menu__preview-frame">
            {SECTIONS.map((section, index) => (
              <img
                key={section.id}
                src={imgUrl(section.preview, IMG_WIDTHS[section.preview][0])}
                alt=""
                className={index === preview ? 'is-on' : ''}
                loading="lazy"
                decoding="async"
              />
            ))}
            <span className="menu__preview-tag">
              {SECTIONS[preview].no} / {SECTIONS[preview].label}
            </span>
          </div>
        </aside>
      </div>

      <div className="menu__foot">
        {CLUB.contact.general ? (
          <a href={`mailto:${CLUB.contact.general}`}>{CLUB.contact.general}</a>
        ) : (
          <span className="menu__demo">Demo modu — iletişim bilgisi eklenmedi</span>
        )}
        <span>{CLUB.arena.name} — {CLUB.district} / {CLUB.city}</span>
        <span>Est. 1968</span>
      </div>
    </div>
  );
}
