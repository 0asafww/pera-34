import { useEffect, useState, type FormEvent } from 'react';
import { ACADEMY_GROUPS, BASE_URL, imgProps } from '../data';
import { CLUB, isDemo } from '../config';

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

type FormState = 'idle' | 'sending' | 'sent' | 'error' | 'unavailable';

type JoinFormProps = {
  id: string;
  title: string;
  lead: string;
  endpoint: string;
  fields: { name: string; label: string; type?: string; required?: boolean; options?: string[]; placeholder?: string }[];
  submitLabel: string;
};

function JoinForm({ id, title, lead, endpoint, fields, submitLabel }: JoinFormProps) {
  const [status, setStatus] = useState<FormState>('idle');

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // No endpoint configured: never fake a successful send and never store the data.
    if (!endpoint) {
      setStatus('unavailable');
      return;
    }
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    setStatus('sending');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, form: id, sentAt: new Date().toISOString() }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  return (
    <form className="join-form" onSubmit={onSubmit} aria-labelledby={`${id}-title`} noValidate={false}>
      <h3 id={`${id}-title`}>{title}</h3>
      <p className="join-form__lead">{lead}</p>
      <div className="join-form__fields">
        {fields.map((field) => (
          <label key={field.name} className="join-field">
            <span>{field.label}</span>
            {field.options ? (
              <select name={field.name} required={field.required}>
                {field.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : field.name === 'message' ? (
              <textarea name={field.name} rows={3} required={field.required} placeholder={field.placeholder} />
            ) : (
              <input
                name={field.name}
                type={field.type ?? 'text'}
                required={field.required}
                placeholder={field.placeholder}
                autoComplete={field.type === 'email' ? 'email' : 'off'}
              />
            )}
          </label>
        ))}
      </div>
      <button type="submit" className="join-form__submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Gönderiliyor…' : submitLabel}
      </button>
      <div className="join-form__status" role="status" aria-live="polite">
        {status === 'unavailable' && (
          <p className="is-demo">
            <strong>Form gönderilmedi.</strong> Çevrimiçi başvuru servisi henüz bağlanmadı
            (<code>src/config.ts → forms</code>). Hiçbir bilgi kaydedilmedi veya gönderilmedi.
          </p>
        )}
        {status === 'sent' && <p className="is-ok">Başvurunuz alındı. Kulüp ekibi size dönüş yapacak.</p>}
        {status === 'error' && (
          <p className="is-error">Gönderim başarısız oldu. Lütfen daha sonra tekrar deneyin veya kulüple doğrudan iletişime geçin.</p>
        )}
      </div>
    </form>
  );
}

export default function Contact({ onTop }: Props) {
  const [clock, setClock] = useState(formatIstanbulTime);
  const demo = isDemo();
  const socials = Object.entries(CLUB.social).filter(([, url]) => Boolean(url));
  const socialLabels: Record<string, string> = { instagram: 'Instagram', x: 'X', youtube: 'YouTube' };

  useEffect(() => {
    const timer = window.setInterval(() => setClock(formatIstanbulTime()), 20000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section id="iletisim" className="contact section-dark" aria-labelledby="contact-title">
      <div className="scene-wipe scene-wipe--lime" data-wipe aria-hidden="true" />
      <div className="contact__inner">
        <header className="contact__head">
          <span className="sec-label" data-reveal>
            <i>09</i> İletişim
          </span>
          <p data-reveal>
            {CLUB.arena.name} — {CLUB.district} / {CLUB.city}
          </p>
        </header>

        <div className="contact__hero">
          <h2 id="contact-title" className="contact__title" data-kinetic>
            <span>Sen de</span>
            <span>
              <em>gel.</em>
            </span>
          </h2>

          <div className="contact__side" data-reveal>
            <p>
              Bir maça gel, tribünde yerini al. Ya da sadece merhaba de; kapımız alt tribünün kapısı
              kadar açık.
            </p>
            {CLUB.contact.general ? (
              <a className="contact__mail" href={`mailto:${CLUB.contact.general}`}>
                {CLUB.contact.general} <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span className="contact__mail contact__mail--demo" aria-disabled="true">
                İletişim bilgisi henüz eklenmedi
              </span>
            )}
          </div>
        </div>

        <div className="contact__grid">
          <div className="contact__col" data-reveal>
            <h3>Bilet</h3>
            {CLUB.contact.tickets ? (
              <p>
                <a href={`mailto:${CLUB.contact.tickets}`}>{CLUB.contact.tickets}</a>
              </p>
            ) : (
              <p className="contact__demo">Bilet iletişimi yapılandırılmadı.</p>
            )}
            <p>Gişe: Maç günleri 16.00—20.00</p>
          </div>
          <div className="contact__col" data-reveal>
            <h3>Basın</h3>
            {CLUB.contact.press ? (
              <p>
                <a href={`mailto:${CLUB.contact.press}`}>{CLUB.contact.press}</a>
              </p>
            ) : (
              <p className="contact__demo">Basın ilişkileri bilgisi eklenmedi.</p>
            )}
            {CLUB.contact.phone && <p>{CLUB.contact.phone}</p>}
          </div>
          <div className="contact__col" data-reveal>
            <h3>Adres</h3>
            <p>
              {CLUB.arena.name}
              {CLUB.arena.address && (
                <>
                  , {CLUB.arena.address}
                  <br />
                </>
              )}
              {CLUB.arena.address ? ' ' : ''}
              {CLUB.district} / {CLUB.city}
            </p>
            <p>Kapasite: {CLUB.arena.capacity.toLocaleString('tr-TR')}</p>
          </div>
          <div className="contact__col" data-reveal>
            <h3>Takip</h3>
            {socials.length > 0 ? (
              <p className="contact__socials">
                {socials.map(([key, url]) => (
                  <a key={key} href={url} target="_blank" rel="noreferrer">
                    {socialLabels[key] ?? key} ↗
                  </a>
                ))}
              </p>
            ) : (
              <p className="contact__demo">Sosyal medya hesapları henüz bağlanmadı.</p>
            )}
            <p>#GeceVardiyası</p>
          </div>
        </div>

        <div className="academy" id="katil">
          <header className="academy__head" data-reveal>
            <span className="sec-label">
              <i>10</i> Kulübe katıl
            </span>
            <h3 className="academy__title" data-kinetic>
              Saha içi, <em>saha dışı.</em>
            </h3>
            <p>
              Altyapı, basketbol okulu, sponsorluk ve deneme antrenmanı. Aşağıdaki formlar gerçek
              bir başvuru servisine hazır; servis bağlanana kadar hiçbir veri gönderilmez veya
              saklanmaz.
            </p>
          </header>

          <div className="academy__grid">
            <div className="academy__intro">
              <figure className="academy__figure" data-mask data-reveal>
                <img
                  {...imgProps('hands-ball', '(min-width: 1024px) 26vw, 100vw')}
                  alt="Antrenmanda topu iki eliyle kontrol eden genç oyuncu"
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>Pera 34 Basketbol Okulu / Haliç Arena</figcaption>
              </figure>
              <ul className="academy__groups">
                {ACADEMY_GROUPS.map((group) => (
                  <li key={group.age}>
                    <span>{group.age}</span>
                    <strong>{group.name}</strong>
                    <p>{group.note}</p>
                  </li>
                ))}
              </ul>
            </div>

            <JoinForm
              id="trial"
              title="Deneme antrenmanı başvurusu"
              lead="Yaş grubuna uygun bir antrenmana katıl, hocayla tanış."
              endpoint={CLUB.forms.trialEndpoint}
              submitLabel="Başvuruyu gönder"
              fields={[
                { name: 'name', label: 'Ad Soyad', required: true, placeholder: 'Adınız' },
                { name: 'age', label: 'Yaş', type: 'number', required: true, placeholder: '14' },
                {
                  name: 'group',
                  label: 'Grup',
                  required: true,
                  options: ACADEMY_GROUPS.map((g) => `${g.age} · ${g.name}`),
                },
                { name: 'email', label: 'E-posta', type: 'email', required: true, placeholder: 'ornek@eposta.com' },
                { name: 'message', label: 'Kısa not (isteğe bağlı)', placeholder: 'Daha önce oynadığın takımlar…' },
              ]}
            />

            <JoinForm
              id="sponsor"
              title="Sponsorluk ve iş ortaklığı"
              lead="Markanı Kuzey Tribünü’ne taşı; birlikte görüşmeyi planla."
              endpoint={CLUB.forms.sponsorEndpoint}
              submitLabel="Görüşme talebi gönder"
              fields={[
                { name: 'company', label: 'Kurum', required: true, placeholder: 'Kurum adı' },
                { name: 'name', label: 'Yetkili', required: true, placeholder: 'Ad Soyad' },
                { name: 'email', label: 'E-posta', type: 'email', required: true, placeholder: 'ornek@kurum.com' },
                { name: 'message', label: 'Görüşme notu', placeholder: 'İlgilendiğiniz iş birliği alanı…' },
              ]}
            />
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
            {demo
              ? 'Demo modu: kulüp, oyuncular, skorlar, kupalar ve iletişim bilgileri bu tasarım konsepti için kurgulanmıştır. Gerçek veriler src/config.ts dosyasına eklenir.'
              : 'Kulüp bilgileri src/config.ts dosyasından yönetilir.'}
          </span>
          <span className="footer__right">
            <a href={`${BASE_URL}images/credits.json`} target="_blank" rel="noreferrer">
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
