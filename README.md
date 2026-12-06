# BookShelf

React, TypeScript ve Tailwind CSS ile geliştirilmiş; **Open Library API** entegrasyonlu, istemci tarafı **rate limiting** ve önbellekleme korumalı, `localStorage` tabanlı kişisel kütüphane ve okuma takip uygulaması.

> **Canlı Yayın:** `https://bookshelf-app.<subdomain>.workers.dev` *(Cloudflare yayınından sonra kendi canlı bağlantınla güncelle)*

## Ekran Görüntüleri

### Aydınlık Tema
![BookShelf — Aydınlık Tema](./screenshots/bookshelf-light.png)

### Karanlık Tema
![BookShelf — Karanlık Tema](./screenshots/bookshelf-dark.png)

### Etkileşimli Kitaplık Rafı (`/raf`)
![BookShelf — Kitaplık Rafı](./screenshots/bookshelf-shelf.png)

---

## Özellikler

- **Open Library API Entegrasyonu:** Önerilen kitaplar ve kitap adı, yazar veya ISBN ile anlık arama; kapak görseli, yayın yılı ve sayfa bilgileriyle tek tıkla rafa ekleme.
- **Rate Limiting & Önbellekleme:** Debounce, `AbortController` ile yarım kalan istek iptali, dakikalık kayan pencere (sliding window) istek sınırı, HTTP `429 Retry-After` soğutma desteği ve 5 dakikalık TTL önbellek.
- **Tam CRUD İşlemleri:**
  - **Ekle (Create):** Open Library aramasından tek tıkla veya regex/sınır kontrollü manuel form ile yeni kitap ekleme.
  - **Listele (Read):** Kapaklı kart ızgarası, canlı arama, okuma durumu sekmeleri (`Okunacak`, `Okunuyor`, `Tamamlandı`), favori filtresi, kategori filtresi, sıralama (`Raf Sırası`, `En Yeni`, `A–Z`, `Puan`, `İlerleme`) ve özet istatistikler.
  - **Güncelle (Update):** Kart üzerinden hızlı sayfa ilerlemesi (`+10 sayfa` / satır içi giriş), favori ekleme, tek tıkla durum ve yıldız puanı değiştirme veya detaylı düzenleme modalı.
  - **Sil (Delete):** İki aşamalı satır içi onay ile güvenli kayıt silme.
- **Etkileşimli Kitaplık Rafı (`/raf`):** Favori rafı ve tüm kitapların ahşap raflar üzerinde sürükle-bırak (ve yön butonları) ile sıralanabildiği etkileşimli raf görünümü.
- **JSON Yedekleme (Dışa / İçe Aktar):** Kütüphaneyi tek tıkla `.json` olarak indirip başka bir cihazda doğrulamalı ve mükerrer korumalı şekilde geri yükleme.
- **Kalıcı Depolama (`localStorage`):** Sürümlenmiş anahtarlar ve çalışma zamanı (runtime) şema doğrulaması ile sayfa yenilendiğinde veriler güvenle korunur.
- **Aydınlık / Karanlık Tema:** Sistem temasını algılayan ve tercihi `localStorage`'da saklayan tema geçişi.
- **Responsive Tasarım:** Mobil, tablet ve masaüstü ekran boyutlarına tam uyumlu arayüz.
- **Cloudflare Dağıtımına Hazır:** `@cloudflare/vite-plugin` ve `wrangler.jsonc` ile Workers Static Assets (SPA modu) yapılandırması.

---

## Local Kurulum ve Çalıştırma Rehberi

### Gereksinimler

- **Node.js** `20.x` veya üzeri (`node -v` ile kontrol edebilirsin)
- **npm** `10.x` veya üzeri (`npm -v` ile kontrol edebilirsin)

### Adım Adım Kurulum

```bash
# 1. Depoyu bilgisayarına klonla
git clone <GITHUB_REPO_URL>
cd web_development

# 2. Ortam değişkenleri dosyasını şablondan oluştur
cp .env.example .env

# 3. Bağımlılıkları yükle
npm install

# 4. Geliştirme sunucusunu başlat
npm run dev
```

Komut çalıştıktan sonra tarayıcıda **`http://localhost:5173`** adresini açarak uygulamayı kullanabilirsin.

### Yararlı Komutlar

```bash
npm run dev       # Geliştirme sunucusunu başlatır (Vite HMR)
npm run build     # TypeScript tip kontrolü (tsc -b) ve üretim derlemesi (dist/)
npm run preview   # Üretim derlemesini local ortamda önizler
npm run lint      # Oxlint ile statik kod analizi çalıştırır
npm run deploy    # Üretim derlemesini alır ve Cloudflare'e yayınlar
```

---

## Ortam Değişkenleri ve Güvenlik

Uygulamanın API ve rate-limiting parametreleri [`.env.example`](./.env.example) dosyasında tanımlıdır:

| Değişken | Varsayılan | Açıklama |
| :--- | :--- | :--- |
| `VITE_OPEN_LIBRARY_API_URL` | `https://openlibrary.org` | Open Library arama API adresi |
| `VITE_OPEN_LIBRARY_COVERS_URL` | `https://covers.openlibrary.org` | Kitap kapak görselleri CDN adresi |
| `VITE_API_MIN_INTERVAL_MS` | `1000` | İki ardışık API isteği arası minimum süre (ms) |
| `VITE_API_MAX_REQUESTS_PER_MINUTE` | `30` | 60 saniyelik pencerede izin verilen en fazla istek |
| `VITE_API_DEBOUNCE_MS` | `400` | Arama kutusunda yazma durduktan sonraki bekleme (ms) |
| `VITE_API_CACHE_TTL_MS` | `300000` | Aynı arama sorgusu için bellek içi önbellek süresi (ms) |
| `VITE_BOOKS_API_KEY` | *(boş)* | İsteğe bağlı anahtar alanı (Open Library anahtar gerektirmez) |

> **Güvenlik Notu:** `.env` dosyası `.gitignore` ile Git dışındadır. Vite projelerinde `VITE_` ön ekli değerler istemci bundle'ına dahil edilir; ileride gizli anahtar (secret) gerektiren bir üçüncü parti API eklenecekse bu anahtar istemcide değil, Cloudflare Workers tarafında (`wrangler secret put`) tutulmalıdır.

---

## Cloudflare Yayına Alma (Deploy)

### Seçenek 1 — GitHub Bağlantısı ile Otomatik Yayın (Önerilen)

1. Projeyi kendi **public** GitHub depona push et.
2. [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Connect to Git** adımını seç.
3. GitHub deponu bağla:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
4. **Save and Deploy** ile yayına al; her `git push` sonrası otomatik güncellenir.

### Seçenek 2 — Terminalden Wrangler CLI ile Yayın

```bash
# Cloudflare hesabınla güvenli OAuth girişi yap
npx wrangler login

# Üretim derlemesini al ve tek komutla yayınla
npm run deploy
```

---

## Proje Yapısı

```text
web_development/
├── public/
│   └── favicon.svg                 # Uygulama ikonu
├── screenshots/
│   ├── bookshelf-light.png         # Aydınlık tema ekran görüntüsü
│   ├── bookshelf-dark.png          # Karanlık tema ekran görüntüsü
│   └── bookshelf-shelf.png         # Etkileşimli kitaplık rafı ekran görüntüsü
├── src/
│   ├── Components/
│   │   ├── BookCard.tsx            # Kitap kartı, ilerleme çubuğu, favori, hızlı güncelleme ve silme
│   │   ├── BookCover.tsx           # Güvenli kapak görseli ve yedek yer tutucu
│   │   ├── BookFormModal.tsx       # Regex/sınır kontrollü kitap ekleme ve düzenleme formu
│   │   ├── BookList.tsx            # Responsive ızgara liste ve boş durumlar
│   │   ├── BookSearchModal.tsx     # Open Library canlı arama ve önerilen kitaplar
│   │   ├── FilterBar.tsx           # Arama, durum/favori/kategori filtresi, sıralama ve JSON aktarımı
│   │   ├── Footer.tsx              # Alt bilgi, gezinme ve yedekleme kısayolları
│   │   ├── Navbar.tsx              # Üst gezinme çubuğu, sayfa geçişleri ve tema düğmesi
│   │   ├── StatsBar.tsx            # Okuma istatistik kartları
│   │   └── Toast.tsx               # İşlem geri bildirim bildirimleri
│   ├── Pages/
│   │   ├── HomePage.tsx            # Kütüphanem ana sayfası
│   │   └── ShelfPage.tsx           # Etkileşimli sürükle-bırak kitaplık rafı ve favori rafı
│   ├── Interfaces/
│   │   └── Book.ts                 # TypeScript veri modelleri ve API sözleşmeleri
│   ├── hooks/
│   │   ├── useBooks.ts             # CRUD state, filtreleme, istatistik ve localStorage
│   │   ├── useBookSearch.ts        # Debounced arama, AbortController ve soğutma yönetimi
│   │   └── useTheme.ts             # Aydınlık / karanlık tema yönetimi
│   ├── utils/
│   │   ├── api.ts                  # Axios tabanlı Open Library API istemcisi
│   │   ├── rateLimiter.ts          # Kayan pencere rate limiter ve TTL önbellek
│   │   └── storage.ts              # Güvenli localStorage okuma/yazma ve doğrulama
│   ├── App.tsx                     # Uygulama kökü
│   ├── main.tsx                    # React giriş noktası
│   ├── index.css                   # Tailwind CSS v4 ve karanlık tema tanımı
│   └── vite-env.d.ts               # Ortam değişkeni tip tanımları
├── .env.example                    # Ortam değişkenleri şablonu
├── .gitignore                      # Git dışında tutulan dosya ve klasörler
├── index.html                      # HTML giriş dosyası
├── package.json                    # Bağımlılıklar ve npm script'leri
├── vite.config.ts                  # Vite + React + Tailwind + Cloudflare eklentileri
└── wrangler.jsonc                  # Cloudflare Workers Static Assets yapılandırması
```

---

## Teknolojiler

- **React 19** — Bileşen tabanlı kullanıcı arayüzü
- **TypeScript** — Uçtan uca tip güvenliği
- **Vite 8** — Hızlı geliştirme sunucusu ve üretim derleyici
- **Tailwind CSS v4** — Utility-first stil ve karanlık tema sistemi
- **Axios** — HTTP istemcisi ve istek iptal (`AbortSignal`) yönetimi
- **Lucide React** — Hafif ve tutarlı SVG ikon seti
- **Cloudflare Workers Static Assets** — Küresel edge dağıtımı

## API Endpoint

- **Arama:** `GET https://openlibrary.org/search.json?q={sorgu}&limit=12`
- **Kapak Görselleri:** `GET https://covers.openlibrary.org/b/id/{cover_i}-M.jpg`
