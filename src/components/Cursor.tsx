import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduce || !dot.current || !ring.current) return;

    const root = document.documentElement;
    root.classList.add('has-cursor');

    gsap.set([dot.current, ring.current], { xPercent: -50, yPercent: -50, autoAlpha: 0 });

    const dotX = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power2.out' });
    const dotY = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power2.out' });
    const ringX = gsap.quickTo(ring.current, 'x', { duration: 0.5, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring.current, 'y', { duration: 0.5, ease: 'power3.out' });

    let visible = false;
    let mode: 'idle' | 'hover' | 'label' = 'idle';

    const setMode = (next: 'idle' | 'hover' | 'label', text = '') => {
      if (next === mode) return;
      mode = next;

      if (next === 'label') {
        if (label.current) label.current.textContent = text;
        gsap.to(ring.current, {
          width: 86,
          height: 86,
          backgroundColor: '#C8FF36',
          borderColor: '#C8FF36',
          duration: 0.35,
          ease: 'power3.out',
        });
        gsap.to(label.current, { autoAlpha: 1, duration: 0.2 });
        gsap.to(dot.current, { autoAlpha: 0, duration: 0.2 });
      } else if (next === 'hover') {
        gsap.to(ring.current, {
          width: 54,
          height: 54,
          backgroundColor: 'rgba(200,255,54,0)',
          borderColor: 'rgba(200,255,54,0.95)',
          duration: 0.35,
          ease: 'power3.out',
        });
        gsap.to(label.current, { autoAlpha: 0, duration: 0.15 });
        gsap.to(dot.current, { autoAlpha: 1, duration: 0.2 });
      } else {
        gsap.to(ring.current, {
          width: 34,
          height: 34,
          backgroundColor: 'rgba(200,255,54,0)',
          borderColor: 'rgba(200,255,54,0.6)',
          duration: 0.35,
          ease: 'power3.out',
        });
        gsap.to(label.current, { autoAlpha: 0, duration: 0.15 });
        gsap.to(dot.current, { autoAlpha: 1, duration: 0.2 });
      }
    };

    const onMove = (event: PointerEvent) => {
      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);

      if (!visible) {
        visible = true;
        gsap.to([dot.current, ring.current], { autoAlpha: 1, duration: 0.25, overwrite: 'auto' });
      }

      const target = (event.target as Element | null)?.closest?.('[data-cursor]');
      if (target) {
        const text = target.getAttribute('data-cursor') || 'GÖR';
        setMode('label', text);
        return;
      }

      const interactive = (event.target as Element | null)?.closest?.('a, button, [role="button"]');
      setMode(interactive ? 'hover' : 'idle');
    };

    const onLeave = () => {
      visible = false;
      gsap.to([dot.current, ring.current], { autoAlpha: 0, duration: 0.2, overwrite: 'auto' });
    };

    const onDown = () => gsap.to(ring.current, { scale: 0.72, duration: 0.18, ease: 'power2.out' });
    const onUp = () => gsap.to(ring.current, { scale: 1, duration: 0.35, ease: 'power3.out' });
    const onOverText = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const isText = Boolean(target?.closest?.('p, h1, h2, h3, blockquote, li, .roster__bio, .article-modal__body'));
      const hoveringControl = Boolean(target?.closest?.('a, button, [role="button"], [data-cursor]'));
      root.classList.toggle('cursor-text', isText && !hoveringControl);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointermove', onOverText, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointermove', onOverText);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      root.classList.remove('cursor-text');
      root.classList.remove('has-cursor');
      gsap.killTweensOf([dot.current, ring.current, label.current]);
    };
  }, []);

  return (
    <>
      <div className="cursor-dot" ref={dot} aria-hidden="true" />
      <div className="cursor-ring" ref={ring} aria-hidden="true">
        <span ref={label} />
      </div>
    </>
  );
}
