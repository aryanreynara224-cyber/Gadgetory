# Implementation 012C: Cross-Tab Cart Sync & Hero Logic Cleanup (GADGETORY)

- **Skill:** `antislop` v4.1.6
- **Mode:** `DURING`
- **Cakupan:** Hanya `BL-08` (sinkronisasi keranjang antar-tab via event `storage`) dan `BL-10` (identitas `resetKey` Hero berbasis ID produk).
- **Di luar cakupan (tidak disentuh):** Desain visual/CSS, layout, warna, tipografi, CRUD keranjang satu tab, key `gadgetory_cart`, validasi stok Prompt 12A, validasi harga Prompt 12B, kurs `Rp18.300/USD`, placeholder WhatsApp `6281234567890`, API, search/filter/sorting, dan dependency.

## 1. Ringkasan Perubahan & Status

| ID | Status | Ringkasan |
|---|---|---|
| **BL-08** | **FIXED** | Ditambahkan `parseCartStorageEventValue()` di `src/utils/cartStorage.js` dan listener `window.addEventListener("storage", ...)` di `src/context/CartContext.jsx` untuk key `gadgetory_cart` (dan `key === null` saat `localStorage.clear()`). Tab penerima memperbarui `lastSerializedRef` sebelum `commitItems()` sehingga tidak pernah menulis balik ke `localStorage` (mencegah loop sinkronisasi). Payload rusak/invalid ditolak tanpa menimpa state valid yang sedang aktif. |
| **BL-10** | **FIXED** | `resetKey` pada `useAddToCartFeedback` di `src/components/HeroSection.jsx` diubah dari `activeIndex` menjadi identitas produk stabil `activeResetKey` (`hasValidProductId(activeProductForHook?.id) ? String(activeProductForHook.id).trim() : null`). |

## 2. Daftar File yang Diubah

- [cartStorage.js](file:///d:/short%20class%20dibimbing/gadgetory/src/utils/cartStorage.js) — menambah `parseCartStorageEventValue(rawValue)` yang memanfaatkan `sanitizeCartItems` dan `serializeCartItems` yang sudah ada.
- [CartContext.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/context/CartContext.jsx) — menambah impor `CART_STORAGE_KEY` dan `parseCartStorageEventValue`, serta `useEffect` listener event `storage` dengan cleanup pada unmount.
- [HeroSection.jsx](file:///d:/short%20class%20dibimbing/gadgetory/src/components/HeroSection.jsx) — mengganti `resetKey: activeIndex` menjadi `resetKey: activeResetKey` memakai `hasValidProductId` dari `currency.js`.

Tidak ada file baru yang dibuat atau dihapus.

## 3. Mekanisme Sinkronisasi Storage (`BL-08`)

1. Saat tab lain berhasil menyimpan perubahan ke `gadgetory_cart` (atau menjalankan `localStorage.clear()`), browser memicu event `storage` pada tab lain dengan origin yang sama.
2. Handler memfilter:
   - `event.key !== null && event.key !== CART_STORAGE_KEY` -> diabaikan.
   - `event.storageArea && event.storageArea !== window.localStorage` -> diabaikan.
3. Payload divalidasi lewat `parseCartStorageEventValue(event.newValue)`:
   - `null` -> dianggap keranjang kosong valid (`items: []`).
   - JSON valid dan lolos `sanitizeCartItems` tanpa error (`hadInvalid === false`) -> dianggap valid.
   - JSON malformed, non-array, stok/harga/judul/ID/quantity invalid, `quantity > stock`, atau duplikasi ID -> dianggap **invalid** (`valid: false`).
4. Jika `valid === false`, state valid yang sedang berjalan **tidak ditimpa**, tidak ada write-back, dan `storageNotice` menampilkan: `"Perubahan keranjang dari tab lain tidak valid dan diabaikan."`
5. Jika `valid === true` dan `parsed.serialized !== lastSerializedRef.current`, **`lastSerializedRef.current` diperbarui lebih dahulu** sebelum `commitItems(parsed.items)`. Akibatnya, efek persistensi `useEffect([items])` melihat serialisasi sama dan **tidak menulis ulang `localStorage`**.
6. Seluruh nilai turunan (`totalItems`, `savedUnits`, `unavailableItems`, `subtotalUSD`), badge `Navbar`, dan tampilan `ShoppingCartPage` ikut terbarui otomatis melalui React state dan `useMemo`.

### Kebijakan Konflik & Keterbatasan `localStorage`

- Pendekatan yang digunakan adalah **last-write-wins sederhana** (perubahan terakhir yang tersimpan di `localStorage` akan dibaca oleh tab lain).
- Karena `localStorage` tidak memiliki transaksi atomik atau penggabungan per-item, jika dua tab mengubah keranjang secara bersamaan dalam jeda milidetik yang sama, perubahan dari tab yang menulis paling akhir dapat menimpa perubahan tab sebelumnya.

## 4. Perubahan Hero `resetKey` (`BL-10`)

- Sebelum: `useAddToCartFeedback(activeProductForHook, { resetKey: activeIndex })`
- Sesudah:
  ```js
  const activeResetKey = hasValidProductId(activeProductForHook?.id)
    ? String(activeProductForHook.id).trim()
    : null;
  ```
- Jika daftar produk berubah urutannya namun produk aktif tetap memiliki ID yang sama, feedback tidak di-reset tanpa alasan.
- Jika produk aktif berganti ke ID berbeda, feedback segera dibersihkan.
- Jika daftar produk kosong atau ID tidak valid, `activeResetKey` bernilai `null` secara stabil.
- Seluruh interaksi carousel (panah, drag mouse/touch, keyboard, 5 ticks, klik produk belakang, kartu produk aktif, `Lihat Detail`, `Tambah ke Keranjang`) tidak berubah.

## 5. Hasil Pengujian

### A. Pengujian Otomatis Node.js (`ALL_12C_TESTS_PASSED`)
*(Simulasi event & fungsi murni di Node.js, **bukan** dua tab browser sungguhan.)*
- Tab A tambah item -> Tab B menerima item (`updated: true`, `length: 1`).
- Tab A ubah kuantitas (`1 -> 3`) dan tambah item kedua -> Tab B menerima `quantity: 3` & `length: 2`.
- Tab A hapus item -> Tab B menerima penghapusan (`length: 1`, `id: 2`).
- Tab A kosongkan keranjang (`[]`) -> Tab B menerima keranjang kosong (`length: 0`).
- Event `newValue: null` saat sudah kosong -> diabaikan (`updated: false`); saat berisi -> keranjang dikosongkan (`updated: true`, `length: 0`).
- Event malformed (`{bad-json`), non-array, stok negatif (`-1`), stok string (`"5"`), harga negatif (`-5`), `quantity: 0`, ID duplikat, dan `quantity > stock` (`99`) -> semuanya ditolak (`valid: false`, `ignored: true`) dan state valid Tab B tidak berubah.
- Tidak terjadi write-back loop (`writeCount` tetap `5`, tepat sejumlah aksi tulis dari Tab A).
- Tanpa `window`/`localStorage` -> `isLocalStorageAvailable()` aman mengembalikan `false`.
- Hero `resetKey`: ID numerik/string di-trim stabil, `null`/`{}`/`""`/`NaN` menghasilkan `null`, urutan array dibalik dengan ID produk sama tetap menghasilkan key sama (`"10"`), ID berbeda pada indeks sama menghasilkan key berbeda.

### B. Build & Keamanan
- **`npm run build`:** **LULUS** (`1.15s`, `67 modules transformed`, `dist/index.html` 0.71 kB, `dist/assets/index-BFMEKUjz.css` 48.23 kB, `dist/assets/index-C2IDp1SM.js` 242.40 kB).
- **`npm audit`:** **LULUS** (`found 0 vulnerabilities`).

### C. Pengujian Browser & Keterbatasan
- Tool browser automation / screenshot **tidak tersedia** pada sesi ini, sehingga **pengujian dua tab browser sungguhan** (mis. membuka `http://localhost:5173` di Tab A dan Tab B secara paralel) dan uji klik langsung Hero carousel belum dijalankan oleh agen. Disarankan melakukan verifikasi manual singkat di browser pada dua tab berdampingan.
- Seluruh 10 temuan `audit-012-business-logic-edge-cases.md` (`BL-01` s.d. `BL-10`) kini telah ditangani.

