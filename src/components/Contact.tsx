import { useEffect, useState } from 'react';

type Props = {
  onTop: () => void;
};

const formatIstanbulTime = () =>
  new Intl.DateTimeFormat('tr-TR', {
    timeZone: 'Europe/Istanbul',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    hourCycle: 'h23',
  }).format(new Date());

export default function Contact({ onTop }: Props) {
  const [clock, setClock] = useState(formatIstanbulTime);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(formatIstanbulTime()), 20000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section id="iletisim" className="contact section-dark" aria-labelledby="contact-title">
      <div className="contact__inner">
        <header className="contact__head">
          <span className="sec-label" data-reveal>
            <i>09</i> İletişim
          </span>
          <p data-reveal>Haliç Arena — Beyoğlu / İstanbul</p>
        </header>

        <div className="contact__hero">
          <h2 id="contact-title" className="contact__title">
            <span data-reveal>Sen de</span>
            <span data-reveal>
              <em>gel.</em>
            </span>
          </h2>

          <div className="contact__side" data-reveal>
            <p>
              Bir maça gel, tribünde yerini al. Ya da sadece merhaba de; kapımız alt tribünün kapısı
              kadar açık.
            </p>
            <a className="contact__mail" href="mailto:hello@pera34.example">
              hello@pera34.example <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="contact__grid">
          <div className="contact__col" data-reveal>
            <h3>Bilet</h3>
            <p>
              <a href="mailto:bilet@pera34.example">bilet@pera34.example</a>
            </p>
            <p>Gişe: Maç günleri 16.00—20.00</p>
          </div>
          <div className="contact__col" data-reveal>
            <h3>Basın</h3>
            <p>
              <a href="mailto:medya@pera34.example">medya@pera34.example</a>
            </p>
            <p>+90 212 000 34 34</p>
          </div>
          <div className="contact__col" data-reveal>
            <h3>Adres</h3>
            <p>
              Haliç Arena, Kemankeş Mahallesi
              <br />
              Beyoğlu / İstanbul
            </p>
            <p>Kapasite: 5.400</p>
          </div>
          <div className="contact__col" data-reveal>
            <h3>Takip</h3>
            <p className="contact__socials">
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">
                Instagram ↗
              </a>
              <a href="https://x.com/" target="_blank" rel="noreferrer">
                X ↗
              </a>
              <a href="https://www.youtube.com/" target="_blank" rel="noreferrer">
                YouTube ↗
              </a>
            </p>
            <p>@pera34 — #GeceVardiyası</p>
          </div>
        </div>
      </div>

      <footer className="footer">
        <div className="footer__word" aria-hidden="true">
          Pera<span>34</span>
        </div>
        <div className="footer__base">
          <span>© 2026 Pera Basketbol Kulübü</span>
          <span className="footer__note">
            Kulüp, oyuncular, skorlar ve adresler bu tasarım konsepti için kurgulanmıştır.
          </span>
          <span className="footer__right">
            <a href="/images/credits.json" target="_blank" rel="noreferrer">
              Fotoğraf kaynakları
            </a>
            <span className="footer__clock">İST {clock}</span>
            <button type="button" className="footer__top" onClick={onTop}>
              Yukarı <span aria-hidden="true">↑</span>
            </button>
          </span>
        </div>
      </footer>
    </section>
  );
}
