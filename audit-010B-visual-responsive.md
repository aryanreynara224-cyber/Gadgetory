# Audit 010B: Lean Visual, UI/UX, Responsive & Accessibility Audit (GADGETORY)

- **Skill:** `antislop` v4.1.6
- **Mode:** `AFTER` (audit saja, tidak ada kode, CSS, komponen, maupun business logic yang diubah)
- **Acuan:** `DESIGN.md`, `.agents/skills/antislop/SKILL.md`, inspeksi CSS/JSX aktual (`tokens.css`, `global.css`, `hero-showcase.css`, `category-showcase.css`, `catalog.css`, `product-detail.css`, `cart.css`)
- **Build & `npm audit`:** Tidak dijalankan karena tidak ada perubahan kode.
- **Pengujian Visual Browser:** **Tidak tersedia pada sesi ini** (lihat bagian *6. Keterbatasan Pengujian*). Seluruh temuan berbasis inspeksi kode dan perhitungan matematis CSS/kontras.

## 1. Ringkasan Kondisi Visual

Identitas editorial GADGETORY (`#0F2942`, `#1E3A8A`, `#0284C7`, `#0369A1`, `#15803D`, `#F8FAFC`, `Plus Jakarta Sans` + `Inter`) sudah kuat dan konsisten pada **Homepage (Hero & Category Showcase)** serta **Catalog Page**.

Area utama yang masih terasa kurang menyatu adalah:
- **Inkonsistensi skala `border-radius` lintas halaman:** `Home` & `Catalog` memakai sudut tajam editorial `4px`, `Shopping Cart` memakai `12px`/`8px`, sedangkan `Product Detail` mencampur `16px`/`12px`/`8px`/`9999px` dengan kartu produk terkait `4px` akibat impor `catalog.css`.
- **Risiko *cascade* dan *dead CSS* di `global.css`:** aturan lama dan duplikasi `.product-card` masih tersisa sehingga berpotensi menimbulkan ketidaksinkronan gaya antar halaman.

## 2. Ringkasan Responsivitas (`390px`, `768px`, `1024px`, `1440px`)

| Breakpoint | Status Inspeksi CSS | Catatan Utama |
|---|---|---|
| **390px (Mobile)** | Perlu perbaikan | `.gd-hero` memakai `container-type: size` bersama `height: auto` dan `overflow: hidden` (rawan memotong `.gd-card`). `.filter-row` menyembunyikan scrollbar tanpa indikator geser visual. Navbar, Category Showcase (*scroll-snap* `74%`), dan Shopping Cart (1 kolom, stepper `128px`) tersusun rapi secara struktural. |
| **768px (Tablet)** | Perlu perbaikan | Potensi *clipping* yang sama pada `.gd-hero` di mode bertumpuk. Category Showcase (2 kolom), Catalog (2 kolom), dan Shopping Cart (3 kolom detail) proporsional. |
| **1024px (Laptop)** | Perlu perbaikan | Celah *breakpoint* `960px–979px` antara `@container` dan `@media` di `.gd-hero`. Pada `1024px`, produk depan Hero berpotensi tumpang tindih ~`17px` dengan `.gd-card`, dan `"Tambah ke Keranjang"` berisiko terbungkus 2 baris di kolom `280px`. |
| **1440px (Desktop)** | Baik | Komposisi Hero 4 sudut memiliki ruang lega (~`67px` antara kartu dan produk depan), Category Showcase & Catalog tampil 4 kolom, sticky control bar Catalog (`top: 64px`) dan sticky summary Cart (`top: 88px`) sejajar rapi. |

## 3. Ringkasan Aksesibilitas

- **Status perbaikan sebelumnya (`F-01` s.d. `F-08` & `F-09` s.d. `F-15`):** Sebagian besar masih terjaga (teks aksen utama `#0369A1`, tanpa em dash, `aria-hidden` pada `.gd-fig[data-back]`, `:focus-visible` mencakup `a`/`button`/`input`/`select`/`[tabindex]`, `fetchPriority="high"` hanya untuk hero aktif, glassmorphism hanya pada `.gd-card`, token rating terpusat di `tokens.css`, alur *stacked flex column* pada Hero).
- **Regresi/celah yang ditemukan:**
  1. Kontras teks putih di atas badge keranjang Navbar (`#0284C7`) dan dua state `:hover` di `product-detail.css` berada di bawah WCAG AA (`4.5:1`).
  2. `product-detail.css` belum memiliki blok `@media (prefers-reduced-motion: reduce)`.
  3. `.retry-btn` (`~42.4px`) dan `.detail-related-link` (`~22px`) masih di bawah target sentuh `44x44px`.

## 4. Temuan Audit

### Prioritas High

1. **V-01 — Bug `container-type: size` + `height: auto` dan celah breakpoint pada Hero Showcase**
   - **Lokasi:** `src/styles/hero-showcase.css:29-31, 578, 676-682`
   - **Kondisi aktual:** `.gd-hero` menetapkan `container-type: size` dan `overflow: hidden`. Pada `@media (max-width: 979px), (max-aspect-ratio: 37/25)`, `.gd-hero` diubah ke `height: auto`, namun containment `size` mengabaikan tinggi intrinsik konten. Selain itu, ambang `@container` (`width < 960px` / `aspect-ratio < 13/9`) berbeda dari `@media` (`max-width: 979px` / `max-aspect-ratio: 37/25`).
   - **Dampak:** Pada mobile/tablet (`390px`, `768px`) atau saat teks membesar, bagian bawah `.gd-card` berisiko terpotong. Pada rentang lebar `960px–979px` (atau rasio `1.444–1.48`), `.gd-hero` masuk mode flex sementara elemen anak tetap `position: absolute`.
   - **Rekomendasi spesifik:** Samakan ambang `@container` dan `@media`, lalu pada mode bertumpuk ubah `.gd-hero` ke `container-type: inline-size;` (dan hindari `cqh` pada komponen bertumpuk) serta `overflow-y: visible` agar tinggi mengikuti isi secara aman.

2. **V-02 — Kontras di bawah WCAG AA pada `.nav-cart-badge` dan dua state `:hover` di `product-detail.css`**
   - **Lokasi:** `src/styles/global.css:154-166`, `src/styles/product-detail.css:26-28, 368-370`
   - **Kondisi aktual:**
     - `.nav-cart-badge` (`11px`): `#FFFFFF` di atas `#0284C7` = **`4.10:1`**.
     - `.detail-breadcrumb a:hover`: `#0284C7` di atas `#F8FAFC` = **`3.91:1`**.
     - `.card-title-link:hover .product-title`: `#0284C7` di atas `#FFFFFF` = **`4.10:1`**.
   - **Dampak:** Gagal standar WCAG AA (`4.5:1` untuk teks normal), menyulitkan pengguna dengan kontras rendah.
   - **Rekomendasi spesifik:** Ganti latar `.nav-cart-badge` ke `var(--color-accent-text)` (`#0369A1`, menghasilkan **`5.93:1`**) dan kedua state `:hover` ke `var(--color-accent-text)` (`5.67:1` dan `5.93:1`).

### Prioritas Medium

3. **V-03 — Potensi tumpang tindih & tombol sempit di Hero Showcase pada laptop `1024px`**
   - **Lokasi:** `src/components/HeroSection.jsx:78`, `src/styles/hero-showcase.css:21, 29, 364-368`
   - **Kondisi aktual:** Pada `1024px × 650px`, `base = 331px` dan `x0 = 471px` menempatkan sisi kiri produk utama di `305.5px`, sedangkan `.gd-col` mencapai `43 + 280 = 323px` (tumpang tindih ~`17.5px`). Di dalam `.gd-card`, lebar bersih `~254px` dibagi `auto 1fr` sehingga `"Tambah ke Keranjang"` mendapat `~150px` dan berpotensi turun ke 2 baris dalam tombol `44px`. Selain itu tinggi `.gd-col` (`~540px–560px`) sangat ketat di tinggi hero `620px`.
   - **Dampak:** Di layar laptop pendek (`1024×680–720`), tepi produk depan dapat menyentuh tepi kartu dan feedback keranjang berisiko terpotong oleh `overflow: hidden`.
   - **Rekomendasi spesifik:** Geser `x0` desktop sedikit ke kanan (mis. `0.50` untuk lebar `< 1200px`) atau sesuaikan `BASE_DESKTOP`, serta ubah `.gd-card-actions` menjadi `grid-template-columns: 1fr` saat kolom sempit (atau beri ruang lebih pada baris tombol).

4. **V-04 — `overflow-x: hidden` pada `body` berisiko mengganggu `position: sticky`**
   - **Lokasi:** `src/styles/global.css:17` (`body`), `src/styles/catalog.css:434-438`, `src/styles/cart.css:458-461`
   - **Kondisi aktual:** `body` memakai `overflow-x: hidden` sementara `CatalogPage` dan `ShoppingCartPage` mengandalkan `position: sticky`.
   - **Dampak:** Di beberapa mesin browser (Chromium/Safari), `overflow-x: hidden` pada `body` dapat mengubah perilaku scroll container dan membuat sticky control bar tidak menempel dengan konsisten.
   - **Rekomendasi spesifik:** Ganti `overflow-x: hidden` pada `body` menjadi `overflow-x: clip` agar pencegahan overflow tetap aktif tanpa membentuk scroll container baru.

5. **V-05 — Inkonsistensi radius dan style badge kategori antara `Home`/`Catalog`, `Product Detail`, dan `Shopping Cart`**
   - **Lokasi:** `src/styles/product-detail.css:51, 70, 145, 198, 285`, `src/styles/cart.css`, `src/pages/ProductDetailPage.jsx:11`
   - **Kondisi aktual:** `Home` & `Catalog` memakai sudut tajam `4px` (tanpa pil kategori di `ProductCard`), sementara `Product Detail` mengimpor `catalog.css` (sehingga kartu produk terkait jadi `4px`) tetapi panel utamanya tetap `16px`/`12px`/`8px` dengan pil `.detail-cat-pill` (`9999px`).
   - **Dampak:** Perpindahan antar halaman terasa sedikit berbeda secara sistem visual meski berada di satu produk yang sama.
   - **Rekomendasi spesifik:** Putuskan satu konvensi radius yang dicatat di `DESIGN.md` (mis. mempertahankan `12px/8px` di Detail/Cart dan membatasi override `catalog.css` hanya untuk `.catalog-page`, atau menyelaraskan sudut ke `4px` secara merata).

6. **V-06 — `prefers-reduced-motion: reduce` belum mencakup `product-detail.css`**
   - **Lokasi:** `src/styles/product-detail.css:23, 83, 111, 290`
   - **Kondisi aktual:** Tidak ada blok `@media (prefers-reduced-motion: reduce)` pada `product-detail.css`, sehingga transisi hover breadcrumb, fade gambar utama, thumbnail, dan tombol kembali tetap berjalan.
   - **Dampak:** Belum sepenuhnya konsisten dengan `R-39` dan `DESIGN.md` bagi pengguna yang mengaktifkan pengurangan gerak.
   - **Rekomendasi spesifik:** Tambahkan blok `@media (prefers-reduced-motion: reduce)` untuk mematikan transisi pada kelas tersebut (sejalan dengan `cart.css`, `catalog.css`, dan `category-showcase.css`).

7. **V-07 — Target sentuh `.retry-btn` dan `.detail-related-link` di bawah `44px`**
   - **Lokasi:** `src/styles/global.css:704-720`, `src/styles/product-detail.css:318-323`
   - **Kondisi aktual:** `.retry-btn` hanya memakai `padding: 10px 20px` (tinggi sekitar `42.4px`, tanpa `min-height: 44px`). `.detail-related-link` tidak memiliki `min-height` maupun padding vertikal (`~22px`).
   - **Dampak:** Berada sedikit di bawah standar sentuh minimum `R-03` (`44px`) di layar sentuh.
   - **Rekomendasi spesifik:** Tambahkan `min-height: 44px; display: inline-flex; align-items: center; justify-content: center;` pada `.retry-btn` dan `min-height: 44px; display: inline-flex; align-items: center;` pada `.detail-related-link`.

### Prioritas Low

8. **V-08 — Scrollbar `.filter-row` disembunyikan tanpa petunjuk geser pada mobile `390px`**
   - **Lokasi:** `src/styles/global.css:393-404`
   - **Kondisi aktual:** Tab kategori pada layar `390px` memakai `overflow-x: auto` dengan `scrollbar-width: none` dan `::-webkit-scrollbar { display: none; }`.
   - **Dampak:** Tab terakhir (`Mobile Accessories`) dapat tersembunyi di luar viewport tanpa petunjuk visual bahwa baris tab bisa digeser.
   - **Rekomendasi spesifik:** Tampilkan scrollbar tipis atau pastikan tepi tab berikutnya terlihat memotong jelas pada `390px`.

9. **V-09 — Sisa *dead CSS* dan duplikasi `.product-card` di `global.css`**
   - **Lokasi:** `src/styles/global.css:187-390, 444-500`
   - **Kondisi aktual:** Class lama (`.hero*`, `.home-shortcuts*`, `.home-category*`, `.home-store-note`, `.page-header`, `.controls-wrapper`, `.search-box`, `.search-input`, `.catalog-meta`) masih berada di `global.css`, dan `.product-card` / `.card-image-wrap` didefinisikan ganda di `global.css` serta `catalog.css`.
   - **Dampak:** Menambah ukuran CSS dan membuka peluang bug urutan *cascade* di kemudian hari. *(Terkait `F-16` yang memang belum dikerjakan.)*
   - **Rekomendasi spesifik:** Bersihkan rule yang sudah tidak dipakai pada sesi pembersihan terpisah dan pusatkan style kartu produk di satu sumber.

## 5. Bagian yang Sudah Baik & Sebaiknya Dipertahankan

- **Navbar & Footer:** Tinggi `64px`, kontras navy gelap `#0F2942` + teks `#E2E8F0` (`12.03:1`), indikator keranjang responsif (`44x44px`, label teks otomatis disembunyikan di `< 640px`), dan struktur footer bersih.
- **Category Showcase:** Transisi responsif rapi (`74%` scroll-snap horizontal di mobile, 2 kolom tablet, 4 kolom desktop), foto produk `aspect-ratio: 4/3`, tanpa tumpukan badge dekoratif, dan loading/empty/error state lengkap.
- **Catalog Control Bar & ProductCard:** Pemisahan visual band header `#F1F5F9` dan control bar putih solid sudah tegas, `ProductCard` bersih dengan `.stock-badge` sebagai satu-satunya pil status, rating memakai token `--color-rating-*`, dan tombol aksi `>= 44px`.
- **Shopping Cart Page:** Tata letak CRUD jelas (stepper `44px + 40px + 44px`, konfirmasi inline `Hapus`, `alertdialog` `Kosongkan Keranjang`, dukungan `Escape`, ringkasan *sticky* di desktop, dan kontras tombol bahaya `8.31:1` / `6.80:1`).
- **Tipografi & Warna Utama:** `Plus Jakarta Sans` + `Inter` dengan `tabular-nums`, aksen teks utama `#0369A1` (`5.17:1`–`5.93:1`), dan `backdrop-filter` dibatasi hanya pada 1 elemen (`.gd-card`).

## 6. Keterbatasan Pengujian

- Tool browser automation / screenshot **tidak tersedia** dalam sesi ini, sehingga audit dilakukan melalui **inspeksi statis kode CSS/JSX serta perhitungan matematis rasio kontras dan dimensi breakpoint**.
- Pengujian visual aktual di browser (`390px`, `768px`, `1024px`, `1440px`), perilaku *scroll* sticky secara nyata, dan interaksi klik/keyboard end-to-end (`R-35`) masih perlu diverifikasi langsung pada browser sebelum rilis akhir.

