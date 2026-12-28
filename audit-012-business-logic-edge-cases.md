# Audit 012: Comprehensive Business Logic & Edge Case Audit (GADGETORY)

- **Skill:** `antislop` v4.1.6
- **Mode:** `AFTER` (audit saja; tidak ada kode, CSS, konfigurasi, dependency, maupun dokumentasi existing yang diubah)
- **Acuan:** `DESIGN.md`, `audit-010D-consolidated-roadmap.md`, `implementation-011A`, `11B`, `11C`, serta inspeksi langsung seluruh file logika di `src/`.
- **Build & `npm audit`:** `npm run build` **LULUS** (`1.27s`, 67 modul); `npm audit` **LULUS** (`0 vulnerabilities`).

## 1. Executive Summary

Secara arsitektural, business logic GADGETORY **berjalan dengan baik pada skenario normal** (DummyJSON `stock >= 0`, harga USD valid, CRUD keranjang, restore `localStorage`). Namun, pengujian edge case dan penelusuran kode menemukan beberapa celah nyata ketika data API atau penyimpanan tidak ideal:

| Severity | Jumlah | Ringkasan |
|---|---:|---|
| **CRITICAL** | 0 | Tidak ditemukan bug kehilangan data massal atau crash langsung pada alur normal |
| **HIGH** | 3 | `BL-01` (validasi stok `=== 0` terlalu sempit), `BL-02` (`addToCart` bisa memasukkan item baru dengan `stock: 0, quantity: 1`), `BL-03` (item stok habis di keranjang tetap ikut dijumlah ke `totalItems` & `subtotalUSD`) |
| **MEDIUM** | 4 | `BL-04` (inkonsistensi validasi `stock` antar fungsi), `BL-05` (`Promise.all` penuh & tanpa deduplikasi ID di `productApi.js`), `BL-06` (`formatRupiah` negatif, fallback `"Umum"` & tanpa guard `title` di `whatsapp.js`), `BL-07` (sorting `price`/`stock` invalid di `catalogFilters.js`) |
| **LOW** | 3 | `BL-08` (belum ada sync antar-tab `storage`), `BL-09` (`addToCart` tidak memvalidasi `title`/`price` sehingga bisa hilang saat refresh), `BL-10` (`useAddToCartFeedback` reset key memakai `activeIndex` di Hero) |

## 2. Ruang Lingkup Audit

Seluruh file logika utama diperiksa langsung: `productApi.js`, `ProductContext.jsx`, `CartContext.jsx`, `cartStorage.js`, `currency.js`, `catalogFilters.js`, `whatsapp.js`, `imageMapper.js`, `useAddToCartFeedback.js`, `ProductCard.jsx`, `HeroSection.jsx`, `CatalogPage.jsx`, `ProductDetailPage.jsx`, `ShoppingCartPage.jsx`, dan `App.jsx`.

## 3. Arsitektur Alur Data Produk & Keranjang

1. `ProductProvider` (`ProductContext.jsx`) memanggil `fetchAllProducts({ signal })` sekali saat mount dengan `AbortController`.
2. `CartProvider` (`CartContext.jsx`) memulihkan `gadgetory_cart` via *lazy initializer* `useState(() => loadCartFromStorage())` sebelum efek penyimpanan berjalan, lalu menyinkronkan metadata/harga/stok saat katalog selesai dimuat tanpa memutasi objek API.
3. Seluruh tampilan harga menyimpan nilai USD asli dan memformatnya melalui `formatRupiah()` (kurs tetap `Rp18.300/USD`).

## 4. Hasil Audit Product API & ProductContext

- **Pengambilan data (`productApi.js`):** 4 endpoint resmi diambil paralel dengan `AbortController`. Error HTTP sudah disaring menjadi pesan ramah pelanggan (`console.error` untuk debug).
- **Celah (`BL-05`):** Memakai `Promise.all` sehingga kegagalan 1 endpoint menjatuhkan seluruh katalog/Hero, dan tidak melakukan deduplikasi `product.id` saat menggabungkan array.
- **Asynchronous:** `AbortController` dipakai benar (membatalkan request lama pada retry maupun unmount, mengabaikan `AbortError`, dan mengecek `!controller.signal.aborted` di `finally`). Tidak ditemukan race condition penimpaan data lama.
- **Validasi data API:** Tidak ada penyaringan produk tanpa `title`, `price` invalid, atau `stock` negatif/non-numerik di layer API/Context.

## 5. Hasil Audit CartContext & CRUD

- **Add to Cart:** Produk dengan `stock === 0` ditolak; produk yang sudah ada memperbarui `quantity` tanpa duplikasi dan tidak melebihi `maxStock`. **Celah (`BL-02`):** jika `stock` bernilai `-5`, `null`, `undefined`, atau `"0"`, `isProductOutOfStock` lolos dan item baru (`existingIndex === -1`) tetap masuk dengan `stock: 0, quantity: 1`. **Celah (`BL-09`):** `title` kosong/invalid `price` tidak ditolak di `addToCart`, sehingga item tersebut bisa terbuang diam-diam saat restore `localStorage` berikutnya.
- **Increase / Decrease Quantity:** `increaseQuantity` menaikkan tepat `+1`, berhenti di `maxStock`, dan memblokir `stock <= 0` serta produk tak terverifikasi. `decreaseQuantity` mengurangi tepat `-1` dan berhenti di `1` (tidak menghapus item).
- **Remove Item & Clear Cart:** Menghapus hanya ID terpilih / mengosongkan seluruh array. Konfirmasi inline & `alertdialog` mendukung batal dan `Escape`.
- **Derived State:** `totalItems` dan `subtotalUSD` dihitung via `useMemo` langsung dari `items`. **Celah (`BL-03`):** item yang stoknya berubah menjadi `0` tetap dihitung ke `totalItems` dan `subtotalUSD`.

## 6. Hasil Audit `localStorage` & Persistensi

- **Initial Load:** Lazy initializer `useState(() => loadCartFromStorage())` menjamin data dipulihkan sebelum render pertama dan tidak tertimpa array kosong. `lastSerializedRef` mencegah `setItem` berulang.
- **Validasi Restore (`cartStorage.js`):** Menangani JSON rusak, non-array, ID kosong, `price < 0`/`NaN`, `stock` bukan integer `>= 0`, `quantity` bukan integer `>= 1`, `quantity > stock` (clamp saat `stock > 0`), serta ID duplikat. Hanya menyimpan field whitelist (tanpa Rupiah hasil konversi).
- **Storage Failure:** Aman saat `window`/`localStorage` tidak ada, error akses, `JSON.parse` gagal, atau `setItem` penuh (fallback ke state React sementara + `storageNotice`).
- **Sync Antar-Tab (`BL-08`):** Belum diimplementasikan (tidak ada listener event `storage`).

## 7. Hasil Audit Harga & Currency

- Kurs `USD_TO_IDR = 18300` dipakai terpusat di `currency.js`. Tidak ada konversi ganda di `ProductCard`, `ProductDetailPage`, `ShoppingCartPage`, maupun `CartContext`.
- **Celah (`BL-06`):** `formatRupiah(-10)` mengembalikan **`-Rp 183.000,00`** (terbukti pada uji Node) karena hanya mengecek `!Number.isFinite(numericPrice)` tanpa memeriksa `< 0`. `formatRupiah(NaN)` aman mengembalikan `Rp 0,00`.

## 8. Hasil Audit Stock Management

- **Aturan `stock === 0`:** Terpenuhi di UI normal (tetap tampil, label `Stok Habis`, tombol nonaktif, ditolak di `addToCart` dan `whatsapp.js`).
- **Celah (`BL-01`, terbukti di Node):** `isProductOutOfStock()` hanya memeriksa `product.stock === 0`:
  - `isProductOutOfStock({ stock: 0 })` -> `true`
  - `isProductOutOfStock({ stock: -5 })` -> **`false`**
  - `isProductOutOfStock({ stock: null })` -> **`false`**
  - `isProductOutOfStock({})` -> **`false`**
  - `isProductOutOfStock({ stock: "0" })` -> **`false`**
- Pada `useAddToCartFeedback.js`, `stock` invalid menghasilkan `isOutOfStock = false` dan `maxStock = 0`, sehingga `isAtMaxStock` (`0 >= 0`) menjadi `true` dan tombol menampilkan **`"Maks. Stok (0)"`** alih-alih status stok tidak valid/habis.

## 9. Hasil Audit Catalog, Filter, & Sorting

- Pencarian case-insensitive & trimmed mencakup `title`, `brand`, dan `category` (baik `-` maupun spasi). Array sumber `ProductContext` tidak termutasi (`[...filtered]`).
- Sinkronisasi query param `?category=` dan Reset Filter berjalan konsisten.
- **Celah (`BL-07`, terbukti di Node):** Pada `price-asc`, item dengan `price: NaN` diperlakukan sebagai `0` sehingga muncul **paling atas** (`Harga Termurah`). Pada `stock-first`, item dengan `stock` invalid dianggap tersedia (`isProductOutOfStock` mengembalikan `false`).

## 10. Hasil Audit Product Detail & Navigation

- `HashRouter` konsisten di `/`, `/catalog`, `/product/:id`, `/cart`, dan fallback `* -> /`.
- Loading skeleton, error + retry + kembali ke katalog, serta state produk tidak ditemukan semuanya tertangani dengan baik.
- Navigasi dari Hero, Category Showcase, ProductCard, dan Cart menuju Detail berfungsi tanpa celah dead route.

## 11. Hasil Audit Add-to-Cart Feedback

- `useAddToCartFeedback.js` menyatukan state feedback, pembersihan timer saat klik cepat & unmount, serta reset saat `resetKey` berubah. Timer lama dibersihkan sebelum `setTimeout` baru sehingga tidak saling menimpa.
- **Catatan minor (`BL-10`):** Pada `HeroSection.jsx`, `resetKey` memakai `activeIndex`; lebih kuat bila memakai `activeProductForHook?.id`.

## 12. Hasil Audit WhatsApp

- Nomor placeholder `6281234567890` tidak diubah. Pesan di-encode penuh dengan `encodeURIComponent`, `normalizeBasePath` aman untuk GitHub Pages subpath & Vercel root.
- **Celah (`BL-01` & `BL-06`, terbukti di Node):**
  - `buildWhatsAppOrderUrl({ id: 1, title: "Test", stock: -5, price: 10 })` tetap menghasilkan URL aktif (`true`).
  - `whatsapp.js:42` masih memakai `product.brand || "Umum"` (berbeda dari `ProductCard` & `HeroSection` pasca Prompt 11C).
  - Tidak ada guard bila `product.title` kosong/undefined (pesan dapat memuat `"Nama Produk: undefined"`).

## 13. Hasil Audit Accessibility Terkait State

- Tombol disabled memakai `disabled` native + `aria-disabled` + `cursor: not-allowed`.
- Feedback `Add-to-Cart` memakai `role="status" aria-live="polite"`; perubahan quantity di `ShoppingCartPage` memakai `aria-live="polite"` dan `aria-label`.
- Input pencarian memiliki `<label htmlFor="product-search" className="sr-only">` tunggal tanpa `aria-label` duplikat.
- Fokus keyboard tidak terblokir oleh state loading atau error.

## 14. Daftar Temuan Berdasarkan Severity

| ID | Severity | File & Lokasi | Kondisi Pemicu & Bukti | Dampak | Rekomendasi | Prioritas |
|---|---|---|---|---|---|---|
| **BL-01** | **HIGH** | `src/utils/currency.js:25-27` | `product.stock === 0` gagal untuk `-5`, `null`, `undefined`, `"0"` (terbukti di Node). | Produk stok invalid/negatif/string `"0"` dianggap tersedia di Card, Hero, `whatsapp.js`, dan `useAddToCartFeedback` (`"Maks. Stok (0)"`). | Perketat `isProductOutOfStock` atau buat helper `getValidStock(stock)` yang memvalidasi `Number.isInteger(n) && n >= 0` lalu menganggap `<= 0` habis. | P0 |
| **BL-02** | **HIGH** | `src/context/CartContext.jsx:207-260` | `addToCart` tidak memeriksa `maxStock <= 0` saat `existingIndex === -1`. | Item baru dengan `stock: 0, quantity: 1` dapat masuk ke `items` & `gadgetory_cart` bila `stock` bukan `=== 0`. | Tolak di awal `addToCart` apabila `maxStock <= 0` atau `stock` tidak valid. | P0 |
| **BL-03** | **HIGH** | `src/utils/cartStorage.js:58`, `src/context/CartContext.jsx:100-104, 400-408` | Item yang `stock`-nya berubah jadi `0` tetap mempertahankan `quantity >= 1` dan masuk perhitungan `totalItems`/`subtotalUSD`. | Subtotal keranjang mencakup produk yang tidak dapat dibeli. | Pisahkan perhitungan subtotal/unit produk tersedia vs tidak tersedia (atau tampilkan catatan tegas di ringkasan keranjang). | P1 |
| **BL-04** | **MEDIUM** | `src/context/CartContext.jsx:75, 212, 289` | Sinkronisasi API memakai `Number.isInteger(latest.stock) && latest.stock >= 0`, sedangkan `addToCart`/`increaseQuantity` memakai `Number(product.stock) \|\| 0`. | Perilaku validasi stok tidak seragam antar jalur. | Gunakan satu helper validasi stok bersama. | P1 |
| **BL-05** | **MEDIUM** | `src/services/productApi.js:9-24` | `Promise.all` penuh tanpa deduplikasi `product.id`. | Kegagalan 1 kategori menjatuhkan seluruh aplikasi; duplikat ID memicu error React key. | Pertimbangkan `Promise.allSettled` dan deduplikasi `Map` berdasarkan `id`. | P1 |
| **BL-06** | **MEDIUM** | `src/utils/currency.js:15-20`, `src/utils/whatsapp.js:42-68` | `formatRupiah(-10)` -> `-Rp 183.000,00`; `whatsapp.js` masih fallback `"Umum"` dan tidak mengecek `title` kosong. | Harga negatif dapat tampil; pesan WhatsApp bisa berisi `undefined` atau brand rekaan. | Clamp/tolak harga negatif di `formatRupiah`, hilangkan baris Merek saat kosong di `whatsapp.js`, dan guard `title`. | P1 |
| **BL-07** | **MEDIUM** | `src/utils/catalogFilters.js:80-95` | `price: NaN` diurutkan pertama pada `price-asc` (terbukti di Node); `stock` invalid dianggap tersedia di `stock-first`. | Urutan harga & stok tidak akurat bila data API cacat. | Tempatkan nilai `price`/`rating` tidak valid di akhir sorting; gunakan helper stok bersama. | P2 |
| **BL-08** | **LOW** | `src/context/CartContext.jsx` | Tidak ada listener event `storage`. | Dua tab terbuka bisa menimpa state keranjang satu sama lain. | Opsional: tambahkan listener `window.addEventListener("storage", ...)` pada tahap peningkatan berikutnya. | P2 |
| **BL-09** | **LOW** | `src/context/CartContext.jsx:12-28` | `normalizeCartItem` menerima `title` kosong atau `price < 0`. | Item bisa masuk sementara lalu hilang diam-diam saat reload (`validateCartItem` membuangnya). | Validasi `title` & `price` di awal `addToCart`. | P2 |
| **BL-10** | **LOW** | `src/components/HeroSection.jsx:51` | `resetKey` memakai `activeIndex` alih-alih ID produk. | Jika urutan produk berubah tanpa mengubah indeks, feedback bisa tetap tampil. | Ganti `resetKey: activeProductForHook?.id`. | P2 |

## 15. Rekomendasi Urutan Perbaikan

1. **Prioritas Utama (P0):** Buat satu helper validasi stok & terapkan di `currency.js`, `CartContext.jsx` (`BL-01`, `BL-02`, `BL-04`).
2. **Prioritas Menengah (P1):** Perbaiki `formatRupiah` & guard `whatsapp.js` (`BL-06`), perjelas pemisahan subtotal item stok habis di `CartContext`/`ShoppingCartPage` (`BL-03`), dan tambahkan deduplikasi/`Promise.allSettled` di `productApi.js` (`BL-05`).
3. **Opsional (P2):** Rapikan sorting invalid `catalogFilters.js` (`BL-07`), validasi `title`/`price` di `addToCart` (`BL-09`), `resetKey` Hero (`BL-10`), dan sync antar-tab (`BL-08`).

## 16. Hasil Build & `npm audit`

- **`npm run build`:** **LULUS** (`1.27s`, 67 modul, `dist/assets/index-BFMEKUjz.css` 48.23 kB, `dist/assets/index-PyhWU8dd.js` 237.43 kB).
- **`npm audit`:** **LULUS** (`found 0 vulnerabilities`).
- **Uji probe Node.js (read-only):** Berhasil mereproduksi `BL-01`, `BL-06`, dan `BL-07` secara langsung tanpa membuat file test atau menyentuh penyimpanan browser.

## 17. Keterbatasan Pengujian

- Tool browser automation / screenshot tidak tersedia pada sesi ini, sehingga alur klik end-to-end di browser nyata dan tampilan responsif aktual belum dijalankan.
- Simulasi *localStorage* penuh dan popup blocker WhatsApp dianalisis secara statis dari kode.

## 18. Kesimpulan Kesiapan Business Logic GADGETORY

Business logic GADGETORY **siap untuk skenario normal dengan data DummyJSON sehat**, namun **belum sepenuhnya tahan terhadap data cacat atau edge case ekstrem** karena ketatnya pengecekan `stock === 0` (`BL-01`), tidak adanya guard `maxStock <= 0` untuk item baru di `addToCart` (`BL-02`), serta tercampurnya item stok habis ke dalam total keranjang (`BL-03`). Menutup `BL-01`, `BL-02`, dan `BL-06` akan membuat fondasi logika GADGETORY jauh lebih solid sebelum masuk ke tahap fitur pemesanan lanjutan.

