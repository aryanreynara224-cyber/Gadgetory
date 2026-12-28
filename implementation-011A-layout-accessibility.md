# Implementation 011A: Wave 1 — Layout & Accessibility (GADGETORY)

- **Skill:** `antislop` v4.1.6
- **Mode:** `DURING`
- **Cakupan:** Hanya `W-01`, `W-02`, `W-03`, `W-04`, dan `W-05` sesuai `audit-010D-consolidated-roadmap.md`.
- **Di luar cakupan (tidak disentuh):** `W-06` sampai `W-15`, DummyJSON API, `ProductContext`, `CartContext`, `localStorage` (`gadgetory_cart`), kurs Rp18.300/USD, aturan stok habis, nomor WhatsApp placeholder `6281234567890`, dan `HashRouter`.

## 1. Status Pekerjaan

| ID | Ref Asli | Status | Ringkasan Solusi |
|---|---|---|---|
| **W-01** | `V-01` | **FIXED** | Seluruh query mode bertumpuk diselaraskan ke satu `@media (max-width: 959px), (max-aspect-ratio: 13/9)`. Pada mode bertumpuk, `.gd-hero` beralih ke `container-type: inline-size; height: auto; overflow-x: clip; overflow-y: visible;` sehingga tinggi mengikuti konten tanpa memotong `.gd-card`. `.gd-stage` diberi `overflow: hidden` agar gambar perspektif tetap rapi di area panggungnya. |
| **W-02** | `V-02` | **FIXED** | `.nav-cart-badge` (`global.css`), `.detail-breadcrumb a:hover`, dan `.card-title-link:hover .product-title` (`product-detail.css`) diperbarui menggunakan `var(--color-accent-text)` (`#0369A1`). |
| **W-03** | `V-03` | **FIXED** | Pada `HeroSection.jsx`, desktop sempit (`!st.stacked && st.W < 1200`) kini memakai `baseRatio = 0.45` dan `xRatio = 0.51` (memberi jarak positif ~`46.5px` dari `.gd-card` pada `1024px`). Pada `hero-showcase.css`, `.gd-card-actions` menumpuk 1 kolom secara default di desktop dan beralih ke `auto 1fr` pada `@container (width >= 1380px)`. Ditambahkan penyesuaian tinggi untuk `@media (min-width: 960px) and (max-height: 760px)`. |
| **W-04** | `V-06`, `V-07` | **FIXED** | `.retry-btn` (`global.css`) diperbarui ke `min-height: 44px; min-width: 44px; display: inline-flex; align-items: center; justify-content: center;`. `.detail-related-link` (`product-detail.css`) diperbarui ke `display: inline-flex; align-items: center; min-height: 44px; padding: 6px 0;`. Blok `@media (prefers-reduced-motion: reduce)` ditambahkan pada `product-detail.css` untuk `.detail-breadcrumb a`, `.detail-main-img`, `.detail-thumb-btn`, dan `.detail-back-btn`. |
| **W-05** | `V-04` | **FIXED** | `overflow-x: hidden` pada `body` (`global.css`) diganti menjadi `overflow-x: clip` agar pencegahan overflow tetap aktif tanpa membentuk scroll container baru yang berisiko mengganggu `position: sticky`. |

## 2. File yang Diubah

- [HeroSection.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/components/HeroSection.jsx) — penyesuaian `baseRatio` dan `xRatio` pada desktop `< 1200px` (`W-03`).
- [hero-showcase.css](file:///d:/short%20class%20dibimbing/gadgetory/src/styles/hero-showcase.css) — penyelarasan breakpoint mode bertumpuk, `container-type: inline-size`, `overflow-y: visible`, `.gd-stage { overflow: hidden }`, penataan `.gd-card-actions`, dan penyesuaian tinggi laptop pendek (`W-01`, `W-03`).
- [global.css](file:///d:/short%20class%20dibimbing/gadgetory/src/styles/global.css) — `overflow-x: clip` pada `body`, kontras `.nav-cart-badge` (`--color-accent-text`), dan `min-height: 44px` pada `.retry-btn` (`W-02`, `W-04`, `W-05`).
- [product-detail.css](file:///d:/short%20class%20dibimbing/gadgetory/src/styles/product-detail.css) — kontras hover breadcrumb & judul kartu (`--color-accent-text`), `min-height: 44px` pada `.detail-related-link`, dan `@media (prefers-reduced-motion: reduce)` (`W-02`, `W-04`).

Tidak ada file baru yang dibuat atau dihapus.

## 3. Hasil Verifikasi Teknis

- **`npm run build`:** **LULUS** (`1.38s`, `66 modules transformed`, `dist/index.html` 0.71 kB, `dist/assets/index-ZpahXX-o.css` 51.99 kB, `dist/assets/index-Cuydf1QM.js` 238.09 kB).
- **`npm audit`:** **LULUS** (`found 0 vulnerabilities`).
- **Kontras WCAG AA (`W-02`):**
  - `.nav-cart-badge`: `#FFFFFF` di atas `#0369A1` = **`5.93:1`** (sebelumnya `4.10:1`).
  - `.detail-breadcrumb a:hover`: `#0369A1` di atas `#F8FAFC` = **`5.67:1`** (sebelumnya `3.91:1`).
  - `.card-title-link:hover .product-title`: `#0369A1` di atas `#FFFFFF` = **`5.93:1`** (sebelumnya `4.10:1`).
- **Perhitungan Breakpoint & Clearance (`W-01`, `W-03`):**
  - `390px` & `768px`: mode bertumpuk aktif lewat satu ambang `@media (max-width: 959px), (max-aspect-ratio: 13/9)`, `ref={sideRef}` tetap `display: none`, tinggi `.gd-hero` tumbuh alami.
  - `1024px × 620px`: `base = 279px`, `x0 = 522px`, tepi kiri produk depan = `382.5px`, tepi kanan `.gd-col` = `323px` (clearance ~**`59.5px`** tanpa overlap).
  - `1440px`: tetap memakai `BASE_DESKTOP = 0.51`, `x0 = 0.46`, dan dual-CTA berdampingan (`auto 1fr`).
- **Touch target & Reduced motion (`W-04`):** `.retry-btn` dan `.detail-related-link` minimal `44px`; transisi di `product-detail.css` berhenti saat `prefers-reduced-motion: reduce`.

## 4. Pengujian yang Belum Dapat Dilakukan

Tool browser automation / screenshot **tidak tersedia** dalam sesi ini, sehingga verifikasi visual langsung dan uji klik/scroll nyata (`R-35`) masih perlu dijalankan secara manual pada browser:
1. Cek `390px` & `768px`: pastikan `.gd-card` dan kontrol carousel di Hero tidak terpotong.
2. Cek `1024px` (termasuk tinggi pendek ~`680px–720px`): pastikan produk depan tidak menyentuh `.gd-card` dan kedua tombol CTA terbaca jelas.
3. Cek `1440px`: pastikan komposisi Hero 4 sudut tetap seimbang dan kedua CTA berdampingan rapi.
4. Cek *scroll* sticky pada **Catalog control bar** (`top: 64px`) dan **Cart summary** (`top: 88px`) dengan `overflow-x: clip`.
5. Cek dukungan `overflow-x: clip` pada browser target (Chrome/Edge/Firefox/Safari versi modern semua mendukung; Safari < 16 adalah satu-satunya pengecualian lawas).

## 5. Potensi Regresi / Risiko Tersisa

- Pada desktop `1024px × 620px` yang sangat pendek, dua tombol CTA bertumpuk 1 kolom menambah tinggi `.gd-card` sekitar `52px`; penyesuaian `@media (min-width: 960px) and (max-height: 760px)` sudah memperkecil `max-height` `.gd-tile` (`152px`) dan margin `.gd-h1` untuk mengimbanginya — tetap perlu dicek secara visual.
- `W-06` sampai `W-15` belum dikerjakan (menunggu tahap berikutnya).

