# Implementation 011B: Wave 2 — Design Token, CSS Cleanup & Legacy Files (GADGETORY)

- **Skill:** `antislop` v4.1.6
- **Mode:** `DURING`
- **Cakupan:** Hanya `W-08`, `W-06`, `W-07`, dan `W-11` sesuai `audit-010D-consolidated-roadmap.md`.
- **Di luar cakupan (tidak disentuh):** `W-09`, `W-10`, `W-12`–`W-15`, DummyJSON API, `ProductContext`, `CartContext`, `localStorage` (`gadgetory_cart`), kurs Rp18.300/USD, aturan stok habis, nomor WhatsApp placeholder `6281234567890`, `HashRouter`, dan perbaikan Prompt 11A.

## 1. Ringkasan Pekerjaan & Status

| ID | Ref Asli | Status | Ringkasan |
|---|---|---|---|
| **W-08** | `T-04`, `F-20` | **FIXED** | `tokens.css` menjadi sumber tunggal untuk warna media/shimmer (`--color-media-bg`, `--color-shimmer`) dan radius editorial `4px` (`--radius-editorial`, `--radius-card`, `--radius-control`). Alias `--gd-*` dan warna status/tombol di `hero-showcase.css` kini merujuk langsung ke token `tokens.css`. |
| **W-06** | `T-02`, `V-05` | **FIXED** | `.skeleton-shimmer` dan `@keyframes skeleton-shimmer` dipindahkan ke `global.css` (plus dukungan `prefers-reduced-motion: reduce`), duplikasi dihapus dari `catalog.css` dan `category-showcase.css`, impor `catalog.css` dihapus dari `ProductDetailPage.jsx`, serta radius visual `Detail` & `Cart` diselaraskan ke `4px` editorial lewat token. |
| **W-07** | `T-01`, `V-09`, `F-16` | **FIXED** | 18 selector *dead CSS* (`.hero*`, `.home-shortcuts*`, `.home-category*`, `.home-store-note`, `.home-cta-wrap`, `.main-section`, `.page-header`, `.controls-wrapper`, `.search-box`, `.search-input`, `.catalog-meta`) beserta media query terkait dihapus dari `global.css`. `.product-card` dan `.card-image-wrap` dipusatkan sebagai satu sumber kebenaran di `global.css`. |
| **W-11** | `T-03`, `T-08`, `F-19` | **FIXED** | File duplikat `katalog.html` (identik SHA-256 dengan `docs/legacy/katalog-v1.html`, 0 referensi aktif di `src/`/`index.html`/`vite.config.js`/`package.json`) dihapus dari root; `docs/legacy/katalog-v1.html` tetap disimpan. Dua informasi usang di `DESIGN.md` (header Catalog, efek hover `-2px`, ditambah token dan aturan radius/breakpoint terbaru) telah disinkronkan. |

## 2. Daftar File yang Diubah & Dihapus

- **Dihapus:**
  - `katalog.html` (salinan duplikat identik `docs/legacy/katalog-v1.html`).
- **Diubah:**
  - [tokens.css](file:///d:/short%20class%20dibimbing/gadgetory/src/styles/tokens.css) — menambah `--color-media-bg`, `--color-shimmer`, `--radius-editorial: 4px`; menyatukan `--radius-card` dan `--radius-control` ke `4px`; memperbarui `--shadow-card-hover`.
  - [global.css](file:///d:/short%20class%20dibimbing/gadgetory/src/styles/global.css) — menghapus *dead CSS*, memusatkan `.product-card`/`.card-image-wrap`/`.card-image` dan `.skeleton-shimmer`, serta menambahkan `.skeleton-shimmer` & `.card-image` ke `@media (prefers-reduced-motion: reduce)`.
  - [hero-showcase.css](file:///d:/short%20class%20dibimbing/gadgetory/src/styles/hero-showcase.css) — menghubungkan `--gd-*`, warna stok, tombol disabled, feedback, dan aksen teks langsung ke variabel `tokens.css`.
  - [catalog.css](file:///d:/short%20class%20dibimbing/gadgetory/src/styles/catalog.css) — menghapus duplikasi `.product-card`/`.card-image-wrap`/`.skeleton-shimmer` dan mengganti `4px` hardcoded dengan token.
  - [category-showcase.css](file:///d:/short%20class%20dibimbing/gadgetory/src/styles/category-showcase.css) — menghapus duplikasi `.skeleton-shimmer` dan mengganti hex `#F4F7FB` serta `4px` hardcoded dengan token.
  - [product-detail.css](file:///d:/short%20class%20dibimbing/gadgetory/src/styles/product-detail.css) — mengganti `border-radius: 16px` dan `6px` ke `var(--radius-card)` / `var(--radius-editorial)`.
  - [ProductDetailPage.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/pages/ProductDetailPage.jsx) — menghapus `import "../styles/catalog.css";`.
  - [DESIGN.md](file:///d:/short%20class%20dibimbing/gadgetory/DESIGN.md) — menyinkronkan token, radius `4px`, header Catalog, hover kartu produk, dan breakpoint Hero.

## 3. Token yang Dikonsolidasikan (`W-08`)

- **Baru di `tokens.css`:** `--color-media-bg: #F4F7FB`, `--color-shimmer: #EEF2F7`, `--radius-editorial: 4px`.
- **Diselaraskan di `tokens.css`:** `--radius-card: 4px`, `--radius-control: 4px`, `--shadow-card-hover: 0 8px 20px -14px rgba(15, 41, 66, 0.22)`.
- **Dihubungkan ke `tokens.css` (`hero-showcase.css`):** `--gd-ink` -> `--color-primary`, `--gd-royal` -> `--color-primary-hover`, `--gd-electric` -> `--color-accent`, `--gd-muted` -> `--color-text-muted`, `--gd-tile` -> `--color-surface-muted`, `--gd-radius-card` / `--gd-radius-ctrl` -> `--radius-editorial`, warna stok/disabled/feedback/aksen teks tanpa hex fallback duplikat.
- **Elemen yang tetap memakai `--radius-pill` (`9999px`):** `.stock-badge`, `.gd-stock`, `.detail-cat-pill`, `.cat-preview-out`, `.nav-cart-badge`, `.cart-empty-icon`, dan `.spinner`.

## 4. Selector CSS yang Dihapus (`W-07`)

Seluruh selector di bawah telah diverifikasi tidak dipakai di file JSX/JS aktif (`src/`):
- **Hero v1 lama:** `.hero`, `.hero-content`, `.hero-badge`, `.hero-cta` (dan turunannya di `@media 640px` / `1024px`).
- **Home shortcut v1 lama (digantikan `CategoryShowcase` pada Prompt 9):** `.home-shortcuts-head`, `.home-shortcuts-link`, `.home-category-grid`, `.home-category-link`, `.home-category-name`, `.home-category-action`, `.home-store-note`, `.home-cta-wrap` (dan media query terkait).
- **Layout & kontrol katalog v1 lama:** `.main-section`, `.page-header`, `.controls-wrapper`, `.search-box`, `.search-input`, `.catalog-meta` (dan media query terkait).
- **Duplikasi lintas file:** override `.product-card`/`.card-image-wrap`/`.card-image` di `catalog.css` (dipusatkan di `global.css`); `.skeleton-shimmer` di `catalog.css` & `category-showcase.css` (dipusatkan di `global.css`).

## 5. Status File Legacy (`W-11`)

- **`katalog.html` (root):** **Dihapus** (`Test-Path` = `False`). Sebelum dihapus telah diverifikasi identik byte-per-byte (SHA-256 `D0109E3B28FC3D160CAAD815A63BDD230B3148D84A54379315E047D3251BEA01`) dan tidak dipakai oleh Vite/deploy.
- **`docs/legacy/katalog-v1.html`:** **Dipertahankan** (`Test-Path` = `True`) sebagai arsip sejarah.
- *Catatan:* `README.MD` masih menyebut `katalog.html` pada panduan v1 lama; tidak diubah karena di luar daftar file aktif dan bisa diperbarui bersama pembersihan dokumentasi berikutnya bila diinginkan.

## 6. Hasil Verifikasi

- **`npm run build`:** **LULUS** (`1.10s`, `66 modules transformed`, `dist/index.html` 0.71 kB, `dist/assets/index-BFMEKUjz.css` **`48.23 kB`** turun `3.76 kB` dari `51.99 kB`, `dist/assets/index-fGR150wj.js` 238.09 kB).
- **`npm audit`:** **LULUS** (`found 0 vulnerabilities`).
- **Pemeriksaan tunggal selector bersama:**
  - `.skeleton-shimmer`: hanya di `global.css` (definisi utama + `@media prefers-reduced-motion`).
  - `.product-card`: hanya di `global.css`.
- **Keterbatasan pengujian visual & responsivitas (`390px`, `768px`, `1024px`, `1440px`):** Tool browser automation / screenshot tidak tersedia pada sesi ini, sehingga uji visual langsung pada Home, Category Showcase, Catalog, Product Detail, dan Shopping Cart masih perlu dilakukan manual di browser.

## 7. Temuan Tertunda & Konfirmasi Bisnis

- **Belum dikerjakan (menunggu persetujuan):** `W-09`, `W-10`, dan `W-12`–`W-15` (Prompt 11C), nomor WhatsApp resmi (`F-04`), pembaruan `README.MD`, serta uji visual browser manual (`F-21`).
- **Konfirmasi bisnis:** Integrasi DummyJSON, `ProductContext`, `CartContext` (`gadgetory_cart`), kurs `Rp18.300/USD`, aturan `stock === 0`, `SafeImage`, `HashRouter`, WhatsApp placeholder `6281234567890`, dan seluruh perbaikan aksesibilitas/responsivitas Prompt 11A tetap utuh.

