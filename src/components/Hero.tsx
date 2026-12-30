import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_TICKER, MEDIA, imgProps } from '../data';

gsap.registerPlugin(ScrollTrigger);

const BasketballScene = lazy(() => import('./BasketballScene'));

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Props = {
  ready: boolean;
  onExplore: (id: string) => void;
};

const webglAvailable = () => {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    const lose = gl.getExtension('WEBGL_lose_context');
    lose?.loseContext();
    return true;
  } catch {
    return false;
  }
};

export default function Hero({ ready, onExplore }: Props) {
  const root = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoOn, setVideoOn] = useState(false);
  const [mount3d, setMount3d] = useState(false);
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

  // Hero video: only when motion is allowed and the visitor is not on data saver.
  // Mobile devices get the smaller 640x360 encode.
  useEffect(() => {
    if (!ready) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
    const saveData = Boolean(nav.connection?.saveData);
    const slowNetwork = nav.connection?.effectiveType ? /2g/.test(nav.connection.effectiveType) : false;
    if (reduce || saveData || slowNetwork) {
      document.documentElement.classList.remove('has-hero-video');
      return;
    }
    const mobile = window.matchMedia('(max-width: 700px)').matches;
    const src = mobile ? MEDIA.videoMobile : MEDIA.videoDesktop;
    const video = videoRef.current;
    if (!video) return;
    video.poster = mobile ? MEDIA.posterMobile : MEDIA.posterDesktop;
    const add = (s: string, type: string) => {
      const source = document.createElement('source');
      source.src = s;
      source.type = type;
      video.appendChild(source);
    };
    // WebM/VP9 first (smaller), MP4/H.264 fallback.
    add(src.webm, 'video/webm');
    add(src.mp4, 'video/mp4');
    video.load();
    const playPromise = video.play();
    playPromise?.catch(() => undefined);
    document.documentElement.classList.add('has-hero-video');
    return () => {
      video.pause();
      video.removeAttribute('src');
      while (video.firstChild) video.removeChild(video.firstChild);
      document.documentElement.classList.remove('has-hero-video');
    };
  }, [ready]);

  // 3D ball mounts after the intro, never for reduced-motion users, never without WebGL.
  useEffect(() => {
    if (!ready) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !webglAvailable()) {
      root.current?.classList.add('hero--no3d');
      return;
    }
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) {
      root.current?.classList.add('hero--no3d');
      return;
    }
    let cancelled = false;
    const schedule = () => {
      if (cancelled) return;
      setMount3d(true);
    };
    const idle = window.setTimeout(() => {
      const w = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number };
      if (w.requestIdleCallback) w.requestIdleCallback(schedule, { timeout: 1200 });
      else schedule();
    }, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(idle);
    };
  }, [ready]);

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
        .fromTo('.hero__ball', { autoAlpha: 0, scale: 0.86 }, { autoAlpha: 1, scale: 1, duration: 1.4 }, 0.75)
        .fromTo('.hero__wash', { autoAlpha: 0.25 }, { autoAlpha: 1, duration: 1.6, ease: 'power2.out' }, 0.2)
        .fromTo(
          '.hero__eyebrow, .hero__sub, .hero__cta, .hero__meta, .hero__scroll',
          { autoAlpha: 0, y: 26 },
          { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08 },
          0.7,
        )
        .fromTo('.hero__ticker', { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'power3.out' }, 0.45);

      gsap.to('.hero__bg', {
        yPercent: 10,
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
      gsap.to('.hero__ball', {
        yPercent: 18,
        rotate: 4,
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
        <video
          ref={videoRef}
          className={`hero__video${videoOn ? ' is-on' : ''}`}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          onCanPlay={() => setVideoOn(true)}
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

      {mount3d && (
        <div className="hero__stage">
          <SceneBoundary>
            <Suspense fallback={null}>
              <BasketballScene />
            </Suspense>
          </SceneBoundary>
        </div>
      )}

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
