# Implementation 012B: API, Price & Catalog Robustness (GADGETORY)

- **Skill:** `antislop` v4.1.6
- **Mode:** `DURING`
- **Cakupan:** Hanya `BL-05`, `BL-06`, `BL-07`, dan sisa validasi `BL-09`.
- **Di luar cakupan (tidak disentuh):** `BL-08`, `BL-10`, redesign visual, `gadgetory_cart`, kurs `Rp18.300/USD`, aturan `stock === 0`, dan placeholder WhatsApp `6281234567890`.

## 1. Ringkasan Perubahan & Status

| ID | Status | Ringkasan |
|---|---|---|
| **BL-05** | **FIXED** | `productApi.js` beralih dari `Promise.all` ke `Promise.allSettled` (`fetchAllProductsWithStatus`) dan menambahkan `deduplicateProducts()` berbasis `id` (stabil, tanpa mutasi data sumber). `ProductContext.jsx` mengekspos `partialError` ramah pelanggan saat sebagian kategori gagal sementara kategori yang berhasil tetap tampil. |
| **BL-06** | **FIXED** | Ditambahkan `isValidPrice()`, `hasValidProductId()`, dan `hasValidProductTitle()` di `currency.js`. `formatRupiah()` kini mengembalikan `"Harga tidak tersedia"` untuk harga negatif, `null`, `undefined`, string, `NaN`, `Infinity`, `-Infinity` (tanpa mengonversi menjadi Rp0 atau angka negatif). `whatsapp.js` menolak produk dengan ID/judul/harga/stok invalid dan menghilangkan baris `Merek:` bila kosong (tanpa `"Umum"`). |
| **BL-07** | **FIXED** | `catalogFilters.js` menempatkan harga/rating invalid selalu di akhir pada `price-asc`, `price-desc`, dan `rating-desc` (tanpa perbandingan `NaN`), serta mengurutkan `stock-first` menggunakan `getStockStatus()` (`in_stock` terbesar -> `out_of_stock` -> `invalid`). |
| **BL-09** (sisa) | **FIXED** | `CartContext.jsx` dan `cartStorage.js` memakai helper bersama `hasValidProductId`, `hasValidProductTitle`, dan `isValidPrice` dari `currency.js` sehingga aturan validasi tunggal di seluruh aplikasi. |

## 2. Kebijakan Partial API Failure (`BL-05`)

- **Semua kategori berhasil:** produk digabung & dideduplikasi; `partialError = null`.
- **Sebagian kategori berhasil:** produk dari kategori yang berhasil tetap ditampilkan; `partialError` diset ke `"Sebagian kategori belum dapat dimuat. Produk yang tersedia tetap ditampilkan."` dan ditampilkan di `CatalogPage.jsx` (`role="status"`).
- **Semua kategori gagal:** melempar `"Gagal memuat daftar produk. Silakan coba lagi."` ke error state.
- **Request dibatalkan (`AbortError`):** langsung diteruskan dan diabaikan oleh `ProductContext`.
- **Kategori valid tetapi kosong (`products: []`):** dihitung **berhasil** (bukan gagal).

## 3. File yang Diubah

- [currency.js](file:///d:/short%20class%20dibimbing/gadgetory/src/utils/currency.js) — `hasValidProductId`, `hasValidProductTitle`, `isValidPrice`, dan guard `formatRupiah()`.
- [productApi.js](file:///d:/short%20class%20dibimbing/gadgetory/src/services/productApi.js) — `deduplicateProducts`, `fetchAllProductsWithStatus` (`Promise.allSettled`), wrapper `fetchAllProducts`.
- [ProductContext.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/context/ProductContext.jsx) — memakai `fetchAllProductsWithStatus` dan mengekspos `partialError`.
- [whatsapp.js](file:///d:/short%20class%20dibimbing/gadgetory/src/utils/whatsapp.js) — validasi `id`, `title`, `price`, `isProductPurchasable`, dan penghapusan fallback `"Umum"`.
- [catalogFilters.js](file:///d:/short%20class%20dibimbing/gadgetory/src/utils/catalogFilters.js) — sorting tahan data invalid memakai `isValidPrice`, `isValidRating`, dan `getStockStatus`.
- [CartContext.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/context/CartContext.jsx) & [cartStorage.js](file:///d:/short%20class%20dibimbing/gadgetory/src/utils/cartStorage.js) — memakai ulang helper validasi dari `currency.js`.
- [CatalogPage.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/pages/CatalogPage.jsx) — menampilkan notifikasi `partialError` bila sebagian kategori gagal.

Tidak ada file baru yang dibuat atau dihapus.

## 4. Hasil Pengujian

- **Uji otomatis Node.js (`ALL_12B_TESTS_PASSED`):**
  - **Harga:** `-10`, `null`, `undefined`, `"10"`, `NaN`, `Infinity`, `-Infinity` -> `isValidPrice === false`, `formatRupiah === "Harga tidak tersedia"`, `buildWhatsAppOrderUrl === null`. Nilai valid `0`, `10`, `99.99` -> terformat aman tanpa `NaN`/`Infinity`/negatif.
  - **WhatsApp:** tanpa brand menghilangkan `Merek:` & `"Umum"`; ID kosong, judul spasi, stok `0`, dan stok `-1` semuanya mengembalikan `null`.
  - **API & Deduplikasi:** duplikasi `id` terhapus secara stabil (item pertama dipertahankan), ID kosong dibuang; *partial failure* mempertahankan data kategori yang berhasil (`failedCount: 1`); *all failure* melempar pesan ramah pelanggan.
  - **Sorting:** `price-asc` menempatkan `50, 50, ..., NaN` (stabil), `price-desc` menempatkan `500, ..., NaN`, `rating-desc` menempatkan `4.9, ..., NaN`, `stock-first` menempatkan `stock 10 -> 3 -> 0` di atas stok invalid (`-2`, `null`, `"5"`, `1.5`).
- **`npm run build`:** **LULUS** (`1.53s`, 67 modul, `dist/assets/index-BFMEKUjz.css` 48.23 kB, `dist/assets/index-Be6cooSB.js` 241.50 kB).
- **`npm audit`:** **LULUS** (`found 0 vulnerabilities`).
- **Keterbatasan pengujian:** Tool browser automation / screenshot tidak tersedia pada sesi ini; pengujian dilakukan melalui assertion Node.js dan inspeksi kode.

## 5. Temuan Tersisa (Di Luar Cakupan 12B)

- **`BL-08`** (sinkronisasi antar-tab via event `storage`).
- **`BL-10`** (`resetKey: activeProductForHook?.id` pada `HeroSection.jsx`).
- **`F-04`** (nomor WhatsApp resmi GADGETORY; `6281234567890` masih placeholder).
- **`F-21`** (verifikasi klik & visual manual langsung di browser).

