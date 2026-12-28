# Implementation 012A: Stock Validation & Cart Consistency (GADGETORY)

- **Skill:** `antislop` v4.1.6
- **Mode:** `DURING`
- **Cakupan:** Hanya `BL-01`, `BL-02`, `BL-03`, `BL-04`, dan validasi data wajib `addToCart` dari `BL-09`.
- **Di luar cakupan (tidak disentuh):** `BL-05`, `BL-06`, `BL-07`, `BL-08`, `BL-10`, layout/CSS visual, warna/tipografi, dan placeholder WhatsApp `6281234567890`.

## 1. Ringkasan Perubahan & Status

| ID | Status | Ringkasan |
|---|---|---|
| **BL-01** | **FIXED** | Ditambahkan helper validasi stok ketat satu sumber di `src/utils/currency.js` (`getStockStatus`, `getValidStock`, `isProductOutOfStock`, `isProductStockInvalid`, `isProductPurchasable`). Membedakan `"in_stock"` (integer `> 0`), `"out_of_stock"` (tepat `0`), dan `"invalid"` (negatif, `null`, `undefined`, string, desimal, `NaN`, `Infinity`). |
| **BL-02** | **FIXED** | `CartContext.addToCart()` kini menolak `stock === 0` (`out_of_stock`) maupun seluruh stok tidak valid (`invalid_stock`) sebelum memeriksa `existingIndex`. Item invalid tidak bisa masuk ke `items` atau `gadgetory_cart`. |
| **BL-03** | **FIXED** | Produk yang stoknya berubah menjadi `0` atau invalid tetap dipertahankan di keranjang beserta `quantity`-nya agar dapat dilihat dan dihapus pengguna, tetapi **tidak lagi dihitung** dalam `totalItems` dan `subtotalUSD`. `ShoppingCartPage` memisahkan `Total unit tersedia`, `Unit tersimpan` (bila ada item tidak tersedia), dan `Subtotal tersedia`. |
| **BL-04** | **FIXED** | Seluruh jalur (`addToCart`, `increaseQuantity`, sinkronisasi `ProductContext`, `cartStorage.validateCartItem`, `useAddToCartFeedback`, `whatsapp.js`, `ProductCard`, `ProductDetailPage`, `HeroSection`, `CategoryShowcase`) kini memakai utilitas validasi stok bersama dari `currency.js`. |
| **BL-09** (bagian `addToCart`) | **FIXED** | `addToCart()` kini memvalidasi objek produk, `id` (finite number atau string non-kosong), `title` (string non-kosong), `price` (number finite `>= 0`), dan `stock` (integer `> 0`). Data wajib tidak valid ditolak dengan `{ ok: false, reason: "invalid_product" }` tanpa mengarang pengganti. |

## 2. Utilitas Validasi Stok Bersama (`src/utils/currency.js`)

| Nilai `stock` | `getStockStatus` | `getValidStock` | `isProductOutOfStock` | `isProductStockInvalid` | `isProductPurchasable` |
|---|---|---|---|---|---|
| `5`, `1` | `"in_stock"` | `5`, `1` | `false` | `false` | `true` |
| `0` | `"out_of_stock"` | `0` | `true` | `false` | `false` |
| `-5`, `null`, `undefined`, `"0"`, `"5"`, `1.5`, `NaN`, `Infinity` | `"invalid"` | `null` | `false` | `true` | `false` |

## 3. Perubahan `CartContext`, Keranjang, UI, & WhatsApp

- **`CartContext.jsx`:**
  - `addToCart(product)` memvalidasi `id`, `title`, `price`, dan `getStockStatus(product.stock)` secara ketat.
  - `increaseQuantity(productId)` memakai `getStockStatus()` untuk mengembalikan `invalid_stock`, `out_of_stock`, `unverified`, atau `max_stock`.
  - Sinkronisasi API memakai `getValidStock(latest.stock)` (mempertahankan item & `quantity` saat stok jadi `0`, meng-clamp saat stok kembali positif dan lebih kecil dari `quantity`).
  - `cartSummary` (`useMemo`) menghitung `totalItems` dan `subtotalUSD` **hanya untuk item dengan `status.available === true`**, serta menyediakan `savedUnits` dan `unavailableItems`.
- **`ShoppingCartPage.jsx`:** Menampilkan peringatan berbeda untuk `Stok Habis`, `Data stok tidak valid`, dan `Belum dapat diverifikasi`. Dialog `Kosongkan Keranjang` memakai `savedUnits` agar mencerminkan seluruh unit yang benar-benar akan dikosongkan.
- **`useAddToCartFeedback.js` & Komponen Produk (`ProductCard`, `ProductDetailPage`, `HeroSection`, `CategoryShowcase`):** Membedakan label `Stok Habis` (tepat `0`), `Stok Tidak Valid` (invalid), dan `Stok: X` (valid positif). Tombol `Tambah ke Keranjang` dan `Pesan via WhatsApp` nonaktif saat `!isPurchasable`.
- **`whatsapp.js`:** Menggunakan `isProductPurchasable(product)` sehingga stok `0` maupun stok tidak valid keduanya diblokir (`return null`). Nomor placeholder `6281234567890` tidak diubah.

## 4. File yang Diubah

- [currency.js](file:///d:/short%20class%20dibimbing/gadgetory/src/utils/currency.js)
- [whatsapp.js](file:///d:/short%20class%20dibimbing/gadgetory/src/utils/whatsapp.js)
- [cartStorage.js](file:///d:/short%20class%20dibimbing/gadgetory/src/utils/cartStorage.js)
- [CartContext.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/context/CartContext.jsx)
- [useAddToCartFeedback.js](file:///d:/short%20class%20dibimbing/gadgetory/src/hooks/useAddToCartFeedback.js)
- [ProductCard.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/components/ProductCard.jsx)
- [ProductDetailPage.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/pages/ProductDetailPage.jsx)
- [HeroSection.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/components/HeroSection.jsx)
- [CategoryShowcase.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/components/CategoryShowcase.jsx)
- [ShoppingCartPage.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/pages/ShoppingCartPage.jsx)

Tidak ada file baru yang dibuat atau dihapus.

## 5. Hasil Pengujian

- **Uji otomatis Node.js (11 edge case stok):** **LULUS (`ALL_11_STOCK_EDGE_CASES_PASSED`)** — memverifikasi `getStockStatus`, `getValidStock`, `isProductOutOfStock`, `isProductStockInvalid`, `isProductPurchasable`, `buildWhatsAppOrderUrl`, dan `validateCartItem` untuk `5`, `1`, `0`, `-5`, `null`, `undefined`, `"0"`, `"5"`, `1.5`, `NaN`, dan `Infinity`.
- **`npm run build`:** **LULUS** (`1.23s`, `67 modules transformed`, `dist/index.html` 0.71 kB, `dist/assets/index-BFMEKUjz.css` 48.23 kB, `dist/assets/index-3jWafprY.js` 240.34 kB).
- **`npm audit`:** **LULUS** (`found 0 vulnerabilities`).
- **Keterbatasan pengujian:** Tool browser automation / screenshot tidak tersedia pada sesi ini, sehingga alur klik UI end-to-end (Add-to-Cart di Hero/Card/Detail, CRUD keranjang, restore `localStorage` di browser) masih perlu diverifikasi manual.

## 6. Temuan Tersisa (Di Luar Cakupan 12A)

- **`BL-05`** (`productApi.js`: `Promise.allSettled` & deduplikasi ID).
- **`BL-06`** (`formatRupiah` negatif & guard `title`/brand di `whatsapp.js`).
- **`BL-07`** (sorting invalid di `catalogFilters.js`).
- **`BL-08`** (sinkronisasi antar-tab `storage` event).
- **`BL-10`** (`resetKey: activeProductForHook?.id` di `HeroSection.jsx`).
- **`F-04`** (nomor WhatsApp resmi `6281234567890`).

