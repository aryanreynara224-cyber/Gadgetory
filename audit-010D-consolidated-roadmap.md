# Audit 010D: Consolidated Final Audit & Implementation Roadmap (GADGETORY)

- **Skill:** `antislop` v4.1.6
- **Mode:** `AFTER` (konsolidasi saja, tidak ada kode, CSS, komponen, konfigurasi, maupun dokumentasi yang diubah)
- **Sumber:** `audit-010A-copywriting.md`, `audit-010B-visual-responsive.md`, `audit-010C-technical-legacy.md`, `anti-slop/audit-001-2026-12-24.md`
- **Build & `npm audit`:** Tidak dijalankan karena tidak ada perubahan kode.

## 1. Ringkasan Keseluruhan Audit

Kondisi GADGETORY saat ini **sehat secara arsitektur dan aman dari sisi dependency**, bebas em dash (`R-02`), bebas buzzword/statistik/testimoni fiktif, dan telah memiliki fondasi `HashRouter`, `ProductContext`, `CartContext` (`gadgetory_cart`), `SafeImage`, serta editorial *Hero* & *Category Showcase* yang kuat.

Tidak ada bug crash atau error build. Fokus perbaikan menuju rilis berada pada:
1. **Bug responsivitas & aksesibilitas terukur (P0):** container-query clipping Hero, celah breakpoint `960–979px`, overlap `1024px`, 3 celah kontras WCAG AA, `prefers-reduced-motion` di Detail, dan 2 target sentuh `< 44px`.
2. **Konsistensi visual, token, copywriting teknis, & kebersihan legacy (P1):** *dead CSS*, impor `catalog.css` di `ProductDetailPage`, duplikasi token `--gd-*`, duplikasi `katalog.html`, copywriting teknis yang bocor ke pelanggan, dan penyeragaman feedback *Add to Cart*.

## 2. Jumlah Temuan per Kategori & Prioritas

*(Setelah deduplikasi lintas 10A, 10B, 10C, dan temuan legacy 001.)*

| Kategori | P0 | P1 | P2 | Deferred / N/A | Total |
|---|---:|---:|---:|---:|---:|
| **A. Copywriting & Microcopy** | 0 | 2 | 1 | 1 (grup 4 `REVIEW`) | 4 |
| **B. Visual, UI/UX & Accessibility** | 4 | 1 | 1 | 0 | 6 |
| **C. Technical, CSS & Legacy** | 0 | 4 | 2 | 4 (`F-04`, `F-21`, `T-09`, `F-17/F-18`) | 10 |
| **Total Pekerjaan Gabungan** | **4** | **7** | **4** | **5** | **20** |

## 3. Daftar Pekerjaan P0 (Wajib Sebelum Rilis)

| ID Kerja | Ref Asli | Kategori | Ringkasan Masalah & Perbaikan | File Utama |
|---|---|---|---|---|
| **W-01** | `V-01` | Visual/Resp | Bug `container-type: size` + `height: auto` + `overflow: hidden` dan celah breakpoint `@container` (`< 960px`) vs `@media` (`<= 979px`). Samakan ambang, ubah ke `container-type: inline-size` & `overflow-y: visible` di mode bertumpuk. | `src/styles/hero-showcase.css` |
| **W-02** | `V-02` | Aksesibilitas | Kontras `< 4.5:1` pada `.nav-cart-badge` (`4.10:1`), `.detail-breadcrumb a:hover` (`3.91:1`), dan `.card-title-link:hover .product-title` (`4.10:1`). Ganti ke `var(--color-accent-text)` (`#0369A1` -> `5.67:1`–`5.93:1`). | `src/styles/global.css`, `src/styles/product-detail.css` |
| **W-03** | `V-03` | Visual/Resp | Overlap ~`17.5px` produk depan Hero dengan `.gd-card` pada laptop `1024px`, tinggi `.gd-col` ketat di `620px`, dan tombol `"Tambah ke Keranjang"` sempit. Sesuaikan `x0` / `BASE_DESKTOP` dan beri ruang tombol. | `src/components/HeroSection.jsx`, `src/styles/hero-showcase.css` |
| **W-04** | `V-06`, `V-07` | Aksesibilitas | Target sentuh `.retry-btn` (`~42.4px`) dan `.detail-related-link` (`~22px`) di bawah `44px`; `product-detail.css` belum punya `@media (prefers-reduced-motion: reduce)`. | `src/styles/global.css`, `src/styles/product-detail.css` |

## 4. Daftar Pekerjaan P1 (Sangat Disarankan)

| ID Kerja | Ref Asli | Kategori | Ringkasan Masalah & Perbaikan | File Utama |
|---|---|---|---|---|
| **W-05** | `V-04` | Visual/Resp | Ganti `overflow-x: hidden` pada `body` menjadi `overflow-x: clip` agar `position: sticky` di Catalog & Cart stabil lintas browser. | `src/styles/global.css` |
| **W-06** | `T-02`, `V-05` | Tech/Visual | Pindahkan `.skeleton-shimmer` ke `global.css`, hapus impor `catalog.css` dari `ProductDetailPage.jsx`, dan selaraskan konvensi radius antarhalaman. | `src/styles/global.css`, `src/styles/catalog.css`, `src/styles/category-showcase.css`, `src/pages/ProductDetailPage.jsx`, `src/styles/product-detail.css` |
| **W-07** | `T-01`, `V-09`, `F-16` | Tech/CSS | Hapus 17 selector *dead CSS* di `global.css` dan pusatkan style `.product-card` / `.card-image-wrap` di satu sumber. | `src/styles/global.css`, `src/styles/catalog.css` |
| **W-08** | `T-04`, `F-20` | Tech/Tokens | Satukan token `--gd-*`, hex status/latar (`#DCFCE7`, `#166534`, `#FEE2E2`, `#991B1B`, `#F4F7FB`, `#EEF2F7`), dan radius (`4px`, `6px`, `16px`) ke `tokens.css`. | `src/styles/tokens.css`, `src/styles/hero-showcase.css`, `src/styles/catalog.css`, `src/styles/category-showcase.css`, `src/styles/product-detail.css` |
| **W-09** | `10A-M1..M5` | Copywriting | Perbaiki 5 copywriting **Medium**: jargon `"Studio"` & klaim `"terbaru"` di Hero loading, error HTTP teknis di `productApi.js`, parameter `ID` di Detail, kalimat pembuka berulang di Cart, dan istilah `localStorage` di `CartContext.jsx`. | `HeroSection.jsx`, `productApi.js`, `ProductDetailPage.jsx`, `ShoppingCartPage.jsx`, `CartContext.jsx` |
| **W-10** | `T-05`, `10A-L2`, `10A-L12` | Tech/Copy | Ekstrak helper/hook kecil `useAddToCartFeedback` (opsional ringan) atau seragamkan wording tombol `Maks. Stok (X)`, feedback `Ditambahkan (X/Y di keranjang)`, tautan `Lihat Keranjang`, dan pesan batas stok di Cart. | `HeroSection.jsx`, `ProductCard.jsx`, `ProductDetailPage.jsx`, `ShoppingCartPage.jsx` |
| **W-11** | `T-03`, `F-19`, `T-08` | Legacy/Docs | Hapus salinan duplikat `katalog.html` di root (sudah identik dengan `docs/legacy/katalog-v1.html`) dan sinkronkan 2 baris `DESIGN.md` yang tertinggal. | `katalog.html`, `DESIGN.md` |

## 5. Daftar Pekerjaan P2 (Opsional)

| ID Kerja | Ref Asli | Kategori | Ringkasan | File Utama |
|---|---|---|---|---|
| **W-12** | `10A-L1, L3, L5, L6, L9..L11, L13` | Copywriting | Hapus `"Aksesori pelengkap perangkat."`, hapus `"preview"` di `sr-only`, hapus `aria-label` duplikat di `SearchFilter`, ubah `"Quantity"` -> `"Jumlah"`, rapikan `"Lihat Semua Katalog"` / `"Lanjut Lihat Katalog"`, copy empty Cart, dan heading error/empty Hero. | `CategoryShowcase.jsx`, `SearchFilter.jsx`, `ProductDetailPage.jsx`, `ShoppingCartPage.jsx`, `HeroSection.jsx` |
| **W-13** | `V-08` | Visual/Resp | Tampilkan scrollbar tipis atau indikator geser visual pada `.filter-row` di layar `390px`. | `src/styles/global.css` |
| **W-14** | `T-07` | Tech/CSS | Hapus `!important` pada `.nav-cart-link` dengan selector `.nav-links .nav-cart-link`. | `src/styles/global.css` |
| **W-15** | `T-06` | Tech/API | Pertimbangkan `Promise.allSettled` di `productApi.js` agar kegagalan 1 kategori tidak menjatuhkan seluruh katalog. | `src/services/productApi.js` |

## 6. Deferred / Not Applicable

| Item / Ref | Status | Alasan |
|---|---|---|
| **`F-04`** (`WHATSAPP_NUMBER = "6281234567890"`) | **DEFERRED** | Menunggu nomor WhatsApp resmi pemilik toko. |
| **`F-21`** (Uji visual/klik browser) | **NEEDS VERIFICATION** | Tool browser automation tidak tersedia di sesi ini; dilakukan setelah Prompt 11 selesai. |
| **4 item `REVIEW` (`10A`)**: 3 caption kategori (`CategoryShowcase.jsx:11,16,21`), fallback `"Umum"` (`ProductCard.jsx:25`), `{reviewCount} ulasan` (`ProductDetailPage.jsx:293`), `"UMKM"` (`Footer.jsx:5`) | **DEFERRED** | Bergantung pada preferensi brand & rencana fitur ulasan pemilik proyek. |
| **`T-09`** (Sync antar-tab `storage` event & skrip lint/test) | **DEFERRED** | Peningkatan jangka panjang di luar stabilitas rilis saat ini. |
| **`F-17` & `F-18`** | **NOT APPLICABLE (RESOLVED)** | Sudah selesai diperbaiki pada Prompt 9 dan Copywriting Polish. |

## 7. Pemetaan ID Temuan Asli ke Pekerjaan Gabungan

- **`audit-010A-copywriting.md`:** 5 Medium (`HeroSection`, `productApi`, `ProductDetailPage`, `ShoppingCartPage`, `CartContext`) -> **W-09**; feedback konsistensi & batas stok -> **W-10**; sisa `REMOVE`/`REFINE` Low -> **W-12**; 4 `REVIEW` -> **Deferred**.
- **`audit-010B-visual-responsive.md`:** `V-01` -> **W-01**; `V-02` -> **W-02**; `V-03` -> **W-03**; `V-04` -> **W-05**; `V-05` -> **W-06**; `V-06` & `V-07` -> **W-04**; `V-08` -> **W-13**; `V-09` -> **W-07**.
- **`audit-010C-technical-legacy.md` & `audit-001`:** `T-01`/`F-16` -> **W-07**; `T-02` -> **W-06**; `T-03`/`F-19` -> **W-11**; `T-04`/`F-20` -> **W-08**; `T-05` -> **W-10**; `T-06` -> **W-15**; `T-07` -> **W-14**; `T-08` -> **W-11**; `T-09` -> **Deferred**; `F-04` -> **Deferred**; `F-17`/`F-18` -> **Resolved**; `F-21` -> **Needs Verification**.

## 8. Urutan Implementasi Prompt 11 (Hemat Kuota & Aman)

Dapat dieksekusi dalam **1 tahap terstruktur** (atau 2 gelombang jika ingin meninjau per bagian):

1. **Gelombang 1 — Bug Layout & Aksesibilitas (P0 + `W-05`):**
   - `W-01`, `W-02`, `W-03`, `W-04`, `W-05`.
2. **Gelombang 2 — CSS, Token, & Pembersihan Legacy (P1):**
   - `W-08` (satukan token di `tokens.css` dulu sebelum merapikan CSS lain), lanjut `W-06` (`.skeleton-shimmer` & radius), `W-07` (hapus *dead CSS* + duplikasi `.product-card`), dan `W-11` (hapus `katalog.html` + sinkronkan `DESIGN.md`).
3. **Gelombang 3 — Copywriting & Helper Bersama (P1 + P2 yang disetujui):**
   - `W-09`, `W-10`, dan (bila disetujui) `W-12`, `W-13`, `W-14`.
4. **Verifikasi Akhir:** `npm run build`, `npm audit`, cek tidak ada regresi, lalu daftar uji browser manual (`F-21`).

## 9. Risiko & Dependensi

- **Dependensi urutan CSS:** Jalankan **`W-08` sebelum `W-06`/`W-07`** agar nilai token di `tokens.css` sudah lengkap sebelum menghapus override dan *dead CSS*.
- **Risiko `W-06` (`ProductDetailPage` melepas `catalog.css`):** Pastikan `.product-card` di `detail-related` tetap rapi dan konsisten setelah pemindahan style kartu ke satu sumber (`W-07`).
- **Risiko `W-01` (Hero stacked):** Pastikan `ref={sideRef}` tetap ter-mount dan tersembunyi via `display: none` pada mode bertumpuk agar deteksi `st.stacked` di `HeroSection.jsx` tetap akurat.
- **Risiko `W-11` (hapus `katalog.html`):** Pastikan tidak ada tautan aktif yang mengarah ke `katalog.html` (sudah diverifikasi: 0 referensi di `src/`).

## 10. Fitur & Keputusan Bisnis yang Wajib Dilindungi

- DummyJSON API & 4 kategori (`smartphones`, `laptops`, `tablets`, `mobile-accessories`).
- Kurs tetap `Rp18.300/USD` (disimpan USD asli, diformat lewat `formatRupiah()`).
- Aturan `stock === 0` tetap terlihat berlabel `"Stok Habis"` dan tidak bisa masuk keranjang.
- Product Detail Page, Shopping Cart CRUD, dan `localStorage` key `gadgetory_cart`.
- Search, category filter (`?category=`), sorting, dan reset.
- Hero Showcase (5 produk, drag, arrow, keyboard, ticks, tanpa autoplay) & Category Showcase.
- `HashRouter`, `base: "./"` (GitHub Pages & Vercel), `SafeImage` & Local Image Assets.
- Nomor WhatsApp placeholder `6281234567890` & identitas visual `DESIGN.md`.

## 11. Daftar Pengujian Setelah Implementasi Prompt 11

1. `npm run build` dan `npm audit` (0 error, 0 vulnerabilities).
2. **Hero (`390px`, `768px`, `1024px`, `1440px`):** tidak ada clipping `.gd-card`, tidak ada overlap produk depan di `1024px`, transisi mulus di rentang `960–979px`, tombol `Lihat Detail` + `Tambah ke Keranjang` tetap terbaca.
3. **Navigasi & Sticky (`390px`, `1024px`, `1440px`):** `.nav-cart-badge` kontras tajam, sticky control bar Catalog & sticky summary Cart menempel normal dengan `overflow-x: clip`.
4. **Catalog & Detail:** search, filter `?category=`, sorting, reset, kartu `detail-related` rapi setelah melepas `catalog.css`, target sentuh `.retry-btn` & `.detail-related-link` `>= 44px`, `prefers-reduced-motion` aktif.
5. **Cart & Persistensi:** `+`/`-`, batas stok, hapus item (`Escape`/batal/ya), kosongkan keranjang, refresh halaman, pesan feedback seragam & tanpa istilah teknis `localStorage`.
6. **Legacy & Copy:** pastikan `katalog.html` tidak ada di root (tersedia di `docs/legacy/katalog-v1.html`), `0` em dash, dan `DESIGN.md` sinkron.

