# DESIGN.md: GADGETORY

Dokumen ini mencatat arah desain aktual proyek **GADGETORY** sebagai acuan konsistensi visual dan antarmuka.

## 1. Identitas Produk

- **Nama Brand:** GADGETORY
- **Jenis Produk:** Katalog produk elektronik UMKM (Smartphones, Laptops, Tablets, Mobile Accessories) dengan alur pemesanan langsung melalui WhatsApp.
- **Target Pengguna:** Pembeli lokal Indonesia yang membutuhkan daftar perangkat jelas, harga Rupiah transparan (kurs tetap Rp18.300/USD), penanda ketersediaan stok, dan pemesanan cepat tanpa checkout rumit.
- **Karakter Visual:** Bersih, presisi, tepercaya, dan fokus pada foto perangkat.

## 2. Dial Liveliness (Kondisi Aktual)

```text
Dial: ENERGY 2 / RHYTHM 2 / MOTION 2
```

- **ENERGY 2 (Balanced):** Hero showcase tampil menonjol sebagai etalase utama produk pilihan, sementara halaman katalog dan detail produk tetap tenang agar harga, stok, dan tombol pesan mudah dipindai.
- **RHYTHM 2 (Consistent with breaks):** Halaman beranda memadukan etalase depth-line layar penuh dengan ringkasan informasi di bawahnya; halaman katalog menggunakan toolbar pencarian/filter di atas grid produk responsif; halaman detail memakai tata letak dua kolom.
- **MOTION 2 (Purposeful transitions):** Interaksi gerak berfokus pada pergeseran carousel hero (drag, klik, keyboard), transisi hover halus, dan menghormati `prefers-reduced-motion: reduce`.

## 3. Palet Warna

Sumber tunggal token berada di `src/styles/tokens.css`.

| Peran | Token | Hex | Alasan |
|---|---|---|---|
| Utama (Primary) | `--color-primary` | `#0F2942` | Navy gelap memberi kesan stabil, profesional, dan kontras tinggi untuk navbar, footer, harga, dan tombol aksi utama. |
| Utama Hover | `--color-primary-hover` | `#1E3A8A` | Memberi umpan balik hover yang jelas di atas warna utama. |
| Aksen Visual | `--color-accent` | `#0284C7` | Biru cerah untuk border fokus, indikator aktif, dan garis aksen navigasi. |
| Aksen Teks (WCAG AA) | `--color-accent-text` | `#0369A1` | Varian aksen lebih gelap agar teks kecil tetap memenuhi kontras >= 4.5:1 di atas latar terang (`#F8FAFC`, `#EEF2F7`, `#E0F2FE`). |
| Aksi WhatsApp | `--color-wa` / `--color-wa-hover` | `#15803D` / `#166534` | Hijau berasosiasi langsung dengan WhatsApp dan memenuhi kontras WCAG AA dengan teks putih (5.02:1). |
| Latar & Permukaan | `--color-bg`, `--color-surface`, `--color-surface-muted`, `--color-media-bg`, `--color-shimmer` | `#F8FAFC`, `#FFFFFF`, `#F1F5F9`, `#F4F7FB`, `#EEF2F7` | Netral terang slate agar foto produk, bingkai media, skeleton loading, dan status stok mudah dibedakan. |
| Teks Netral | `--color-text`, `--color-text-muted`, `--color-text-on-dark` | `#0F172A`, `#475569`, `#E2E8F0` | Hierarki keterbacaan tinggi pada permukaan terang maupun gelap. |
| Status Stok | `--color-stock-ok-*`, `--color-stock-empty-*` | `#DCFCE7`/`#166534`, `#FEE2E2`/`#991B1B` | Membedakan produk tersedia dan stok habis secara jelas dan kontras tinggi. |
| Rating Bintang | `--color-rating-fill`, `--color-rating-stroke` | `#F59E0B`, `#D97706` | Warna semantik standar untuk ikon rating agar konsisten antara kartu produk dan halaman detail tanpa nilai hex hardcoded. |

## 4. Tipografi

Dimuat melalui Google Fonts di `index.html`.

- **Heading & Brand (`Plus Jakarta Sans`, 600/700):** Bentuk geometris modern yang tegas memberi identitas kuat pada judul halaman, nama kategori, dan logo teks `GADGETORY`.
- **Body & Angka (`Inter`, 400/500/600/700):** Dirancang untuk keterbacaan tinggi pada ukuran kecil (12px sampai 15px) di daftar produk dan spesifikasi, dengan `font-variant-numeric: tabular-nums` pada harga Rupiah, rating, stok, dan penghitung carousel agar angka sejajar rapi.
- **Aturan Uppercase & Tracking:** Gunakan huruf kapital berjarak lebar (`letter-spacing: 0.06em`) hanya untuk penanda mikro pada HUD studio (`.gd-label`) agar terasa presisi. Untuk label konteks halaman seperti `.catalog-eyebrow`, gunakan huruf normal (*mixed case*, `letter-spacing: 0.03em`) supaya lebih mudah dibaca dan tidak terasa dekoratif berlebihan.

## 5. Sistem Radius, Elevasi, & Efek Visual

- **Editorial Sharpness (`4px`):** `--radius-editorial`, `--radius-card`, dan `--radius-control` disatukan pada `4px` di `src/styles/tokens.css` agar Hero Showcase, `CategoryShowcase`, Catalog, Product Detail, dan Shopping Cart memiliki bahasa visual yang konsisten dan tegas.
- **`--radius-pill` (`9999px`):** Dipertahankan khusus untuk elemen fungsional melingkar/kapsul: badge status stok (`.stock-badge` / `.gd-stock`), badge jumlah keranjang (`.nav-cart-badge`), spinner, dan ikon keranjang kosong.
- **Elevasi:** Mengutamakan pemisahan hairline border (`1px solid var(--color-border)`) dan latar permukaan bergantian dibanding shadow tebal. Bayangan halus hanya dipakai untuk memberi pijakan visual pada perangkat Hero Showcase dan kartu ringkasan aktif.
- **Glassmorphism Terbatas:** `backdrop-filter: blur(10px)` dipertahankan hanya pada `.gd-card` (1 elemen) dengan latar putih solid-translucent (`0.94`) agar teks tetap tajam saat tepi gambar melintas di belakangnya.
- **Latar Studio Hero (`radial-gradient` + film grain SVG):** Gradien radial lembut meniru pencahayaan studio produk sehingga fokus mata tertuju ke perangkat tengah, sementara noise halus beropasitas rendah (`0.045`) mencegah banding gradien pada layar lebar.

## 6. Motif Visual & Komposisi

- **Depth-Line Hero Showcase (`HeroSection.jsx`):** Barisan hingga 5 produk nyata dengan komposisi editorial bersih: headline kiri (`Gadget Harian, Tanpa Menebak.`), kontrol hairline di kanan bawah, serta kartu produk aktif di kiri bawah dengan tombol **Lihat Detail** (ke `/product/:id`) dan **Tambah ke Keranjang** (terhubung ke `CartContext`). Area kanan atas dibiarkan lapang tanpa label hitungan dekoratif. Pada layar sempit/tablet (`max-width: 959px` atau `max-aspect-ratio: 13/9`), alur beralih ke `flex-direction: column` normal agar tidak pernah bertabrakan.
- **Category Showcase Editorial (`CategoryShowcase.jsx`):** Empat band kategori (`Smartphones`, `Laptops`, `Tablets`, `Mobile Accessories`) berselang-seling dengan latar permukaan dan pemisah hairline tanpa penomoran dekoratif. Setiap band menampilkan nama kategori, keterangan ringkas, hingga 4 preview produk nyata dari `ProductContext` (tanpa request API duplikat) melalui `SafeImage`, serta tautan **`Lihat lainnya →`** ke `/catalog?category=<kategori>`. Tautan **`Lihat semua produk →`** tampil bersih tanpa underline pada kondisi normal. Mobile menggunakan scroll-snap horizontal (`74%` lebar kartu agar produk berikutnya mengintip), tablet 2 kolom, desktop 4 kolom.
- **Katalog Editorial (`CatalogPage.jsx` + `SearchFilter.jsx`):** Diawali band header `#F1F5F9` (breadcrumb, judul, dan informasi kurs tetap Rp18.300/USD), dilanjutkan control bar putih solid (sticky di desktop `>= 1024px`) berisi pencarian, sorting, tab kategori hairline, jumlah hasil, dan reset filter. Grid produk 1 kolom (mobile), 2 kolom (tablet), 3 kolom (desktop), hingga 4 kolom (layar lebar).
- **Kartu Produk (`ProductCard.jsx`):** Style terpusat di `src/styles/global.css` (dipakai bersama oleh Catalog dan produk terkait di Product Detail). Foto produk bersih dengan bingkai `aspect-ratio: 4 / 3` dan zoom hover halus (`1.03`), label kategori ringan (`.category-meta`), `.stock-badge` sebagai satu-satunya pil status, serta aksi `Tambah ke Keranjang` dan `Pesan via WhatsApp`.
- **Detail Produk (`ProductDetailPage.jsx`) & Keranjang (`ShoppingCartPage.jsx`):** Memakai token radius editorial `4px` bersama tanpa impor silang `catalog.css`; seluruh state CRUD dan persistensi `gadgetory_cart` tetap utuh.
- **State Data Jujur:** Seluruh halaman dan section data menyediakan *loading* (skeleton dengan utilitas `.skeleton-shimmer` terpusat di `global.css`), *empty*, dan *error state* lengkap dengan aksi coba ulang.

## 7. Standar Aksesibilitas, Motion, & Performa

- **Motion (`MOTION 2`):** Durasi transisi interaksi diseragamkan pada `0.18s ease` dengan umpan balik hover berupa perubahan border ke `#0F2942` dan zoom gambar produk halus (`1.03`) khusus perangkat yang mengizinkan gerak (tanpa angkat kartu `-2px`).
- Kontras teks normal minimal 4.5:1 (memakai `--color-accent-text` untuk teks aksen pada latar terang).
- Target sentuh kontrol interaktif minimal 44x44px.
- Indikator `:focus-visible` aktif pada `a`, `button`, `input`, `select`, dan elemen `[tabindex]`.
- Menghormati `prefers-reduced-motion: reduce` pada `scroll-behavior`, `.spinner`, transisi hover kartu/tombol, dan transisi Hero Showcase.
- Elemen gambar latar di Hero Showcase (`[data-back]`) disembunyikan dari accessibility tree dengan `aria-hidden="true"`, sementara navigasi keyboard penuh tersedia melalui `.gd-tick`, `.gd-arrow`, dan tombol panah pada `.gd-stage`.
- Komponen `SafeImage` mendukung `width`, `height`, dan `fetchPriority` dengan fallback berurutan: gambar lokal -> thumbnail API -> placeholder lokal.

## 8. Catatan Data & Placeholder

- Integrasi data produk berasal dari DummyJSON API (4 kategori elektronik).
- `WHATSAPP_NUMBER` (`6281234567890`) di `src/utils/constants.js` masih berstatus placeholder dan menunggu nomor resmi pemilik toko.

