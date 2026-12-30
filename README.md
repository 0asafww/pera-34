# PERA 34 — Gece Vardiyası

Pera Basketbol Kulübü için sinematik, 3D destekli ve tamamen kurgusal bir dijital deneyim.
**Demo / tasarım konsepti:** kulüp, oyuncular, skorlar, kupalar ve iletişim bilgileri gerçek değildir.
Gerçek kulüp verileri `src/config.ts` içinde tek yerden yönetilir.

- GitHub: https://github.com/0asafww/pera-34
- Freebuff Sites önizleme: https://basketbol-kulubu-icin-s-radan-3ayqe7-preview.freebuff.site
- GitHub Pages: `.github/workflows/deploy-pages.yml` hazır (Pages kaynağı "GitHub Actions" seçilince yayına girer)

## Neler var?

| Bölüm | Deneyim |
| --- | --- |
| Hero | Sessiz sinematik döngü video (WebM/MP4 + poster), gerçek zamanlı Three.js/PBR basketbol topu (prosedürel deri dokusu, gölge, ışık, mouse + scroll kamerası), dev tipografi, lime spotlight, ticker |
| 01 Hikâye | Masaüstünde sabitlenmiş yatay anlatım (≥1024px), mobil/az hareket modunda dikey panel |
| 02 Takım | 8 oyuncu; seçimde büyük fotoğraf, hayalet forma numarası, biyografi ve istatistik barları animasyonla değişir |
| 03 Bench | Teknik ekip, taktik tahta, fotoğraf maskesi |
| 04 Takvim | `Europe/Istanbul` saatine göre ISO tarihten üretilen etiketler, dinamik sıradaki maç, canlı/bitmiş/yaklaşan durumları, geri sayım yalnızca gelecek maçta, boş durum |
| 05 Sonuçlar | Skor tahtası, çeyrek toplamları, form durumu |
| 06 Haberler | Gazete düzeni, animasyonlu makale modalı (odak tuzağı, Escape, klavye) |
| 07 Kareler | Asimetrik galeri, pointer eğimli derinlik, lightbox (ok tuşları, kaydırma, fotoğraf künyesi + kaynak) |
| 08 Kupalar | Dev tipografi, demo etiketi, scroll ile dolan zaman çizelgesi |
| 09 İletişim | Demo-güvenli iletişim alanları + "Kulübe katıl" (akademi grupları, deneme başvurusu, sponsorluk formu) |
| Menü | Tam ekran sahne geçişi, klavye navigasyonu, odak tuzağı, önizleme görseli |

## Teknoloji

- **Vite 8 + React 19 + TypeScript** (strict)
- **GSAP 3 + ScrollTrigger** — sahne perdesi geçişleri (`clip-path`), görsel maske açılışları, kinetik başlıklar, parallax, zaman çizelgesi; hepsi tek `gsap.context` içinde ve cleanup ile geri alınır
- **Lenis** — yumuşak scroll (az hareket modunda kapalı, modallarda kilitlenir)
- **Three.js 0.188** — hero 3D top; React Three Fiber kullanılmadı (tek sahne için daha küçük paket, tam kontrol). Harici model/doku indirilmedi; topun rengi, kabartması ve pürüzlülüğü çalışma anında canvas ile üretilir (lisans riski yok, ekstra indirme yok)
- **Fontsource** — Big Shoulders Display, Instrument Serif, Space Grotesk (yerel, harici istek yok)
- **Vitest** — veri tutarlılığı, takvim/geri sayım ve SEO testleri

## Komutlar

```bash
npm ci                 # bağımlılıkları kur
npm run dev            # http://localhost:3000
npm run build          # tsc --noEmit && vite build  → dist/
npm run build:pages    # alt dizin yayını: VITE_BASE=/pera-34/ npm run build:pages
npm test               # vitest (36 test)
npm run preview        # dist/ önizleme (4173)
```

## Gerçek kulüp bilgileri ve demo modu (`src/config.ts`)

```ts
export const CLUB = {
  demo: true,                 // false yapınca noindex kalkar, canonical/OG üretilir
  siteUrl: '',                // örn. "https://pera34.com" (sonunda / yok)
  contact: { general: '', tickets: '', press: '', phone: '' },
  ticketsUrl: '',             // harici bilet satın alma adresi
  social: { instagram: '', x: '', youtube: '' },
  forms: { trialEndpoint: '', sponsorEndpoint: '' }, // JSON POST kabul eden uçlar
  arena: { name: 'Haliç Arena', capacity: 5400, address: '' },
};
```

Davranış:

- `demo: true` veya `siteUrl` boşken: `<meta name="robots" content="noindex,nofollow">`, `robots.txt` → `Disallow: /`, canonical / `og:url` / `og:image` üretilmez, JSON-LD'de sahte telefon/adres/e-posta yer almaz.
- E-posta, telefon, sosyal hesap, bilet linki yalnızca gerçek değer girilince görünür; girilmezse pasif "henüz eklenmedi / bağlanmadı" notu çıkar. Sahte `mailto:` veya sahte bilet satın alma yoktur.
- Formlar: uç tanımlı değilse gönderilmez, hiçbir veri saklanmaz; ekranda "Form gönderilmedi" mesajı görünür. Uç tanımlandığında form JSON POST yapar ve sonucu gösterir.
- `siteUrl` dolu ve `demo: false` iken: canonical, OG/Twitter görseli ve URL'si, JSON-LD `url`/`email`/`address` alanları ve `index,follow` otomatik üretilir.

## Yayınlama (alt dizin / GitHub Pages)

- Tüm görsel, video, font ve favicon yolları Vite base'ine göre üretilir (`import.meta.env.BASE_URL`, `BASE_URL` sabiti, `__BASE__` token'ı). `src/data.ts` içindeki `imgUrl` ve `MEDIA` bu yolu kullanır; `noise.png` kaynak dosyadan import edilir.
- `vite.config.ts` build sonunda `404.html` (SPA derin link yedeği), `.nojekyll` ve `robots.txt` üretir.
- GitHub Actions (`deploy-pages.yml`) `VITE_BASE=/<repo-adı>/` ile derler, testleri çalıştırır ve Pages'e yükler. Özel alan adı için repo Settings → Pages → Custom domain girilir ve `src/config.ts` içindeki `siteUrl` güncellenir.
- Freebuff Sites önizlemesi kök `/` base'i ile yayınlanır.

## Veri tutarlılığı

`src/lib/validate.ts` şunları denetler (geliştirme modunda konsola raporlar, `npm test` içinde test edilir):

- çeyrek skorlarının toplamı maç sonucuna eşit mi, galibiyet/mağlubiyet skorla uyumlu mu,
- haberdeki her skor (`70-67`, `70-76`, `96-91` …) bağlı maçın çeyrek/oyun içi skorlarından biri mi,
- takvim etiketleri (gün, ay, hafta günü, saat) ISO tarih ve `Europe/Istanbul` ile aynı mı,
- forma numaraları tekil mi, istatistikler ve biyografiler dolu ve makul mü,
- kupa sayıları yıl listesiyle uyumlu mu.

Galata United makalesi artık `RESULTS[0].quarters` verisinden türetilir: üçüncü çeyrek **70-67**, dördüncü çeyrek başı **70-76**, final **96-91**.

## Klavye ve erişilebilirlik

- Menü, haber modalı ve lightbox: ilk odak, Tab tuzağı, Escape ile kapatma, kapanışta odak iadesi, arka plan `inert` + scroll kilidi, `role="dialog"`, `aria-modal`.
- Lightbox: ←/→ tuşları, mobil kaydırma, fotoğrafçı + Unsplash kaynağı.
- Görünür `:focus-visible` stilleri; `prefers-reduced-motion: reduce` tüm sinematik hareketleri, videoyu, 3D sahneyi, imleci ve perde geçişlerini kapatır; içerik statik kalır.
- WebGL yoksa veya veri tasarrufu açıksa 3D sahne hiç yüklenmez; hero fotoğrafı/videosu fallback olur.

## Görsel ve video kaynakları

- Fotoğraflar: 24 Unsplash fotoğrafı, 49 WebP türevi → `IMAGE_CREDITS.md`, `public/images/credits.json` (fotoğrafçı, lisans, orijinal çözünürlük, kaynak URL). Hero için 960/1600/2400 px srcset öncelikli yüklenir.
- Video: Mixkit "Talented basketball player dunking" (ID 44454), Mixkit Stock Video Free License → ayrıntılar, renk düzenlemesi ve çıktılar `VIDEO_CREDITS.md` içinde. Video dosyaları 132–468 KB arasındadır.
- 4K dosya ziyaretçiye gönderilmez; her görselin gerçek indirilen genişlikleri `IMG_WIDTHS` içinde listelenir.

## Klasör yapısı

```
src/
  config.ts            merkezî kulüp ayarları (demo, iletişim, formlar, siteUrl)
  seo.ts               canonical/OG/JSON-LD/robots üretimi (build + test)
  data.ts              oyuncular, fikstür (ISO'dan türetilir), sonuçlar, haberler, galeri, kupalar
  lib/
    schedule.ts        Europe/Istanbul tarih biçimi, maç fazları, sıradaki maç, geri sayım
    matches.ts         çeyrek toplamı yardımcıları
    validate.ts        veri doğrulama kuralları
    split.ts           kinetik başlık için kelime bölme/geri alma
    useFocusTrap.ts    modal erişilebilirlik kancası
    __tests__/         vitest testleri
  components/          Hero, BasketballScene, Story, Roster, Coaches, Schedule, Results,
                       News, Gallery, Honors, Contact, MenuOverlay, Overlays, Cursor, Preloader
  styles.css           mevcut tasarım sistemi
  upgrade.css          yeni video/3D, perde, kinetik, form, zaman çizelgesi stilleri
public/
  images/              WebP dosyaları + credits.json
  media/               hero video + poster
.github/workflows/deploy-pages.yml
```

## Doğrulama

- `npx tsc --noEmit`: 0 hata
- `npm test`: 3 dosya, 36 test geçer
- `npm run build`: başarılı; three ayrı lazy chunk (`BasketballScene`), ana JS ~300 KB (gzip ~93 KB)
- Alt dizin derlemesi: `VITE_BASE=/pera-34/ npm run build:pages`
- Tarayıcı kontrolleri (Chromium, dev sunucu): 1440×900 ve 390×844; video oynuyor (masaüstü `hero-loop.webm`, mobil `hero-loop-m.webm`), 3D canvas çiziliyor, menü/modal/lightbox odak davranışları, mobil oyuncu otomatik kaydırma, formun gönderilmediği mesajı, az hareket modu, WebGL kapalı fallback, 34 görselin tamamı yüklendi, yatay taşma yok, konsol hatası yok.
- Ekran görüntüleri: `shots/upgrade/` (depoya dahil değil).

## Notlar / sınırlar

- Gerçek kulüp verisi, bilet sağlayıcısı, form uçları, sosyal hesaplar ve alan adı yoktur; `src/config.ts` doldurulana kadar ilgili öğeler pasif kalır.
- Kupa, oyuncu, fikstür, haber ve sonuç verileri demodur; arayüz bunu açıkça belirtir.
- 3D top harici bir GLB değil, kodla üretilmiştir; bu sayede ek indirme ve model lisansı yoktur.
