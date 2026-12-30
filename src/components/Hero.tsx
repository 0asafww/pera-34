import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_TICKER, imgProps } from '../data';

gsap.registerPlugin(ScrollTrigger);

type Props = {
  ready: boolean;
  onExplore: (id: string) => void;
};

export default function Hero({ ready, onExplore }: Props) {
  const root = useRef<HTMLElement>(null);
  const heroImage = imgProps('hero', '100vw', 1600);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      el.style.setProperty('--my', `${event.clientY - rect.top}px`);
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    return () => el.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      ScrollTrigger.refresh();
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      tl.fromTo('.hero__bg img', { scale: 1.2 }, { scale: 1.03, duration: 2.6, ease: 'power3.out' }, 0)
        .fromTo('.hero__ghost', { autoAlpha: 0, scale: 1.07 }, { autoAlpha: 1, scale: 1, duration: 1.5 }, 0.1)
        .fromTo(
          '.hero__line-inner',
          { yPercent: 118, rotate: 3 },
          { yPercent: 0, rotate: 0, duration: 1.25, stagger: 0.1 },
          0.25,
        )
        .fromTo('.hero__num', { autoAlpha: 0, x: 70 }, { autoAlpha: 1, x: 0, duration: 1.25 }, 0.5)
        .fromTo('.hero__wash', { autoAlpha: 0.25 }, { autoAlpha: 1, duration: 1.6, ease: 'power2.out' }, 0.2)
        .fromTo(
          '.hero__eyebrow, .hero__sub, .hero__cta, .hero__meta, .hero__scroll',
          { autoAlpha: 0, y: 26 },
          { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08 },
          0.7,
        )
        .fromTo('.hero__ticker', { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'power3.out' }, 0.45);

      gsap.to('.hero__bg img', {
        yPercent: 9,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to('.hero__content', {
        yPercent: -14,
        autoAlpha: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to('.hero__ghost', {
        yPercent: -22,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
    }, root);

    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => {
      window.clearTimeout(refresh);
      ctx.revert();
    };
  }, [ready]);

  return (
    <section id="ust" className="hero" ref={root} aria-label="Pera 34 — Gece Vardiyası">
      <div className="hero__bg">
        <img
          {...heroImage}
          alt="Karanlık salonda bir ışık huzmesine doğru smaç yapan basketbolcu"
          width={1600}
          height={1067}
          fetchPriority="high"
          decoding="async"
        />
      </div>
      <div className="hero__wash" aria-hidden="true" />
      <div className="hero__spot" aria-hidden="true" />
      <div className="hero__ghost" aria-hidden="true">
        Pera
      </div>
      <div className="hero__num" aria-hidden="true">
        34
      </div>

      <div className="hero__inner">
        <div className="hero__content">
          <p className="hero__eyebrow">
            <span className="hero__dot" aria-hidden="true" />
            Pera Basketbol Kulübü
            <span className="hero__slash">/</span>
            Beyoğlu, İstanbul
          </p>
          <h1 className="hero__title" aria-label="Gece Vardiyası">
            <span className="hero__line-mask">
              <span className="hero__line-inner">Gece</span>
            </span>
            <span className="hero__line-mask">
              <span className="hero__line-inner">
                Vardiya<span className="hero__lime">sı</span>
              </span>
            </span>
          </h1>
        </div>

        <div className="hero__aside">
          <p className="hero__sub">
            1968’den beri aynı salonda, aynı inatla. Siyah formayı giyiyoruz; şehrin ritmiyle
            oynuyoruz.
          </p>
          <div className="hero__cta">
            <button type="button" className="text-link text-link--lime" onClick={() => onExplore('takvim')}>
              Sıradaki maç <span aria-hidden="true">↗</span>
            </button>
            <button type="button" className="text-link" onClick={() => onExplore('takim')}>
              Takımı tanı <span aria-hidden="true">→</span>
            </button>
          </div>
          <p className="hero__meta">
            <span>Haliç Arena</span>
            <span>Sezon 26/27</span>
          </p>
        </div>
      </div>

      <div className="hero__scroll" aria-hidden="true">
        <span>Kaydır</span>
        <i />
      </div>

      <div className="hero__ticker" aria-hidden="true">
        <div className="ticker__track">
          {[0, 1].map((dup) => (
            <div className="ticker__group" key={dup}>
              {HERO_TICKER.map((text) => (
                <span key={`${text}-${dup}`}>
                  {text}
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
