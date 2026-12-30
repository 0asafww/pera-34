# PERA 34 — Gece Vardiyası

Pera Basketbol Kulübü için kurgusal, sinematik ve deneyim odaklı tek sayfalık web sitesi. Beyoğlu / İstanbul merkezli kulübün hikâyesi, kadrosu, antrenörleri, maç takvimi, sonuçları, haberleri, galerisi ve kupaları her biri farklı bir görsel dille anlatılır.

- **Canlı önizleme:** https://basketbol-kulubu-icin-s-radan-3ayqe7-preview.freebuff.site
- **Tasarım dili:** siyah (`#080808`), kemik beyazı (`#F2EFE6`) ve neon lime (`#C8FF36`); Big Shoulders Display, Instrument Serif ve Space Grotesk.

> **Not:** Kulüp, oyuncular, skorlar, adresler ve `.example` uzantılı e-postalar bu tasarım konsepti için kurgulanmıştır. Fotoğraflar atmosfer amaçlı stok karelerdir.

## Teknolojiler

- [Vite 8](https://vite.dev/) + [React 19](https://react.dev/) + TypeScript
- [GSAP 3](https://gsap.com/) + ScrollTrigger (sabitlenmiş yatay hikâye, sahne geçişleri, metin ve görsel açılışları)
- [Lenis](https://lenis.darkroom.engineering/) (yumuşak kaydırma)
- Fontsource (fontlar yerel olarak paketlenir; harici font isteği yoktur)
- Bağımlılık olarak üçüncü taraf bir UI, CSS veya ikon kütüphanesi yoktur.

## Kurulum

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # tsc --noEmit && vite build
npm run preview   # üretim derlemesini önizle
```

## Bölümler

| No | Bölüm | Görsel yaklaşım |
|---|---|---|
| 01 | Hikâye | Masaüstünde yatay kayan, sabitlenmiş dört panel; mobilde ve hareket azaltmada dikey yığın |
| 02 | Takım | Etkileşimli 8 oyunculu kadro listesi; seçime göre değişen fotoğraf, hayalet forma numarası ve istatistik çubukları |
| 03 | Krampon | Açık renkli taktik tahtası, siyah-beyaz antrenör portresi ve saha içi SVG diyagramı |
| 04 | Takvim | Canlı geri sayımlı sıradaki maç bloğu ve üzerine gelince dolan fikstür satırları |
| 05 | Sonuçlar | Dev skor tahtası, çeyrek dağılımı ve form göstergeleri |
| 06 | Haberler | Gazete düzeninde manşet ve açılır yazı penceresi |
| 07 | Kareler | Asimetrik editoryal kolaj; siyahtan renge hover ve klavyeyle gezilen lightbox |
| 08 | Kupalar | Tam lime zemin, dev sayı ve kupa listesi |
| 09 | İletişim | Dev “SEN DE / gel.” başlığı, iletişim ızgarası, canlı İstanbul saati ve alt bilgi |

Ayrıca: ön yükleme ekranı, neon imleç (yalnızca hassas işaretçilerde), tam ekran menü (odak tuzağı ve `Escape` ile kapanma), fareyle hareket eden hero ışığı ve bölüm göstergesi.

## Erişilebilirlik ve hareket

- `prefers-reduced-motion: reduce` tercihinde ön yükleme atlanır, yatay hikâye dikey yığına dönüşür, imleç ve otomatik hareketler kapanır.
- Klavye ile gezinme, görünür odak halkaları, “İçeriğe geç” bağlantısı, menüde odak tuzağı, lightbox ve yazı penceresinde `Escape` / ok tuşları desteği vardır.
- Tüm içerik JS olmadan da okunabilir bir `noscript` özeti sunar.

## Görseller

Sitede 24 farklı Unsplash fotoğrafının 49 WebP boyutu ve bir gürültü dokusu kullanılır. Görseller `public/images/` altında yereldir; responsive `srcset` ve `loading="lazy"` ile sunulur.

- Fotoğrafçı, orijinal çözünürlük, kaynak sayfa ve lisans listesi: [`IMAGE_CREDITS.md`](IMAGE_CREDITS.md)
- Makine okunabilir kayıt (sitede de yayınlanır): [`public/images/credits.json`](public/images/credits.json)

Lisans: [Unsplash License](https://unsplash.com/license). Orijinal boyutlar 2016–8640 piksel aralığındadır; hiçbir görsel “4K” olarak etiketlenmemiştir.

## Proje yapısı

```
index.html              SEO, Open Graph, JSON-LD, font ve görsel ön yükleme
src/main.tsx            Uygulama girişi ve font içe aktarımları
src/App.tsx             Lenis, GSAP, bölüm takibi, katman durumları
src/data.ts             Tüm içerik ve görsel genişlikleri
src/styles.css          Tasarım sistemi, bölüm stilleri, responsive ve reduced-motion
src/components/         Preloader, Cursor, Hero, MenuOverlay, Story, Roster, Coaches,
                        Schedule, Results, News, Gallery, Honors, Contact, Overlays
public/images/          WebP görseller, noise.png, credits.json
```

## Notlar

- Site tek sayfadır; bölüm bağlantıları `#hikaye`, `#takim` gibi çapa kimliklerini kullanır. Sunucu tarafında SPA fallback gerekmez.
- `index.html` içindeki `https://pera34.example/` adresi kurgusal kanonik alan adıdır; kendi alan adınızla değiştirin.
- Bu depo yayın amacıyla herkese açıktır.
