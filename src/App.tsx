import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import Preloader from './components/Preloader';
import Cursor from './components/Cursor';
import Hero from './components/Hero';
import Story from './components/Story';
import Roster from './components/Roster';
import Coaches from './components/Coaches';
import Schedule from './components/Schedule';
import Results from './components/Results';
import News from './components/News';
import Gallery from './components/Gallery';
import Honors from './components/Honors';
import Contact from './components/Contact';
import MenuOverlay from './components/MenuOverlay';
import { ArticleModal, Lightbox } from './components/Overlays';
import {
  FEATURED_NEWS,
  FIXTURES,
  GALLERY,
  HONORS,
  PLAYERS,
  RESULTS,
  SECTIONS,
  SECONDARY_NEWS,
} from './data';
import type { NewsItem } from './data';
import { validateAll, errorsOf } from './lib/validate';
import { splitWords, unsplitWords } from './lib/split';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hikaye');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [article, setArticle] = useState<NewsItem | null>(null);

  const lenisRef = useRef<Lenis | null>(null);
  const siteRef = useRef<HTMLDivElement>(null);

  const overlayOpen = menuOpen || lightboxIndex !== null || article !== null;

  const handleLoaded = useCallback(() => setLoading(false), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const closeArticle = useCallback(() => setArticle(null), []);
  const openArticle = useCallback((item: NewsItem) => setArticle(item), []);

  // Development-time data guard: quarter sums, score/news consistency, fixture labels.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const issues = validateAll({
      fixtures: FIXTURES,
      results: RESULTS,
      news: [FEATURED_NEWS, ...SECONDARY_NEWS],
      players: PLAYERS,
      honors: HONORS,
    });
    if (issues.length) {
      const errors = errorsOf(issues);
      console[errors.length ? 'error' : 'warn']('[PERA 34 veri doğrulama]', issues);
    } else {
      console.info('[PERA 34 veri doğrulama] Tüm maç, skor, haber ve kadro verileri tutarlı.');
    }
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(`#${id}`, { offset: 0, duration: 1.25 });
      return;
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }, []);

  const handleMenuNavigate = useCallback(
    (id: string) => {
      setMenuOpen(false);
      window.setTimeout(() => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (lenisRef.current) {
          lenisRef.current.scrollTo(`#${id}`, { offset: 0, duration: 1.25 });
        } else {
          document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        }
      }, 460);
    },
    [],
  );

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.6 });
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const prevImage = useCallback(() => {
    setLightboxIndex((current) =>
      current === null ? null : (current - 1 + GALLERY.length) % GALLERY.length,
    );
  }, []);

  const nextImage = useCallback(() => {
    setLightboxIndex((current) => (current === null ? null : (current + 1) % GALLERY.length));
  }, []);

  // Smooth scrolling engine
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.92,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.config({ ignoreMobileResize: true });

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause the page while the preloader or an overlay is open
  useEffect(() => {
    const lenis = lenisRef.current;
    const locked = loading || overlayOpen;

    if (lenis) {
      if (locked) lenis.stop();
      else lenis.start();
    }
    document.documentElement.classList.toggle('overlay-open', locked && !lenis);
    document.body.classList.toggle('is-locked', overlayOpen);
    return () => document.body.classList.remove('is-locked');
  }, [loading, overlayOpen]);

  // Let inner components (for example the mobile roster) request a smooth scroll
  useEffect(() => {
    const onScrollRequest = (event: Event) => {
      const detail = (event as CustomEvent<{ target?: string; offset?: number }>).detail;
      if (!detail?.target) return;
      const offset = detail.offset ?? 0;

      if (lenisRef.current) {
        lenisRef.current.scrollTo(detail.target, { offset, duration: 1.1 });
        return;
      }

      const target = document.querySelector<HTMLElement>(detail.target);
      if (!target) return;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY + offset,
        behavior: reduce ? 'auto' : 'smooth',
      });
    };

    window.addEventListener('pera:scroll-to', onScrollRequest);
    return () => window.removeEventListener('pera:scroll-to', onScrollRequest);
  }, []);

  // Scroll-driven art direction: reveals, scene wipes, image masks, kinetic type,
  // parallax depth and the honours timeline. All inside one GSAP context.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const splitRoots: HTMLElement[] = [];
    const ctx = gsap.context(() => {
      // 1. Simple editorial reveals for text blocks.
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((item) => {
        gsap.fromTo(
          item,
          { y: 44, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: { trigger: item, start: 'top 88%', once: true },
            onComplete: () => gsap.set(item, { clearProps: 'transform,opacity,visibility' }),
          },
        );
      });

      // 2. Full-section scene wipes (clip-path curtains between chapters).
      gsap.utils.toArray<HTMLElement>('[data-wipe]').forEach((wipe) => {
        gsap.fromTo(
          wipe,
          { clipPath: 'inset(0% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 100% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: wipe.parentElement,
              start: 'top 98%',
              end: 'top 42%',
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      // 3. Image masking: photos open like a shutter while the image settles.
      gsap.utils.toArray<HTMLElement>('[data-mask]').forEach((mask) => {
        gsap.fromTo(
          mask,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.15,
            ease: 'power4.out',
            scrollTrigger: { trigger: mask, start: 'top 86%', once: true },
            onComplete: () => gsap.set(mask, { clearProps: 'clipPath' }),
          },
        );
        const img = mask.querySelector('img');
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.2 },
            {
              scale: 1,
              duration: 1.6,
              ease: 'power3.out',
              scrollTrigger: { trigger: mask, start: 'top 86%', once: true },
              onComplete: () => gsap.set(img, { clearProps: 'transform' }),
            },
          );
        }
      });

      // 4. Kinetic display typography: words rise into view once.
      gsap.utils.toArray<HTMLElement>('[data-kinetic]').forEach((heading) => {
        const inner = splitWords(heading);
        splitRoots.push(heading);
        if (!inner.length) return;
        gsap.fromTo(
          inner,
          { yPercent: 118, rotate: 2 },
          {
            yPercent: 0,
            rotate: 0,
            duration: 0.95,
            stagger: 0.045,
            ease: 'power4.out',
            scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
            onComplete: () => gsap.set(inner, { clearProps: 'transform' }),
          },
        );
      });

      // 5. Parallax depth layers.
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        const amount = Number(el.dataset.parallax || 0.08);
        gsap.fromTo(
          el,
          { yPercent: amount * 100 },
          {
            yPercent: -amount * 100,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      });

      // 6. Honours timeline: fill line follows scroll, years light up in order.
      const timeline = document.querySelector<HTMLElement>('.honors__track');
      if (timeline) {
        const fill = timeline.querySelector<HTMLElement>('.honors__track-fill');
        if (fill) {
          gsap.fromTo(
            fill,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: { trigger: timeline, start: 'top 78%', end: 'bottom 72%', scrub: 0.4 },
            },
          );
        }
        gsap.utils.toArray<HTMLElement>('[data-year]').forEach((year) => {
          gsap.fromTo(
            year,
            { autoAlpha: 0.18, x: -22 },
            {
              autoAlpha: 1,
              x: 0,
              duration: 0.6,
              ease: 'power2.out',
              scrollTrigger: { trigger: year, start: 'top 86%', once: true },
            },
          );
        });
      }

      // 7. Reading progress on the side rail.
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          siteRef.current?.style.setProperty('--progress', self.progress.toFixed(4));
        },
      });
    }, siteRef);

    return () => {
      ctx.revert();
      splitRoots.forEach(unsplitWords);
    };
  }, []);

  // Highlight the section that currently sits in the middle of the viewport
  useEffect(() => {
    const elements = SECTIONS.map((section) => document.getElementById(section.id)).filter(
      (element): element is HTMLElement => Boolean(element),
    );
    if (!elements.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  // Re-measure once the preloader is gone and the fonts are ready
  useEffect(() => {
    if (loading) return;
    let cancelled = false;
    const refresh = () => {
      if (!cancelled) ScrollTrigger.refresh();
    };
    const timer = window.setTimeout(refresh, 160);
    if (document.fonts?.ready) document.fonts.ready.then(refresh).catch(() => undefined);
    window.addEventListener('load', refresh);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener('load', refresh);
    };
  }, [loading]);

  const current = SECTIONS.find((section) => section.id === activeSection) ?? SECTIONS[0];

  return (
    <div className="site" ref={siteRef}>
      <a className="skip-link" href="#hikaye">
        İçeriğe geç
      </a>

      {loading && <Preloader onDone={handleLoaded} />}
      <Cursor />

      <header className="topbar" aria-label="Site başlığı" inert={overlayOpen || loading}>
        <button type="button" className="topbar__logo" onClick={scrollToTop} aria-label="PERA 34 — sayfa başına dön">
          <span className="topbar__mark">
            P<span>/</span>34
          </span>
          <span className="topbar__name">Pera Basketbol Kulübü</span>
        </button>

        <div className="topbar__right">
          <span className="topbar__live">
            <i aria-hidden="true" />
            Gece Vardiyası — 26/27
          </span>
          <button
            type="button"
            className="topbar__menu"
            onClick={() => setMenuOpen(true)}
            aria-label="Menüyü aç"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
          >
            <span className="topbar__menu-lines" aria-hidden="true">
              <i />
              <i />
            </span>
            Menü
          </button>
        </div>
      </header>

      <aside className="rail" aria-hidden="true">
        <span className="rail__label">
          {current.no} / {current.label}
        </span>
        <span className="rail__track">
          <i className="rail__fill" />
        </span>
      </aside>

      <main id="icerik" inert={overlayOpen || loading}>
        <Hero ready={!loading} onExplore={scrollToSection} />
        <Story />
        <Roster />
        <Coaches />
        <Schedule />
        <Results />
        <News onOpenArticle={openArticle} />
        <Gallery onOpen={setLightboxIndex} />
        <Honors />
        <Contact onTop={scrollToTop} />
      </main>

      <MenuOverlay open={menuOpen} onClose={closeMenu} onNavigate={handleMenuNavigate} activeId={activeSection} />
      <Lightbox index={lightboxIndex} onClose={closeLightbox} onPrev={prevImage} onNext={nextImage} />
      <ArticleModal item={article} onClose={closeArticle} />

      <div className="grain" aria-hidden="true" />
    </div>
  );
}
