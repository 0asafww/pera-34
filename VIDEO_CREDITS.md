# Video kaynakları / Video credits

Hero bölümünde kullanılan tek video kaynağı:

| Dosya | Kaynak | Yapımcı / Site | Lisans | İndirme |
| --- | --- | --- | --- | --- |
| `public/media/hero-loop.mp4`, `hero-loop.webm`, `hero-loop-m.mp4`, `hero-loop-m.webm` | [Talented basketball player dunking (ID 44454)](https://mixkit.co/free-stock-video/talented-basketball-player-dunking-44454/) | Mixkit | [Mixkit Stock Video Free License](https://mixkit.co/license/#videoFree) | 30 Aralık 2026 |

## Kaynak dosya

- Orijinal indirme: `https://assets.mixkit.co/videos/44454/44454-1080.mp4`
- Orijinal çözünürlük: 1920×1080, H.264, 4.5 saniye, ses yok.
- Orijinal görüntü: kapalı salonda, alçak açıdan çekilmiş smaç; tavan ışıkları ve çember görünür.

## Yapılan işlemler (ffmpeg)

1. Renk düzenlemesi: parlak, gün ışığı tonlu kare, sitenin siyah–kemik–lime kimliğine uyacak şekilde koyu zeytin/lime tonlarına çekildi (kontrast + parlaklık azaltma, doygunluk düşürme, renk dengesi, eğri, vignette).
2. Döngü: 4.5 saniyelik klip ileri + geri (boomerang) birleştirilerek kesintisiz 9 saniyelik döngü elde edildi.
3. Çıktılar:
   - `hero-loop.mp4` — 1280×720, 25 fps, H.264, ~454 KB, ses yok.
   - `hero-loop.webm` — 1280×720, 25 fps, VP9, ~468 KB, ses yok.
   - `hero-loop-m.mp4` — 640×360, 24 fps, H.264, ~132 KB (mobil).
   - `hero-loop-m.webm` — 640×360, 24 fps, VP9, ~182 KB (mobil).
   - `hero-loop-poster.webp` / `hero-loop-poster-m.webp` — aynı renk düzenlemesinden alınan poster kareleri.

## Kullanım kuralları (uygulamada)

- Video sessiz, `muted`, `loop`, `playsInline` olarak oynar.
- `prefers-reduced-motion: reduce`, veri tasarrufu (`saveData`) veya 2G bağlantıda video hiç yüklenmez; mevcut hero fotoğrafı (`hero-1600.webp`) poster/fallback olarak kalır.
- Masaüstü 1280×720, mobil (≤700 px) 640×360 dosyayı alır.
- Video yüklenemezse veya oynatılamazsa hero fotoğrafı görünür kalır.

## Fotoğraflar

Fotoğraf kaynakları değişmedi; 24 Unsplash fotoğrafı ve lisansları `IMAGE_CREDITS.md` ve `public/images/credits.json` içinde listelenir.
