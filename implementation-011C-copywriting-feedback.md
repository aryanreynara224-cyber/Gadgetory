# Implementation 011C: Wave 3 — Copywriting, Microcopy & Feedback Consistency (GADGETORY)

- **Skill:** `antislop` v4.1.6
- **Mode:** `DURING`
- **Cakupan:** Hanya `W-09` dan `W-10` (termasuk penyelarasan bahasa terkait dari `audit-010A-copywriting.md`).
- **Di luar cakupan (tidak disentuh):** `W-12`–`W-15` (yang terpisah), DummyJSON API, `ProductContext`, `CartContext` business logic, CRUD keranjang, `localStorage` key `gadgetory_cart`, kurs `Rp18.300/USD`, aturan `stock === 0`, nomor WhatsApp placeholder `6281234567890`, `HashRouter`, token CSS Prompt 11B, dan perbaikan aksesibilitas Prompt 11A.

## 1. Status Pekerjaan

| ID | Status | Ringkasan |
|---|---|---|
| **W-09** | **FIXED** | Seluruh pesan teknis/generik pada Hero loading, `productApi.js`, `ProductDetailPage.jsx`, `ShoppingCartPage.jsx`, `CartContext.jsx`, caption `Mobile Accessories`, fallback merek `"Umum"`, dan klaim `"UMKM"` di Footer dirapikan. `reviewCount` sudah valid bersyarat (`Array.isArray(product.reviews)` & `> 0`) sehingga dipertahankan. |
| **W-10** | **FIXED** | Dibuat hook bersama `useAddToCartFeedback.js` yang menyatukan label tombol batas stok, pesan feedback penambahan, timeout, dan pembersihan timer pada `HeroSection`, `ProductCard`, dan `ProductDetailPage`. Label `Keranjang`/`Lihat Keranjang`, batas stok di `ShoppingCartPage`, istilah Indonesia (`Jumlah`, `Memuat {cat.title}...`, `Lihat semua produk`, `Kembali ke Katalog`), dan `aria-label` duplikat di `SearchFilter` dirapikan. |

## 2. Daftar Teks Sebelum & Sesudah

| File | Sebelum | Sesudah |
|---|---|---|
| `HeroSection.jsx` | `Memuat Studio GADGETORY...` + `Menyiapkan lima perangkat elektronik unggulan dari katalog terbaru.` | `Memuat produk...` (subteks dihapus) |
| `HeroSection.jsx` | `Perangkat Elektronik Pilihan` (state error/kosong) | `Produk Belum Dapat Dimuat` (error) / `Belum Ada Produk` (kosong) |
| `HeroSection.jsx` | `Maks. (X)` / `Ditambahkan (X/Y unit)` / `Batas stok X unit tercapai` / `Keranjang` | `Maks. Stok (X)` / `Ditambahkan (X/Y di keranjang)` / `Batas stok tersedia tercapai (X unit).` / `Lihat Keranjang` |
| `HeroSection.jsx` | Fallback `activeBrand = activeProduct.brand \|\| "GADGETORY"` | `null` (elemen `.gd-brand` disembunyikan bila kosong) |
| `productApi.js` | ``throw new Error(`Gagal memuat kategori ${category} (status ${response.status})`)`` | `console.error(...)` untuk debug + `throw new Error("Gagal memuat daftar produk. Silakan coba lagi.")` |
| `ProductDetailPage.jsx` | `Produk dengan ID "{id}" tidak tersedia di katalog GADGETORY.` | `Produk yang Anda cari tidak tersedia di katalog.` |
| `ProductDetailPage.jsx` | `Berhasil ditambahkan (X/Y unit di keranjang).` / `Maksimal X unit sudah ada di keranjang.` / `Produk sedang stok habis.` | `Ditambahkan (X/Y di keranjang)` / `Batas stok tersedia tercapai (X unit).` / `Stok produk ini sedang habis.` |
| `ProductDetailPage.jsx` | `Lihat Semua Katalog` | `Lihat semua produk` |
| `ProductCard.jsx` | Fallback `brandName = product.brand \|\| "Umum"` | `null` (tidak mengarang `"Umum"`; `<span />` menjaga rating tetap rata kanan) |
| `ProductCard.jsx` | `Maksimal X unit sudah di keranjang` / `Produk sedang stok habis` | `Batas stok tersedia tercapai (X unit).` / `Stok produk ini sedang habis.` |
| `ShoppingCartPage.jsx` | `Atur kuantitas produk pilihan Anda, hapus item yang tidak diperlukan, dan tinjau subtotal dalam Rupiah dengan kurs tetap Rp18.300/USD.` | `Harga dan subtotal dalam Rupiah (kurs Rp18.300/USD).` |
| `ShoppingCartPage.jsx` | `Belum ada perangkat yang ditambahkan. Pilih produk yang tersedia dari katalog untuk memasukkannya ke keranjang.` | `Tambahkan produk dari katalog untuk melihat daftarnya di sini.` |
| `ShoppingCartPage.jsx` | `Quantity` | `Jumlah` |
| `ShoppingCartPage.jsx` | `Lanjut Lihat Katalog` | `Kembali ke Katalog` |
| `ShoppingCartPage.jsx` | `Sudah mencapai batas stok tersedia (X unit).` / `Maksimal X unit tersedia di stok.` | `Batas stok tersedia tercapai (X unit).` |
| `CartContext.jsx` | `Perubahan keranjang tidak dapat disimpan ke localStorage browser ini.` | `Perubahan keranjang tidak dapat disimpan di browser ini.` |
| `CategoryShowcase.jsx` | `Memuat preview {cat.title}...` (`sr-only`) | `Memuat {cat.title}...` |
| `Footer.jsx` | `GADGETORY - Katalog Elektronik UMKM` | `GADGETORY - Katalog Elektronik` |

## 3. Teks yang Dihapus

- **Caption `Mobile Accessories` (`CategoryShowcase.jsx`):** `"Aksesori pelengkap perangkat."` dihapus tanpa pengganti karena hanya mengulang judul kategori. Kategori dan produk Mobile Accessories tetap utuh.
- **Subteks loading Hero (`HeroSection.jsx`):** `"Menyiapkan lima perangkat elektronik unggulan dari katalog terbaru."` dihapus karena mengulang konteks dan memuat klaim `"terbaru"` yang tidak terverifikasi.
- **`aria-label` duplikat (`SearchFilter.jsx`):** atribut `aria-label="Cari nama produk, merek, atau kategori"` dihapus dari `<input id="product-search">`; `<label htmlFor="product-search" className="sr-only">` menjadi satu-satunya accessible name yang otoritatif.

## 4. Status Refactor Helper Feedback (`W-10.F`)

- **Dibuat:** [useAddToCartFeedback.js](file:///d:/short%20class%20dibimbing/gadgetory/src/hooks/useAddToCartFeedback.js) (~67 baris, tanpa dependency tambahan).
- **Manfaat nyata:** Menghilangkan duplikasi state feedback, timer cleanup, mapping hasil `addToCart`, dan logika label tombol di 3 komponen (`HeroSection`, `ProductCard`, `ProductDetailPage`), sekaligus menurunkan ukuran JS bundle (`238.09 kB` -> **`237.43 kB`**).
- **Kontrak bisnis:** Tidak mengubah `CartContext` maupun nilai balik `addToCart`.

## 5. Daftar File yang Dibuat & Diubah

- **Dibuat:**
  - [useAddToCartFeedback.js](file:///d:/short%20class%20dibimbing/gadgetory/src/hooks/useAddToCartFeedback.js)
- **Diubah:**
  - [HeroSection.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/components/HeroSection.jsx)
  - [CategoryShowcase.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/components/CategoryShowcase.jsx)
  - [ProductCard.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/components/ProductCard.jsx)
  - [ProductDetailPage.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/pages/ProductDetailPage.jsx)
  - [ShoppingCartPage.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/pages/ShoppingCartPage.jsx)
  - [SearchFilter.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/components/SearchFilter.jsx)
  - [Footer.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/components/Footer.jsx)
  - [CartContext.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/context/CartContext.jsx)
  - [productApi.js](file:///d:/short%20class%20dibimbing/gadgetory/src/services/productApi.js)

Tidak ada file yang dihapus.

## 6. Hasil Verifikasi

- **`npm run build`:** **LULUS** (`1.09s`, `67 modules transformed`, `dist/index.html` 0.71 kB, `dist/assets/index-BFMEKUjz.css` 48.23 kB, `dist/assets/index-PyhWU8dd.js` **`237.43 kB`**).
- **`npm audit`:** **LULUS** (`found 0 vulnerabilities`).
- **Pemeriksaan string lama & em dash:** **LULUS** — tidak ada sisa `Memuat Studio`, `katalog terbaru`, `Aksesori pelengkap`, `Memuat preview`, `Lihat Semua Katalog`, `Lanjut Lihat Katalog`, `Maks. (`, `UMKM`, istilah teknis `localStorage` di teks UI, maupun karakter em dash.
- **Keterbatasan pengujian:** Tool browser automation / screenshot tidak tersedia pada sesi ini, sehingga uji klik langsung (Add-to-Cart di Hero/Card/Detail, batas stok, stok 0, feedback screen reader, dan fokus keyboard) masih perlu diverifikasi manual di browser.

## 7. Konfirmasi Bisnis & Temuan Tertunda

- **Bisnis tetap utuh:** DummyJSON API, `ProductContext`, `CartContext` (`gadgetory_cart`), kurs `Rp18.300/USD`, aturan `stock === 0`, `SafeImage`, `HashRouter`, WhatsApp placeholder `6281234567890`, token CSS 11B, dan perbaikan aksesibilitas 11A tidak berubah.
- **Masih tertunda:**
  - `F-04`: nomor WhatsApp resmi GADGETORY (`6281234567890` masih placeholder).
  - `F-21`: uji klik & visual manual langsung di browser (`390px`, `768px`, `1024px`, `1440px`).
  - `W-13`–`W-15`: pekerjaan opsional P2 (scrollbar `.filter-row` mobile, `!important` `.nav-cart-link`, `Promise.allSettled` di `productApi.js`).
  - `README.MD`: masih memuat panduan v1 lama yang menyebut `katalog.html`.

