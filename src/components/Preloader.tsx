import { useEffect, useRef } from 'react';
import gsap from 'gsap';

type Props = {
  onDone: () => void;
};

export default function Preloader({ onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      onDone();
      return;
    }

    const ctx = gsap.context(() => {
      const counter = { value: 0 };
      const tl = gsap.timeline({ onComplete: onDone });

      tl.to(
        counter,
        {
          value: 100,
          duration: 1.2,
          ease: 'power2.inOut',
          onUpdate: () => {
            if (num.current) {
              num.current.textContent = String(Math.round(counter.value)).padStart(3, '0');
            }
          },
        },
        0,
      )
        .fromTo(
          '.preloader__mask > span',
          { yPercent: 112 },
          { yPercent: 0, duration: 0.85, stagger: 0.06, ease: 'power4.out' },
          0.08,
        )
        .fromTo('.preloader__bar i', { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'power2.inOut' }, 0)
        .fromTo('.preloader__top, .preloader__bottom', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 0.1)
        .to('.preloader__content', { yPercent: -36, autoAlpha: 0, duration: 0.42, ease: 'power2.in' }, '+=0.12')
        .to(
          root.current,
          { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.82, ease: 'power4.inOut' },
          '<0.06',
        )
        .set(root.current, { display: 'none' });
    }, root);

    return () => ctx.revert();
  }, [onDone]);

  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <div className="preloader__content">
        <div className="preloader__top">
          <span>Pera Basketbol Kulübü</span>
          <span>Beyoğlu — 1968</span>
        </div>

        <div className="preloader__word" aria-hidden="true">
          <span className="preloader__mask">
            <span>Gece</span>
          </span>
          <span className="preloader__mask">
            <span>
              Vardiya<span className="preloader__lime">sı</span>
            </span>
          </span>
        </div>

        <div className="preloader__bottom">
          <span className="preloader__label">Salon açılıyor</span>
          <span className="preloader__num" ref={num}>
            000
          </span>
        </div>
        <div className="preloader__bar">
          <i />
        </div>
      </div>
    </div>
  );
}
