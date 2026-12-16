# Analisis API DummyJSON — Katalog Produk GADGETORY

Dokumen ini berisi hasil pemeriksaan langsung terhadap empat endpoint kategori dari **DummyJSON API** beserta rekomendasi teknis untuk tahap pengembangan katalog **GADGETORY** menggunakan React.

> **Catatan Pemisahan Data & Rekomendasi:** Seluruh status akses, jumlah data, nama field, dan contoh nilai di dokumen ini merupakan **fakta hasil pemeriksaan langsung** terhadap keempat endpoint. Bagian mitigasi risiko, penerapan keputusan bisnis, dan alur pengambilan data merupakan **rekomendasi teknis** untuk tahap implementasi berikutnya.

---

## 1. Hasil Pemeriksaan Aksesibilitas Endpoint (Fakta API)

Keempat endpoint kategori berhasil diakses dengan status normal dan mengembalikan respons JSON yang valid:

| No | Kategori | URL Endpoint | Status Akses | Jumlah Produk (`total`) | `skip` | `limit` |
|---|---|---|---|---:|---:|---:|
| 1 | Smartphones | `https://dummyjson.com/products/category/smartphones` | Berhasil diakses | 16 | 0 | 16 |
| 2 | Laptops | `https://dummyjson.com/products/category/laptops` | Berhasil diakses | 5 | 0 | 5 |
| 3 | Tablets | `https://dummyjson.com/products/category/tablets` | Berhasil diakses | 3 | 0 | 3 |
| 4 | Mobile Accessories | `https://dummyjson.com/products/category/mobile-accessories` | Berhasil diakses | 14 | 0 | 14 |

**Total gabungan produk dari keempat kategori:** **38 produk**.

---

## 2. Struktur Respons API (`products`, `total`, `skip`, `limit`)

Keempat endpoint menggunakan format objek pembungkus (*wrapper*) JSON tingkat atas yang identik, berisi 4 properti utama:

1. **`products` (Array of Objects):** Daftar objek produk dalam kategori tersebut. Panjang array ini sesuai dengan nilai `limit` yang dikembalikan (16 untuk smartphones, 5 untuk laptops, 3 untuk tablets, dan 14 untuk mobile-accessories).
2. **`total` (Number):** Jumlah total seluruh produk yang tersedia di server untuk kategori tersebut.
3. **`skip` (Number):** Jumlah data yang dilewati dari awal daftar (bernilai `0` karena belum menggunakan paginasi).
4. **`limit` (Number):** Batas maksimal data yang dikembalikan dalam satu kali request. Karena jumlah produk tiap kategori masih di bawah batas default 30, seluruh produk di tiap kategori langsung termuat penuh dalam satu kali panggilan.

---

## 3. Identifikasi Seluruh Field Produk & Konsistensi Antar Kategori (Fakta API)

Berdasarkan pemeriksaan terhadap seluruh **38 objek produk** dari keempat endpoint, ditemukan bahwa **seluruh kategori memiliki struktur field yang 100% konsisten** (hanya ada 1 pola susunan kunci unik di seluruh 38 item).

Setiap objek produk memiliki **22 field** berikut:
`id`, `title`, `description`, `category`, `price`, `discountPercentage`, `rating`, `stock`, `tags`, `brand`, `sku`, `weight`, `dimensions`, `warrantyInformation`, `shippingInformation`, `availabilityStatus`, `reviews`, `returnPolicy`, `minimumOrderQuantity`, `meta`, `images`, `thumbnail`.

Pemeriksaan khusus terhadap kelengkapan data penting:
- **Field `brand`:** Terisi pada seluruh 38 produk (0 produk yang kosong/null).
- **Field `thumbnail`:** Terisi pada seluruh 38 produk (0 produk tanpa thumbnail).
- **Field `stock`:** Tersedia pada seluruh 38 produk dengan rentang nilai `0` hingga `92`.

---

## 4. Tabel Pemetaan Field untuk Katalog GADGETORY

Berikut pemetaan 8 field utama yang dibutuhkan oleh katalog GADGETORY beserta tipe data terverifikasi dan kegunaannya:

| Nama Field | Tipe Data | Contoh Nilai Terverifikasi | Kegunaan di Katalog GADGETORY |
|---|---|---|---|
| `id` | Number | `121` | Pengenal unik (*unique key*) setiap kartu produk saat dirender oleh React agar tidak terjadi duplikasi elemen. |
| `title` | String | `"iPhone 5s"` | Judul/nama produk pada kartu katalog, target utama fitur **Product Search**, dan isi pesan otomatis pada **WhatsApp Ordering**. |
| `description` | String | Deskripsi singkat produk | Penjelasan ringkas spesifikasi atau fungsi produk (dapat ditampilkan jika diperlukan sebagai informasi tambahan kartu). |
| `category` | String | `"smartphones"`, `"laptops"`, `"tablets"`, `"mobile-accessories"` | Label kategori pada kartu produk dan acuan utama fitur **Product Filter** berdasarkan kategori. |
| `price` | Number | `199.99` | Menampilkan harga produk di kartu katalog (nilai asli dari API berbentuk angka desimal dalam satuan USD). |
| `stock` | Number | `25` (atau `0` pada item habis) | Menampilkan jumlah stok tersedia sekaligus menjadi penentu logika **Keputusan Bisnis** (aktif/nonaktif tombol WhatsApp). |
| `brand` | String | `"Apple"`, `"Amazon"` | Informasi merek produk dan dapat dipakai sebagai filter tambahan atau kata kunci pendukung jika dibutuhkan. |
| `thumbnail` | String (URL) | URL gambar `.webp` | Sumber gambar pratinjau produk pada kartu katalog agar tampilan ringan dan cepat dimuat di smartphone. |

---

## 5. Verifikasi Field `stock` & Penerapan Keputusan Bisnis Resmi GADGETORY

### Fakta Verifikasi Field `stock`
- Field `stock` **benar-benar tersedia** di seluruh 38 produk dari keempat kategori dan bertipe **Number** (bilangan bulat non-negatif).
- Rentang nilai `stock` per kategori saat pemeriksaan:
  - `smartphones`: `0` sampai `82`
  - `laptops`: `24` sampai `75`
  - `tablets`: `47` sampai `92`
  - `mobile-accessories`: `1` sampai `69`
- **Bukti data stok habis (`stock === 0`):** Pada kategori `smartphones`, terdapat produk nyata dengan `id: 132`, `title: "Samsung Galaxy S8"`, `stock: 0`, dan `availabilityStatus: "Out of Stock"`. Ini memastikan skenario stok habis bisa langsung diuji menggunakan data asli dari API.

### Rekomendasi Penerapan Keputusan Bisnis
Berdasarkan aturan resmi GADGETORY:
- **Kondisi `stock === 0` (Stok Habis):**
  1. Kartu produk tetap dirender di daftar katalog (tidak disembunyikan).
  2. Tampilkan label visual yang jelas bertuliskan **"Stok Habis"** (bisa menggantikan atau mendampingi angka stok).
  3. Tombol pemesanan WhatsApp dibuat dalam keadaan **nonaktif** (*disabled*) secara fungsi dan tampilan, sehingga tidak membuka tautan WhatsApp saat diklik.
- **Kondisi `stock > 0` (Stok Tersedia):**
  1. Tampilkan jumlah stok yang tersedia pada kartu produk.
  2. Tombol pemesanan WhatsApp **aktif** dan mengarahkan pelanggan ke WhatsApp penjual dengan pesan otomatis berisi nama produk (`title`).

---

## 6. Identifikasi Potensi Masalah & Rekomendasi Mitigasi

| Potensi Masalah | Penjelasan Risiko | Rekomendasi Penanganan di React |
|---|---|---|
| **Kegagalan Request / Jaringan** | Salah satu atau seluruh endpoint gagal diakses karena koneksi internet pengguna terputus atau gangguan server sementara. | Gunakan status `loading` saat mengambil data dan status `error` dengan pesan ramah pengguna serta tombol "Coba Lagi" jika request gagal. Pastikan tetap mengecek status respons HTTP sebelum memproses JSON. |
| **Kegagalan Parsial (Salah Satu Kategori Gagal)** | Karena ada 4 endpoint terpisah, ada kemungkinan 3 kategori berhasil namun 1 kategori gagal dimuat. | Gunakan penanganan error yang jelas: apakah menghentikan seluruh tampilan dengan pesan error, atau tetap menampilkan kategori yang berhasil dimuat sambil memberi catatan ringan jika ada kategori yang gagal. Untuk pemula, mengambil keempatnya sekaligus dan menampilkan pesan error jika ada yang gagal sudah cukup sederhana dan aman. |
| **Gambar Gagal Dimuat (`thumbnail`)** | URL gambar dari CDN eksternal bisa lambat, diblokir jaringan tertentu, atau gagal dimuat di perangkat pengguna. | Siapkan penanganan kejadian error pada elemen gambar agar menampilkan gambar cadangan (*fallback*) atau kotak ikon pengganti sehingga tata letak kartu tidak rusak. |
| **Data Kosong Setelah Pencarian/Filter** | Pelanggan mengetik kata kunci yang tidak cocok dengan produk mana pun atau kombinasi filter tidak menghasilkan data. | Bedakan antara "data dari API belum datang" dengan "hasil pencarian/filter kosong". Tampilkan pesan informatif seperti *"Produk tidak ditemukan"* beserta tombol cepat untuk mereset pencarian dan filter. |
| **Nilai `brand` atau Field Opsional Tidak Terduga** | Meskipun saat ini seluruh 38 produk memiliki `brand`, data API publik bisa berubah sewaktu-waktu. | Selalu gunakan nilai cadangan aman saat membaca `brand` (misalnya tidak memaksa menampilkan atau memfilter nilai kosong) agar aplikasi tidak crash jika suatu saat ada produk tanpa `brand`. |

---

## 7. Rekomendasi Cara Mengambil & Menggabungkan 4 Kategori di React (Pendekatan Pemula)

Untuk menggabungkan produk dari 4 URL kategori menjadi satu katalog utuh di React tanpa kerumitan berlebih, gunakan pendekatan berikut:

1. **Siapkan Daftar URL Kategori:** Simpan keempat URL endpoint kategori dalam satu daftar (array) agar mudah dikelola dan tidak perlu menulis logika pengambilan data berulang kali.
2. **Ambil Data Sekaligus saat Halaman Pertama Kali Dibuka:** Jalankan proses pengambilan data di dalam efek inisialisasi awal komponen utama React. Kirim request ke keempat URL secara bersamaan (paralel) agar waktu tunggu pengguna di smartphone lebih singkat dibanding mengambilnya satu per satu secara berurutan.
3. **Gabungkan Array `products`:** Setelah keempat respons JSON berhasil diterima, ambil properti `products` dari masing-masing respons, lalu gabungkan menjadi satu array datar berisi 38 produk.
4. **Simpan ke Satu State Utama:** Simpan hasil gabungan tersebut ke dalam satu state daftar produk di komponen utama.
5. **Terapkan Pencarian & Filter dari State Tersebut:** Fitur **Product Search** (berdasarkan `title`) dan **Product Filter** (berdasarkan `category` dan opsional `brand`) cukup menyaring array gabungan di memori secara langsung tanpa perlu memanggil API berulang kali setiap pengguna mengetik atau memilih kategori.
6. **Gunakan `id` sebagai Key:** Karena seluruh produk berasal dari database DummyJSON yang sama, nilai `id` dijamin unik di seluruh 38 produk dan aman dijadikan `key` daftar di React.

