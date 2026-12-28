# Audit 010C: Lean Technical & Legacy Code Audit (GADGETORY)

- **Skill:** `antislop` v4.1.6
- **Mode:** `AFTER` (audit saja, tidak ada kode, CSS, komponen, konfigurasi, maupun business logic yang diubah)
- **Acuan:** `DESIGN.md`, `anti-slop/audit-001-2026-12-24.md`, `audit-010A-copywriting.md`, `audit-010B-visual-responsive.md`, inspeksi terarah file `src/`, `package.json`, `vite.config.js`, dan `katalog.html`.
- **Build & `npm audit`:** Tidak dijalankan karena tidak ada perubahan kode.

## 1. Ringkasan Kondisi Teknis

Secara keseluruhan, fondasi teknis frontend GADGETORY **sehat, ringan, dan bebas dependency berlebih** (`react`, `react-dom`, `react-router-dom` + Vite). Alur `HashRouter`, `ProductContext` (dengan `AbortController`), `CartContext` (lazy restore, deduplikasi, clamp stok, key tunggal `gadgetory_cart`), `SafeImage`, `imageMapper`, dan `currency.js` terstruktur rapi tanpa bug kritis.

Masalah teknis yang tersisa bersifat **pemeliharaan dan konsistensi**: satu file legacy identik di root (`katalog.html`), sisa *dead CSS* dan duplikasi selector/token, efek samping impor `catalog.css` di `ProductDetailPage`, duplikasi logika feedback *Add to Cart*, serta sedikit penyimpangan `DESIGN.md` dari kondisi kode terbaru.

## 2. Daftar Temuan

### Prioritas High

Tidak ditemukan bug teknis High baru pada arsitektur JS/API/Cart/Routing di luar temuan visual-responsif yang sudah tercatat pada `audit-010B` (`V-01`, `V-02`).

### Prioritas Medium

| ID | File & Lokasi | Kondisi Aktual | Dampak | Rekomendasi | Keyakinan |
|---|---|---|---|---|---|
| **T-01** | `src/styles/global.css:187-390, 444-500` & `src/styles/catalog.css:273-301` | 17 selector lama di `global.css` tidak lagi dipakai (`hero`, `hero-content`, `hero-badge`, `hero-cta`, `home-shortcuts-*`, `home-category-*`, `home-store-note`, `home-cta-wrap`, `page-header`, `controls-wrapper`, `search-box`, `search-input`, `catalog-meta`). `.product-card` dan `.card-image-wrap` didefinisikan ganda. *(Terkait `F-16`, `V-09`.)* | Menambah bobot CSS dan membuka risiko konflik *cascade* antar halaman. | Hapus selector yang tidak dipakai dan pusatkan style kartu produk di satu sumber. | Tinggi |
| **T-02** | `src/pages/ProductDetailPage.jsx:11`, `src/styles/catalog.css:341-352`, `src/styles/category-showcase.css:267-278` | `ProductDetailPage` mengimpor seluruh `catalog.css` hanya untuk memakai `.skeleton-shimmer`, sementara `.skeleton-shimmer` juga diduplikasi di `category-showcase.css`. *(Terkait `V-05`.)* | Efek samping style katalog membocorkan override ke halaman detail produk. | Pindahkan utilitas `.skeleton-shimmer` ke `global.css` dan hapus impor `catalog.css` dari `ProductDetailPage.jsx`. | Tinggi |
| **T-03** | `katalog.html` vs `docs/legacy/katalog-v1.html` | `katalog.html` di root proyek **identik byte-per-byte** (SHA-256 `D0109E3B28FC3D160CAAD815A63BDD230B3148D84A54379315E047D3251BEA01`) dengan `docs/legacy/katalog-v1.html`, serta memuat React 18 development build dan `@babel/standalone` dari unpkg CDN. *(Terkait `F-19`.)* | Berpotensi terakses secara tidak sengaja saat deployment statis atau membingungkan pemeliharaan. | Hapus salinan duplikat `katalog.html` dari root (arsip sudah tersimpan di `docs/legacy/katalog-v1.html`). | Tinggi |
| **T-04** | `src/styles/hero-showcase.css:11-19, 343-349, 405-407, 421`, `src/styles/catalog.css`, `src/styles/category-showcase.css`, `src/styles/product-detail.css:51, 339` | Duplikasi token warna `--gd-*` (`#0F2942`, `#1E3A8A`, `#0284C7`, `#475569`, `#F1F5F9`) serta hex hardcoded (`#DCFCE7`, `#166534`, `#FEE2E2`, `#991B1B`, `#F4F7FB`, `#EEF2F7`) dan radius hardcoded (`4px`, `6px`, `16px`). *(Terkait `F-20`.)* | Perubahan palet atau radius tidak otomatis sinkron ke seluruh komponen. | Rujuk langsung variabel `tokens.css` dan tambahkan token yang kurang (mis. `--radius-editorial: 4px`, `--color-media-bg: #F4F7FB`, `--color-shimmer: #EEF2F7`). | Tinggi |

### Prioritas Low

| ID | File & Lokasi | Kondisi Aktual | Dampak | Rekomendasi | Keyakinan |
|---|---|---|---|---|---|
| **T-05** | `src/components/HeroSection.jsx:421-445`, `src/components/ProductCard.jsx:31-55`, `src/pages/ProductDetailPage.jsx:190-219` | Logika `handleAddToCart`, timer cleanup, dan label batas stok diduplikasi di 3 komponen (menyebabkan inkonsistensi teks yang tercatat di `audit-010A`). | Setiap perubahan perilaku *Add to Cart* harus diedit di tiga tempat. | Ekstrak helper/hook kecil bersama (mis. `useAddToCartFeedback`) saat sesi refactor mendatang. | Tinggi |
| **T-06** | `src/services/productApi.js:9-18` | `fetchAllProducts` memakai `Promise.all` penuh tanpa toleransi kegagalan parsial. | Jika satu endpoint kategori gagal sementara, seluruh katalog (dan Hero) masuk error state. | Pertahankan jika perilaku gagal-total memang diinginkan, atau pertimbangkan `Promise.allSettled` bila kelak perlu ketahanan parsial. | Sedang |
| **T-07** | `src/styles/global.css:127-129, 173` | `.nav-cart-link` memakai `!important` pada `padding` dan `border-bottom` untuk menimpa `.nav-links a`. | Mempersulit penimpaan style navigasi di kemudian hari. | Perjelas selector menjadi `.nav-links .nav-cart-link` lalu hapus `!important`. | Tinggi |
| **T-08** | `DESIGN.md:59, 66` | Dokumentasi masih menyebut *jumlah produk/kategori aktual* di header Catalog (sudah dihapus) dan efek hover angkat `-2px` (diubah menjadi `transform: none` di `catalog.css:285`). | Dokumen arah desain tidak sepenuhnya sinkron dengan kode aktual. | Perbarui dua baris tersebut saat perubahan berikutnya diterapkan. | Tinggi |
| **T-09** | `src/context/CartContext.jsx`, `package.json` | Belum ada sinkronisasi antar-tab (`storage` event) dan belum ada skrip lint/test otomatis di `package.json`. | Perubahan keranjang di tab lain baru terlihat setelah refresh; regresi mengandalkan uji manual/skrip ad-hoc. | Catat sebagai peningkatan opsional setelah rilis dasar stabil. | Sedang |

## 3. Evaluasi CSS & Design Tokens

- **Token dasar (`tokens.css`):** Bersih dan mencakup seluruh warna brand, aksen WCAG AA (`#0369A1`), WhatsApp (`#15803D`), status stok, dan rating (`#F59E0B`/`#D97706`).
- **Masalah aktif:** `T-01` (*dead CSS* + duplikasi `.product-card`), `T-02` (duplikasi `.skeleton-shimmer` + efek samping impor `catalog.css`), `T-04` (duplikasi `--gd-*` dan hex/radius hardcoded), dan `T-07` (`!important` di `.nav-cart-link`).

## 4. Evaluasi Arsitektur & Kualitas Kode

- **Pemisahan folder:** Jelas (`components/`, `context/`, `pages/`, `services/`, `styles/`, `utils/`).
- **Dependency (`package.json`):** Sangat ramping (`react`, `react-dom`, `react-router-dom`, `@vitejs/plugin-react`, `vite`); tidak ditemukan dependency tidak terpakai.
- **Konfigurasi Vite (`vite.config.js`):** `base: "./"` sudah tepat untuk GitHub Pages subpath (`/Gadgetory/`) maupun deployment root Vercel.
- **Catatan minor:** Duplikasi logika feedback *Add to Cart* (`T-05`) dan file dokumen prompt di `docs/Build a full-screen hero for Fellga.txt` (tidak mengganggu build, aman dibiarkan atau dirapikan).

## 5. Evaluasi Routing, API, & Shopping Cart

- **Routing (`App.jsx`, `whatsapp.js`):** `HashRouter` dipakai konsisten untuk `/`, `/catalog` (dengan query param `?category=`), `/product/:id`, `/cart`, dan fallback `* -> /`. `normalizeBasePath` di `whatsapp.js` aman untuk subpath GitHub Pages maupun root domain.
- **Data & API (`productApi.js`, `ProductContext.jsx`, `SafeImage.jsx`, `imageMapper.js`):** Satu fetch terpusat dengan `AbortController`, dipakai bersama oleh seluruh halaman tanpa request duplikat. Fallback gambar satu arah mencegah infinite loop.
- **Shopping Cart & `localStorage` (`CartContext.jsx`, `cartStorage.js`, `ShoppingCartPage.jsx`):** Key tunggal `gadgetory_cart`, lazy restore sebelum render pertama, `lastSerializedRef` mencegah penulisan ulang tidak perlu, validasi tipe/ID/duplikasi/clamp stok ketat, tidak menyimpan harga Rupiah hasil konversi, dan menolak produk `stock === 0`.

## 6. Status Temuan Legacy (`F-16` sampai `F-21`)

| ID | Status | Bukti |
|---|---|---|
| **F-16** | **STILL OPEN** | 17 selector lama masih ada di `global.css`, ditambah duplikasi `.product-card` dan `.skeleton-shimmer` (`T-01`, `T-02`). |
| **F-17** | **RESOLVED** | Komentar referensi `Fellgate` sudah bersih dari seluruh file `src/`; copy Hero sudah diperbarui. |
| **F-18** | **RESOLVED** | `HeroSection.jsx:529-546` kini menampilkan `Lihat Detail` (mengarah ke `/product/${activeProduct.id}`) berdampingan dengan `Tambah ke Keranjang`. |
| **F-19** | **STILL OPEN** | `katalog.html` masih ada di root dan identik 100% dengan `docs/legacy/katalog-v1.html` (`T-03`). |
| **F-20** | **PARTIALLY RESOLVED** | Token rating sudah dipindah ke `tokens.css` (`F-13`), namun `--gd-*`, hex status/latar, dan radius `4px`/`6px`/`16px` masih duplikat atau hardcoded (`T-04`). |
| **F-21** | **NEEDS VERIFICATION** | Pengujian klik dan visual langsung di browser (`390px`, `768px`, `1024px`, `1440px`) belum memiliki bukti eksekusi pada sesi ini. |

## 7. Daftar File yang Perlu Diperhatikan

- `katalog.html` (duplikat legacy, `T-03`)
- `src/styles/global.css` (*dead CSS*, duplikasi `.product-card`, `!important`, `T-01`, `T-07`)
- `src/pages/ProductDetailPage.jsx` (efek samping impor `catalog.css`, `T-02`)
- `src/styles/hero-showcase.css` & `src/styles/tokens.css` (konsolidasi token, `T-04`)
- `src/styles/catalog.css` & `src/styles/category-showcase.css` (duplikasi `.skeleton-shimmer`, `T-02`)
- `src/components/HeroSection.jsx`, `src/components/ProductCard.jsx`, `src/pages/ProductDetailPage.jsx` (duplikasi helper *Add to Cart*, `T-05`)
- `DESIGN.md` (penyelarasan 2 baris deskripsi, `T-08`)

## 8. Rekomendasi Perbaikan Berdasarkan Prioritas

1. **Bersihkan yang cepat dan berisiko rendah dulu:** `T-03` (hapus `katalog.html` duplikat di root), `T-02` (pindahkan `.skeleton-shimmer` ke `global.css` dan hapus impor `catalog.css` dari `ProductDetailPage.jsx`), dan `T-08` (sinkronkan `DESIGN.md`).
2. **Rapikan CSS & token:** `T-01` (hapus 17 selector *dead CSS* dan duplikasi `.product-card`), `T-04` (satukan token ke `tokens.css`), dan `T-07` (hapus `!important` `.nav-cart-link`).
3. **Opsional/Refactor kecil:** `T-05` (hook bersama `useAddToCartFeedback`, sekalian menyatukan copy dari `audit-010A`), lalu verifikasi browser manual untuk menutup `F-21`.

## 9. Keterbatasan Audit

- Tool browser automation tidak tersedia pada sesi ini sehingga `F-21` tetap berstatus `NEEDS VERIFICATION`.
- Build (`npm run build`) dan `npm audit` tidak dijalankan ulang karena tidak ada perubahan kode.

