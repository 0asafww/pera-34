import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { imgProps } from '../data';

gsap.registerPlugin(ScrollTrigger);

export default function Story() {
  const root = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const track = trackRef.current;
        const pin = pinRef.current;
        if (!track || !pin) return;

        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: pin,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
          gsap.set(track, { clearProps: 'transform' });
        };
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section id="hikaye" className="story section-dark" ref={root} aria-labelledby="story-title">
      <div className="story__pin" ref={pinRef}>
        <div className="story__track" ref={trackRef}>
          <article className="story__panel story__panel--intro">
            <header className="panel__head">
              <span className="sec-label">
                <i>01</i> Hikâye
              </span>
              <span className="sec-meta">Pera 34 / Kuruluş</span>
            </header>

            <div className="story__intro-grid">
              <div className="story__year" aria-hidden="true">
                19<span>68</span>
              </div>
              <div className="story__intro-copy">
                <h2 id="story-title" className="story__h2">
                  Bir mahalle takımı.
                  <br />
                  <em>Bir şehrin gecesi.</em>
                </h2>
                <p>
                  Pera 34, 1968’de Beyoğlu’nda tek bir pota altında kuruldu. Forması siyahtı; çünkü
                  mahallenin bütün renkleri zaten o avluda asılıydı. O günden beri aynı şeyi
                  yapıyoruz: kalabalığın sesini sahada bir tempoya çeviriyoruz.
                </p>
              </div>
            </div>

            <p className="story__cue" aria-hidden="true">
              Yana kaydır <span>→</span>
            </p>
          </article>

          <article className="story__panel story__panel--quote">
            <header className="panel__head">
              <span className="sec-label">
                <i>01</i> Hikâye
              </span>
              <span className="sec-meta">1968 — 2026</span>
            </header>

            <div className="story__quote-grid">
              <figure className="story__figure story__figure--wide">
                <img
                  {...imgProps('story-bw', '(min-width: 1024px) 42vw, 100vw')}
                  alt="Siyah beyaz maç karesi: iki takımın oyuncuları pota altında mücadele ediyor"
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>Beyoğlu, 1970’lerin sonu. Aynı pota, aynı sessizlik.</figcaption>
              </figure>

              <blockquote className="story__blockquote">
                <p>
                  “Biz kupayı değil, <em>son iki dakikayı</em> seviyoruz.”
                </p>
                <footer>— Kuzey Tribünü, 2024</footer>
              </blockquote>
            </div>
          </article>

          <article className="story__panel story__panel--image">
            <header className="panel__head">
              <span className="sec-label">
                <i>01</i> Hikâye
              </span>
              <span className="sec-meta">Gece vardiyası</span>
            </header>

            <div className="story__sil-grid">
              <figure className="story__figure story__figure--tall">
                <img
                  {...imgProps('story-silhouette', '(min-width: 1024px) 32vw, 100vw')}
                  alt="Karanlık salonda smaç yapan oyuncunun silueti"
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>Işıklar açıldığında geriye tek bir şey kalır: hamle.</figcaption>
              </figure>

              <div className="story__sil-copy">
                <p className="story__kicker">Gece vardiyası</p>
                <h3 className="story__h3">
                  Işıklar <em>açılınca</em> şehir bizim.
                </h3>
                <p>
                  Bizim için basketbol bir gösteri değil, bir vardiya. Kapılar 18.00’de açılır;
                  ısınma, ter, nefes ve son top. 5.400 kişi aynı anda nefesini tuttuğunda Haliç
                  Arena’nın tavanı biraz daha alçalır.
                </p>
                <p>
                  Siyah formayı bu yüzden giyiyoruz. Üzerinde isim yok; çünkü her sezon, o formayı
                  ilk kez giyen bir çocuk için yeniden başlıyor.
                </p>
              </div>
            </div>
          </article>

          <article className="story__panel story__panel--timeline">
            <header className="panel__head">
              <span className="sec-label">
                <i>01</i> Hikâye
              </span>
              <span className="sec-meta">Üç kuşak / tek cümle</span>
            </header>

            <div className="story__tl-grid">
              <div className="story__tl-intro">
                <p className="story__kicker">Rakamlar değil, insanlar</p>
                <h3 className="story__h3">
                  Hâlâ <em>aç.</em>
                </h3>
                <p>
                  Bir avluda başlayan hikâye bugün 5.400 kişilik bir salonda, üç kuşak boyunca aynı
                  cümleyle devam ediyor: Top bizdeyken sabret, top onlardayken nefes alma.
                </p>
              </div>

              <ol className="story__timeline">
                <li>
                  <span className="story__tl-year">1968</span>
                  <div>
                    <strong>İlk pota</strong>
                    <p>Beyoğlu’nda bir avluda, file yerine halattan bir çemberle başladı.</p>
                  </div>
                </li>
                <li>
                  <span className="story__tl-year">1994</span>
                  <div>
                    <strong>Altın sezon</strong>
                    <p>Ligin en genç kadrosu, en yaşlı tribünle buluştu. Şehir kupayı sokaklarda taşıdı.</p>
                  </div>
                </li>
                <li>
                  <span className="story__tl-year">2024</span>
                  <div>
                    <strong>Beşinci yıldız</strong>
                    <p>Haliç Arena’da 5.400 kişi önünde beşinci lig şampiyonluğu. Aynı siyah forma.</p>
                  </div>
                </li>
              </ol>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
