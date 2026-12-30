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
import { GALLERY, SECTIONS } from './data';
import type { NewsItem } from './data';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hikaye');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [article, setArticle] = useState<NewsItem | null>(null);

  const lenisRef = useRef<Lenis | null>(null);
  const siteRef = useRef<HTMLDivElement>(null);

  const handleLoaded = useCallback(() => setLoading(false), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const closeArticle = useCallback(() => setArticle(null), []);
  const openArticle = useCallback((item: NewsItem) => setArticle(item), []);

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
    const overlayOpen = menuOpen || lightboxIndex !== null || article !== null;
    const locked = loading || overlayOpen;

    if (lenis) {
      if (locked) lenis.stop();
      else lenis.start();
    }
    document.documentElement.classList.toggle('overlay-open', overlayOpen && !lenis);
  }, [loading, menuOpen, lightboxIndex, article]);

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
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset, behavior: reduce ? 'auto' : 'smooth' });
    };

    window.addEventListener('pera:scroll-to', onScrollRequest);
    return () => window.removeEventListener('pera:scroll-to', onScrollRequest);
  }, []);

  // One-shot scroll reveals for editorial blocks outside pinned sections
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      items.forEach((item) => {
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

      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          siteRef.current?.style.setProperty('--progress', self.progress.toFixed(4));
        },
      });
    }, siteRef);

    return () => ctx.revert();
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

      <header className="topbar" aria-label="Site başlığı">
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

      <main id="icerik">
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
