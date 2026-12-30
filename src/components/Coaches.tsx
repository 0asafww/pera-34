import { STAFF, imgProps } from '../data';

export default function Coaches() {
  return (
    <section id="bench" className="coaches section-bone" aria-labelledby="coaches-title">
      <div className="scene-wipe scene-wipe--ink" data-wipe aria-hidden="true" />
      <header className="coaches__head">
        <span className="sec-label sec-label--dark" data-reveal>
          <i>03</i> Bench
        </span>
        <p className="coaches__meta" data-reveal>
          Bench / Teknik ekip / 2026-27
        </p>
      </header>

      <div className="coaches__grid">
        <figure className="coaches__portrait" data-reveal>
          <div className="coaches__portrait-frame" data-mask>
            <img
              {...imgProps('coach', '(min-width: 1024px) 38vw, 92vw')}
              alt="Başantrenör Cemal Erdem’in maç kenarında takımını yönetirken çekilmiş portresi"
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption>
            <span>Başantrenör</span>
            <strong>Cemal Erdem</strong>
          </figcaption>

          <svg className="coaches__play" viewBox="0 0 320 260" aria-hidden="true">
            <defs>
              <marker id="coachArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 10 5 0 10z" fill="#C8FF36" />
              </marker>
            </defs>
            <path d="M22 222 C84 190 104 114 194 72" fill="none" stroke="#C8FF36" strokeWidth="2.4" strokeDasharray="7 7" markerEnd="url(#coachArrow)" />
            <path d="M292 232 C252 176 228 142 208 92" fill="none" stroke="#C8FF36" strokeWidth="2.4" markerEnd="url(#coachArrow)" />
            <circle cx="198" cy="72" r="13" fill="none" stroke="#C8FF36" strokeWidth="2.4" />
            <path d="M66 82 86 102 M86 82 66 102" stroke="#C8FF36" strokeWidth="2.4" />
            <path d="M232 182 250 200 M250 182 232 200" stroke="#C8FF36" strokeWidth="2.4" />
            <circle cx="128" cy="166" r="5" fill="#C8FF36" />
            <path d="M20 236 H300" stroke="rgba(8,8,8,.35)" strokeWidth="1.5" />
          </svg>
        </figure>

        <div className="coaches__copy">
          <h2 id="coaches-title" className="coaches__title" data-reveal data-kinetic>
            Savunma bir istek değil, <em>bir alışkanlıktır.</em>
          </h2>

          <div className="coaches__text" data-reveal>
            <p>
              Cemal Erdem 2005’ten beri bench’te. Pera 34’te oyuncu olarak başladı, kaptan oldu,
              sonra takımın başına geçti. Onun basketbolu gürültülü değil: bir adım erken gelen
              yardım, bir saniye geç gelen şut, doğru anda susan bir bench.
            </p>
            <p>
              “Rakibi değil, kendi alışkanlığımızı yeniyoruz” diyor. Bu sezon takımın hedefi lig
              tablosundan önce, her maçın son iki dakikasında aynı yüzü göstermek.
            </p>
          </div>

          <div className="coaches__mini" data-reveal>
            <figure>
              <img
                {...imgProps('coach-huddle', '(min-width: 1024px) 23vw, 100vw')}
                alt="Antrenörün bench molasında oyunculara talimat verdiği an"
                loading="lazy"
                decoding="async"
              />
              <figcaption>Bench, 4. çeyrek. 40 saniye.</figcaption>
            </figure>
            <div className="coaches__quote">
              <span aria-hidden="true">“</span>
              <p>Bana skoru sormayın. Bana son iki dakikada kimin gözünün korkmadığını söyleyin.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="coaches__staff">
        <div className="coaches__staff-head" data-reveal>
          <span>Teknik ekip</span>
          <span>{String(STAFF.length).padStart(2, '0')} kişi / tek bench</span>
        </div>
        {STAFF.map((member, index) => (
          <div className="staff-row" key={member.name} data-reveal>
            <span className="staff-no">{String(index + 1).padStart(2, '0')}</span>
            <span className="staff-role">{member.role}</span>
            <strong>{member.name}</strong>
            <span className="staff-note">{member.note}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
