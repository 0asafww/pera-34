import { makeFixture } from './lib/schedule';
import type { Fixture, FixtureInput } from './lib/schedule';
import { quarterTotals } from './lib/matches';

export type ImageKey =
  | 'hero'
  | 'story-silhouette'
  | 'story-bw'
  | 'dribble-hall'
  | 'roster-kerem'
  | 'roster-bw'
  | 'roster-dark'
  | 'game-dunk'
  | 'dribble-game'
  | 'duel'
  | 'duel-dark'
  | 'coach'
  | 'coach-huddle'
  | 'huddle'
  | 'huddle-bench'
  | 'fans'
  | 'hoop-dark'
  | 'arena-night'
  | 'arena-bw'
  | 'shoot-sky'
  | 'hands-ball'
  | 'arena-hoop'
  | 'team-huddle'
  | 'game-bright';

/** Real downloaded widths for every WebP asset on disk. */
export const IMG_WIDTHS: Record<ImageKey, readonly number[]> = {
  hero: [960, 1600, 2400],
  'story-silhouette': [800, 1400],
  'story-bw': [900, 1600],
  'dribble-hall': [900, 1600],
  'roster-kerem': [700, 1200],
  'roster-bw': [600, 1000],
  'roster-dark': [700, 1200],
  'game-dunk': [700, 1200],
  'dribble-game': [800, 1400],
  duel: [700, 1200],
  'duel-dark': [700, 1200],
  coach: [800, 1400],
  'coach-huddle': [900, 1600],
  huddle: [1000, 1800],
  'huddle-bench': [900, 1600],
  fans: [900, 1600],
  'hoop-dark': [800, 1400],
  'arena-night': [1000, 1800],
  'arena-bw': [700, 1200],
  'shoot-sky': [800, 1400],
  'hands-ball': [700, 1200],
  'arena-hoop': [600, 1000],
  'team-huddle': [800, 1400],
  'game-bright': [700, 1200],
};

/** Vite base path. Keeps assets working on sub-path hosts such as GitHub Pages. */
export const BASE_URL = import.meta.env.BASE_URL || '/';

export const imgUrl = (key: ImageKey, width: number) => `${BASE_URL}images/${key}-${width}.webp`;

export const buildSrcSet = (key: ImageKey) =>
  IMG_WIDTHS[key].map((w) => `${imgUrl(key, w)} ${w}w`).join(', ');

/** Responsive image attributes. Default `src` is the middle width to avoid tiny fallbacks. */
export const imgProps = (key: ImageKey, sizes: string, srcWidth?: number) => {
  const widths = IMG_WIDTHS[key];
  const fallback = srcWidth ?? widths[Math.min(1, widths.length - 1)];
  return {
    src: imgUrl(key, fallback),
    srcSet: buildSrcSet(key),
    sizes,
  };
};

export const MEDIA = {
  videoDesktop: { webm: `${BASE_URL}media/hero-loop.webm`, mp4: `${BASE_URL}media/hero-loop.mp4` },
  videoMobile: { webm: `${BASE_URL}media/hero-loop-m.webm`, mp4: `${BASE_URL}media/hero-loop-m.mp4` },
  posterDesktop: `${BASE_URL}media/hero-loop-poster.webp`,
  posterMobile: `${BASE_URL}media/hero-loop-poster-m.webp`,
};

export type SectionDef = {
  id: string;
  no: string;
  label: string;
  preview: ImageKey;
  hint: string;
};

export const SECTIONS: SectionDef[] = [
  { id: 'hikaye', no: '01', label: 'Hikâye', preview: 'story-silhouette', hint: '1968’den bugüne' },
  { id: 'takim', no: '02', label: 'Takım', preview: 'game-dunk', hint: 'Kadro 26/27' },
  { id: 'bench', no: '03', label: 'Bench', preview: 'coach', hint: 'Teknik ekip ve fikirler' },
  { id: 'takvim', no: '04', label: 'Takvim', preview: 'arena-hoop', hint: 'Sıradaki maçlar' },
  { id: 'sonuclar', no: '05', label: 'Sonuçlar', preview: 'arena-bw', hint: 'Skor tahtası' },
  { id: 'haberler', no: '06', label: 'Haberler', preview: 'huddle-bench', hint: 'Saha dışı' },
  { id: 'kareler', no: '07', label: 'Kareler', preview: 'hoop-dark', hint: 'Fotoğraf galerisi' },
  { id: 'kupalar', no: '08', label: 'Kupalar', preview: 'game-bright', hint: 'Kupa odası' },
  { id: 'iletisim', no: '09', label: 'İletişim', preview: 'team-huddle', hint: 'Sen de gel' },
];

export type Player = {
  id: string;
  no: string;
  name: string;
  pos: string;
  height: string;
  age: number;
  city: string;
  img: ImageKey;
  pts: number;
  reb: number;
  ast: number;
  note: string;
  bio: string;
};

export const PLAYERS: Player[] = [
  {
    id: 'kerem',
    no: '00',
    name: 'Kerem Aydın',
    pos: 'Gard',
    height: '1.88',
    age: 24,
    city: 'İstanbul',
    img: 'roster-kerem',
    pts: 18.4,
    reb: 3.1,
    ast: 6.7,
    note: 'Takımın motoru. Tempoyu o kurar, son topu o ister.',
    bio: 'Beyoğlu’nun sokak sahalarından Haliç Arena’ya uzanan bir hikâye. Son iki sezondur takımın en çok süre alan oyuncusu; hızını değil, karar kalitesini konuşturuyor.',
  },
  {
    id: 'emre',
    no: '07',
    name: 'Emre Kılıç',
    pos: 'Forvet',
    height: '2.01',
    age: 27,
    city: 'İzmir',
    img: 'roster-bw',
    pts: 14.8,
    reb: 7.2,
    ast: 2.4,
    note: 'Köşe üçlüğü ve sessiz ribaundlar. Maçın kirli işini yapar.',
    bio: 'Beş sezondur aynı köşede bekliyor ve top ona geldiğinde salondaki herkes ayağa kalkıyor. Savunmada görev aldığı kanadı ligin en az sayı yiyen bölgesine çevirdi.',
  },
  {
    id: 'arda',
    no: '11',
    name: 'Arda Çetin',
    pos: 'Pivot',
    height: '2.08',
    age: 29,
    city: 'Ankara',
    img: 'roster-dark',
    pts: 12.1,
    reb: 9.6,
    ast: 1.3,
    note: 'Boyalı alanın sahibi. Her blok bir cümle gibi yankılanır.',
    bio: 'Kariyerinin en olgun sezonunu geçiriyor. Ribaund kariyeri boyunca takımın bel kemiği oldu; bu yıl blok ortalamasını da iki katına çıkardı.',
  },
  {
    id: 'malik',
    no: '34',
    name: 'Malik Demir',
    pos: 'Forvet',
    height: '2.03',
    age: 25,
    city: 'Diyarbakır',
    img: 'game-dunk',
    pts: 21.7,
    reb: 6.4,
    ast: 2.9,
    note: 'Ritmi değiştiren adam. Kalabalık ayağa kalktığında top onun elinde.',
    bio: 'Takımın skor yükünü sırtlayan ismi. Maçın son beş dakikasında topu istemekten çekinmiyor; bu sezon dört kez 25 sayı barajını geçti.',
  },
  {
    id: 'deniz',
    no: '03',
    name: 'Deniz Arslan',
    pos: 'Gard',
    height: '1.91',
    age: 22,
    city: 'İstanbul',
    img: 'dribble-game',
    pts: 11.2,
    reb: 2.8,
    ast: 4.5,
    note: 'Altyapıdan gelen ilk saksağan. Cesur, hızlı, umursamaz.',
    bio: 'Pera 34 altyapısından A takıma çıkan ilk oyuncu. Top çalma ortalamasında takım lideri; her top kaybından sonra ilk geri koşan da o oluyor.',
  },
  {
    id: 'luca',
    no: '08',
    name: 'Luca Vural',
    pos: 'Kısa Forvet',
    height: '1.98',
    age: 23,
    city: 'İstanbul',
    img: 'duel',
    pts: 9.6,
    reb: 4.1,
    ast: 1.8,
    note: 'İki yönlü kanat. Rakibin en iyi adamına nefes aldırmaz.',
    bio: 'Sezon başında takıma katıldı ve kısa sürede ilk beşe yerleşti. Uzun kolları hem şut sokuyor hem de rakibin en iyi dış oyuncusunu kapatıyor.',
  },
  {
    id: 'baran',
    no: '05',
    name: 'Baran Yıldız',
    pos: 'Pivot',
    height: '2.06',
    age: 26,
    city: 'Trabzon',
    img: 'duel-dark',
    pts: 8.9,
    reb: 8.3,
    ast: 1.1,
    note: 'İkinci beşin enerjisi. Her hücum ribaundu bir meydan okuma.',
    bio: 'Bench’ten girer girmez oyunun fiziğini değiştiriyor. Hücum ribaundu yüzdesi ligin ilk üçünde; her meydan okumayı göğüsleyen oyuncu.',
  },
  {
    id: 'onur',
    no: '12',
    name: 'Onur Sezer',
    pos: 'Gard',
    height: '1.85',
    age: 30,
    city: 'Bursa',
    img: 'dribble-hall',
    pts: 7.4,
    reb: 2.2,
    ast: 3.6,
    note: 'Bench’in hocası. Oyuna girdiğinde hız değil, akıl getirir.',
    bio: 'Kadronun en deneyimli ismi. Genç guard’lara antrenmanda da yardım ediyor; kritik hücumlarda topu sakinleştiren oyun kurucu.',
  },
];

export const ROSTER_SIZE = PLAYERS.length;

export type Staff = {
  role: string;
  name: string;
  note: string;
};

export const STAFF: Staff[] = [
  { role: 'Başantrenör', name: 'Cemal Erdem', note: '21 yıllık bench deneyimi' },
  { role: 'Yardımcı Antrenör', name: 'Selin Kaya', note: 'Hücum kurgusu' },
  { role: 'Yardımcı Antrenör', name: 'Mert Özkan', note: 'Bireysel gelişim' },
  { role: 'Performans Antrenörü', name: 'Ece Tunç', note: 'Yük yönetimi' },
  { role: 'Fizyoterapist', name: 'Ali Uzun', note: 'Sakatlık önleme' },
  { role: 'Video Analisti', name: 'Can Ergin', note: 'Rakip raporu' },
];

/** Raw fixture rows. Day, month, weekday and time are derived from `iso` in Europe/Istanbul. */
const FIXTURE_INPUTS: FixtureInput[] = [
  {
    id: 'f1',
    iso: '2027-01-03T19:00:00+03:00',
    opponent: 'Moda FK',
    home: true,
    venue: 'Haliç Arena',
    comp: 'Lig — 12. Hafta',
  },
  {
    id: 'f2',
    iso: '2027-01-09T20:30:00+03:00',
    opponent: 'Galata United',
    home: false,
    venue: 'Galata Spor Salonu',
    comp: 'Lig — 13. Hafta',
  },
  {
    id: 'f3',
    iso: '2027-01-17T18:00:00+03:00',
    opponent: 'Boğaz SK',
    home: true,
    venue: 'Haliç Arena',
    comp: 'Lig — 14. Hafta',
  },
  {
    id: 'f4',
    iso: '2027-01-24T19:00:00+03:00',
    opponent: 'Kadıköy 34',
    home: false,
    venue: 'Kadıköy Spor Salonu',
    comp: 'Lig — 15. Hafta',
  },
  {
    id: 'f5',
    iso: '2027-01-31T19:30:00+03:00',
    opponent: 'Ankara Yıldız',
    home: true,
    venue: 'Haliç Arena',
    comp: 'Lig — 16. Hafta',
  },
  {
    id: 'f6',
    iso: '2027-02-07T20:00:00+03:00',
    opponent: 'İzmir Liman',
    home: false,
    venue: 'Liman Spor Salonu',
    comp: 'Lig — 17. Hafta',
  },
  {
    id: 'f7',
    iso: '2027-02-14T18:00:00+03:00',
    opponent: 'Bursa Zümrüt',
    home: true,
    venue: 'Haliç Arena',
    comp: 'Lig — 18. Hafta',
  },
];

export const FIXTURES: Fixture[] = FIXTURE_INPUTS.map(makeFixture);

export type MatchResult = {
  id: string;
  home: string;
  away: string;
  homeScore: number;
  awayScore: number;
  date: string;
  venue: string;
  status: 'G' | 'M';
  note: string;
  quarters?: string[];
};

export const RESULTS: MatchResult[] = [
  {
    id: 'r1',
    home: 'PERA 34',
    away: 'Galata United',
    homeScore: 96,
    awayScore: 91,
    date: '21 Aralık 2026',
    venue: 'Haliç Arena',
    status: 'G',
    note: 'Üçüncü çeyreği 70-67 önde kapattık; son çeyrekte 26 sayıyla maçı tuttuk. Malik Demir 28 sayı, 9 ribaund ile sahayı domine etti.',
    quarters: ['24-22', '19-25', '27-20', '26-24'],
  },
  {
    id: 'r2',
    home: 'Boğaz SK',
    away: 'PERA 34',
    homeScore: 84,
    awayScore: 79,
    date: '14 Aralık 2026',
    venue: 'Boğaz Spor Salonu',
    status: 'M',
    note: 'Son üç dakikada 9-0’lık seriye engel olamadık.',
  },
  {
    id: 'r3',
    home: 'PERA 34',
    away: 'Kadıköy 34',
    homeScore: 102,
    awayScore: 88,
    date: '07 Aralık 2026',
    venue: 'Haliç Arena',
    status: 'G',
    note: 'Üç sayı çizgisinden 15 isabet. Sezonun en yüksek skoru.',
  },
  {
    id: 'r4',
    home: 'İzmir Liman',
    away: 'PERA 34',
    homeScore: 77,
    awayScore: 81,
    date: '30 Kasım 2026',
    venue: 'Liman Spor Salonu',
    status: 'G',
    note: 'Kerem Aydın 12 asistle tempoyu tek başına tuttu.',
  },
  {
    id: 'r5',
    home: 'PERA 34',
    away: 'Ankara Yıldız',
    homeScore: 91,
    awayScore: 86,
    date: '23 Kasım 2026',
    venue: 'Haliç Arena',
    status: 'G',
    note: 'Uzatmaya giden maçta savunma ayakta kaldı.',
  },
];

// Derived from the quarter scores so the article can never contradict the scoreboard.
const r1 = RESULTS[0];
const r1Totals = quarterTotals(r1.quarters ?? []);
const afterQ3 = r1Totals[2];
const finalScore = `${r1.homeScore}-${r1.awayScore}`;

export type NewsItem = {
  id: string;
  category: string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  img: ImageKey;
  body: string[];
  quote?: string;
  /** Links the article to a result so validators can cross-check every score in the text. */
  resultId?: string;
};

export const FEATURED_NEWS: NewsItem = {
  id: 'n1',
  category: 'Röportaj',
  date: '26 Aralık 2026',
  readTime: '4 dk',
  title: 'Molada 40 saniye: Bu takım nasıl geri döndü?',
  excerpt: `Galata United karşısında üçüncü çeyreği ${afterQ3.cumHome}-${afterQ3.cumAway} önde kapatan Pera 34, son çeyreğe 0-9’luk seriyle başlayıp ${afterQ3.cumHome}-76 geriye düştü. Moladan bambaşka bir takım olarak döndü; bench’te konuşulan tek bir cümle vardı.`,
  img: 'huddle-bench',
  resultId: r1.id,
  body: [
    `Üçüncü çeyreğin son iki dakikası Haliç Arena için uzun geçti. Galata United, Malik Demir’i iki kişiyle kapatıyor, ribaundları topluyor ve her hücumda köşeden bir üçlük buluyordu. Yine de üçüncü çeyreğin sonunda skor ${afterQ3.cumHome}-${afterQ3.cumAway} bizim lehimizeydi. Tribün ayaktaydı.`,
    'Cemal Erdem oyuncularını bench etrafında topladığında kırk saniye kalmıştı. Tanıdığımız o uzun taktik konuşmalarından biri olmadı bu. “Onlara ne yapmaları gerektiğini anlatmadım” diyor Erdem, “çünkü biliyorlardı. Onlara kim olduklarını hatırlattım.”',
    `Dördüncü çeyreğin ilk iki dakikasında Galata United 9-0’lık bir seri yakaladı; skor ${afterQ3.cumHome}-76 oldu. Sonrasında Pera 34, 17-4’lük bir seriyle maça geri döndü. Deniz Arslan iki top çaldı, Baran Yıldız üç hücum ribaundu aldı ve Emre Kılıç köşeden iki kez isabet buldu. Son 40 saniyede top Malik Demir’in elindeydi. Skor ${finalScore}.`,
    'Bu galibiyet lig tablosunda iki puanlık bir fark değil sadece. Haliç Arena’da ilk kez bu kadar genç bir beşle oynayan takım, ilk kez gerçekten kendi hikâyesini yazdı. Pera 34, gelecek hafta Moda FK’yı ağırlayacak.',
  ],
  quote:
    '“O molada kimse bağırmadı. Sadece hatırladık: Biz yorgun değiliz, sabırsızız.” — Cemal Erdem',
};

export const SECONDARY_NEWS: NewsItem[] = [
  {
    id: 'n2',
    category: 'Topluluk',
    date: '22 Aralık 2026',
    readTime: '3 dk',
    title: 'Sokaktan salona: yaz kampına 240 çocuk',
    excerpt:
      'Beyoğlu’nun beş mahallesindeki açık sahalardan gelen 240 çocuk, üç hafta boyunca Pera 34 antrenörleriyle çalıştı.',
    img: 'shoot-sky',
    body: [
      'Pera 34’ün sekiz yıldır sürdürdüğü Sokaktan Salona programı bu yaz beş mahalleye yayıldı. Cihangir, Kasımpaşa, Hasköy, Dolapdere ve Karaköy’deki açık sahalarda başlayan çalışmalar, üç haftanın sonunda Haliç Arena’da sona erdi.',
      'Programa katılan 240 çocuğun 96’sı ilk kez kapalı bir salonda maç yaptı. Antrenörler sadece şut ve top sürme değil, ısınma, beslenme ve takım arkadaşını dinleme üzerine de oturumlar düzenledi.',
      'Kulüp, önümüzdeki sezon programı tüm Beyoğlu’na yaymayı ve 400 çocuğa ulaşmayı hedefliyor. Başvurular Mart ayında kulübün resmi kanallarından duyurulacak.',
    ],
  },
  {
    id: 'n3',
    category: 'Kulüp',
    date: '18 Aralık 2026',
    readTime: '2 dk',
    title: 'Haliç Arena’da kış biletleri satışta',
    excerpt:
      'Ocak ve Şubat’taki dört iç saha maçı için kombine paketler ve tek maçlık tribün biletleri satışa çıktı.',
    img: 'team-huddle',
    body: [
      'Pera 34, Ocak ve Şubat aylarındaki dört iç saha maçını kapsayan kış bileti paketini satışa sundu. Paket sahipleri Haliç Arena’nın alt tribününde sabit koltuk ve maç öncesi ısınma turuna katılım hakkı kazanıyor.',
      'Tek maçlık biletler maç gününden yedi gün önce satışa çıkacak. Öğrenci ve 12 yaş altı izleyiciler için indirimli kontenjan her maçta 300 kişiyle sınırlı.',
      'Bilet talepleri için kulübün resmi bilet kanalı ya da Haliç Arena gişesi kullanılabilir. Bu site bir tasarım konsepti olduğu için çevrimiçi bilet satışı henüz bağlı değildir.',
    ],
  },
];

export const SHORT_NEWS = [
  { category: 'Performans', date: '20 Aralık 2026', title: 'Malik Demir ayın oyuncusu seçildi' },
  { category: 'Kadın Takımı', date: '17 Aralık 2026', title: 'Kadın takımı bölgesel liderliğe yükseldi' },
  { category: 'Akademi', date: '12 Aralık 2026', title: 'Pera 34 Gelişim Kampı için geri sayım' },
];

export type GalleryItem = {
  key: ImageKey;
  title: string;
  meta: string;
  alt: string;
  photographer: string;
  source: string;
};

export const GALLERY: GalleryItem[] = [
  {
    key: 'hoop-dark',
    title: 'Sessizlik',
    meta: 'Haliç Arena — ısınmadan on dakika önce',
    alt: 'Karanlık salonda tek başına parlayan basketbol çemberi',
    photographer: 'Taylor Smith',
    source: 'https://unsplash.com/photos/basketball-ring-nYg4BDP86Aw',
  },
  {
    key: 'game-bright',
    title: 'Yükseliş',
    meta: 'Pera 34 — Galata United, 4. çeyrek',
    alt: 'Pota altında yükselip topu çembere bırakan basketbolcu',
    photographer: 'Peter Zhan',
    source: 'https://unsplash.com/photos/a-basketball-player-dunks-the-ball-during-a-game-EmbNGWBjE1s',
  },
  {
    key: 'hands-ball',
    title: 'Denge',
    meta: 'Antrenman — top hakimiyeti',
    alt: 'Topu iki eliyle havada tutan oyuncunun yakın plan karesi',
    photographer: 'Abhay siby Mathew',
    source: 'https://unsplash.com/photos/a-person-holding-a-basketball-up-in-the-air-HCi8OFNa_F8',
  },
  {
    key: 'huddle',
    title: 'Beş kişi, tek nefes',
    meta: 'Haliç Arena — maç öncesi halka',
    alt: 'Işık huzmesi altında bir araya gelen takım',
    photographer: 'Lesli Whitecotton',
    source: 'https://unsplash.com/photos/a-group-of-young-men-standing-on-top-of-a-basketball-court-lhTF57zrDRs',
  },
  {
    key: 'fans',
    title: 'Altıncı adam',
    meta: 'Kuzey Tribünü — 21 Aralık 2026',
    alt: 'Maç sırasında tribünde ayağa kalkan taraftarlar',
    photographer: 'Gurdaas Malik',
    source: 'https://unsplash.com/photos/basketball-fans-cheer-from-the-bleachers-at-a-game-MgJI2YTd24c',
  },
  {
    key: 'arena-night',
    title: 'Gece vardiyası',
    meta: 'Haliç Arena — 19.03',
    alt: 'Işıkları yanan kalabalık basketbol salonu',
    photographer: 'Tom Macret',
    source: 'https://unsplash.com/photos/basketball-game-in-a-crowded-arena-at-night-stadium-9o4n4pI8kR8',
  },
];

export type Honor = {
  count: string;
  title: string;
  years: string;
};

/** Demo honour data. Fictional, shown with a clear demo label in the UI. */
export const HONORS: Honor[] = [
  { count: '05', title: 'Türkiye Ligi Şampiyonluğu', years: '1979 · 1987 · 1994 · 2008 · 2024' },
  { count: '06', title: 'Türkiye Kupası', years: '1982 · 1990 · 1997 · 2011 · 2018 · 2025' },
  { count: '03', title: 'Cumhuriyet Kupası', years: '1995 · 2009 · 2023' },
  { count: '04', title: 'İstanbul Şampiyonluğu', years: '1971 · 1975 · 1985 · 1993' },
  { count: '02', title: 'Balkan Kupası', years: '2016 · 2022' },
  { count: '03', title: 'Gençlik Ligi Şampiyonluğu', years: '2021 · 2024 · 2025' },
];

export const HONOR_TOTAL = HONORS.reduce((sum, honor) => sum + Number(honor.count), 0);

/** All championship years, oldest first, for the scroll timeline. */
export const HONOR_YEARS = HONORS.flatMap((honor) =>
  honor.years.split('·').map((year) => ({ year: year.trim(), title: honor.title })),
).sort((a, b) => Number(a.year) - Number(b.year));

export const HERO_TICKER = [
  'PERA 34',
  'GECE VARDİYASI',
  '1968’DEN BERİ',
  'HALİÇ ARENA',
  'BEYOĞLU / İSTANBUL',
  'SEZON 26/27',
];

export const ACADEMY_GROUPS = [
  { age: '06—09', name: 'Minik Saksağanlar', note: 'Oyun temelli top hakimiyeti, koordinasyon ve takım oyunu.' },
  { age: '10—13', name: 'Gelişim Grubu', note: 'Şut tekniği, ayak işleri ve temel savunma alışkanlıkları.' },
  { age: '14—18', name: 'Altyapı Takımı', note: 'Haftada beş antrenman, lig maçları ve bireysel gelişim planı.' },
];
