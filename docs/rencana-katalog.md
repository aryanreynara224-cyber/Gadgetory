# Rencana Pengembangan Website Katalog Produk — GADGETORY

Dokumen ini merupakan perencanaan produk dan teknis untuk membangun website katalog digital **GADGETORY** dalam satu file `katalog.html` (HTML, CSS, JavaScript, dan React 18) dengan pendekatan *mobile-first* tanpa backend atau database sendiri.

---

## 1. Project Overview

- **Nama Proyek:** GADGETORY
- **Jenis Usaha:** UMKM toko elektronik yang menjual perangkat teknologi seperti smartphone, laptop, tablet, aksesoris elektronik, dan perangkat teknologi lainnya.
- **Target Pelanggan:** Mahasiswa, pekerja, dan masyarakat umum yang membutuhkan perangkat elektronik dan mayoritas mengakses katalog melalui smartphone.
- **Tujuan Utama Website:**
  1. Mempermudah pelanggan menemukan produk elektronik secara mandiri dan cepat.
  2. Menampilkan informasi produk secara jelas dan terstruktur dalam satu halaman katalog.
  3. Mengurangi pertanyaan berulang pelanggan kepada admin melalui WhatsApp.
  4. Mempermudah pelanggan menghubungi penjual untuk melakukan pemesanan langsung via WhatsApp.

---

## 2. Customer Problem

### Masalah Utama Pelanggan & Operasional Saat Ini
1. **Pencarian produk lambat dan tidak terstruktur:** Pemilik usaha masih mengirimkan foto dan detail produk satu per satu lewat chat WhatsApp, sehingga pelanggan kesulitan mencari atau membandingkan produk berdasarkan nama, kategori, merek, dan harga.
2. **Informasi stok dan harga tidak langsung terlihat:** Pelanggan harus bertanya berulang kali kepada admin mengenai ketersediaan barang dan harga sebelum memutuskan membeli.
3. **Proses menghubungi penjual kurang praktis:** Tanpa daftar produk yang rapi, pelanggan harus mengetik ulang nama produk yang ingin ditanyakan atau dipesan, sementara admin harus menjawab pertanyaan yang sama berulang kali.

### Solusi dari Katalog GADGETORY
Website katalog GADGETORY memusatkan seluruh daftar produk dalam satu tampilan web yang ramah di layar smartphone. Pelanggan dapat langsung melihat foto, nama, kategori, harga, dan stok, lalu mencari atau menyaring produk secara instan. Ketika sudah menemukan produk yang cocok, pelanggan cukup menekan satu tombol untuk langsung membuka chat WhatsApp penjual dengan format pesan yang sudah mencantumkan nama produk.

---

## 3. Feature Planning

Website hanya mencakup **lima fitur utama** berikut, dengan pemanfaatan field data yang telah diverifikasi dari dokumentasi DummyJSON API (`https://dummyjson.com/products?limit=30`):

### 1. Product Catalog
- **Fungsi:** Menampilkan seluruh daftar produk dalam bentuk kartu katalog yang rapi dan mudah digulir di layar smartphone maupun desktop.
- **Alasan Dibutuhkan Pelanggan:** Menggantikan pengiriman foto satu per satu lewat chat sehingga pelanggan bisa langsung melihat etalase produk secara menyeluruh kapan saja.
- **Informasi Produk yang Diperlukan (Field API Terverifikasi):**
  - Gambar produk (`thumbnail`)
  - Nama produk (`title`)
  - Kategori (`category`)
  - Harga (`price`)
  - Informasi stok (`stock`)

### 2. Product Search
- **Fungsi:** Menyediakan kolom pencarian agar pelanggan dapat mengetik kata kunci dan langsung menyaring daftar produk berdasarkan nama produk.
- **Alasan Dibutuhkan Pelanggan:** Pelanggan yang sudah mengincar perangkat tertentu tidak perlu menggulir seluruh daftar atau menunggu balasan admin.
- **Informasi Produk yang Diperlukan (Field API Terverifikasi):**
  - Nama produk (`title`)

### 3. Product Filter
- **Fungsi:** Menyediakan pilihan penyaringan produk berdasarkan kategori, serta opsi penyaringan merek (*brand*) apabila datanya tersedia dan relevan pada hasil API.
- **Alasan Dibutuhkan Pelanggan:** Pelanggan sering mencari berdasarkan jenis perangkat atau merek tertentu.
- **Informasi Produk yang Diperlukan (Field API Terverifikasi):**
  - Kategori produk (`category`)
  - Merek produk (`brand`) — *Catatan analisis API:* berdasarkan dokumentasi DummyJSON, tidak semua item memiliki field `brand` (beberapa item bisa bernilai kosong/`null`), sehingga daftar filter kategori dan merek sebaiknya diambil secara dinamis dari data yang diterima dan menangani item tanpa merek dengan aman. Selain itu, endpoint default `limit=30` pada DummyJSON berisi beragam kategori sampel umum, sehingga mekanisme filter dinamis penting agar seluruh data tetap terkelompok rapi.

### 4. WhatsApp Ordering
- **Fungsi:** Menyediakan tombol pemesanan di setiap kartu produk yang mengarahkan pelanggan ke WhatsApp penjual dengan pesan otomatis yang sudah menyertakan nama produk.
- **Alasan Dibutuhkan Pelanggan:** Mempercepat proses pemesanan tanpa harus membuat akun, mengisi formulir panjang, atau mengetik ulang nama produk di chat.
- **Informasi Produk yang Diperlukan (Field API Terverifikasi):**
  - Nama produk (`title`) untuk disisipkan ke teks pesan WhatsApp otomatis.

### 5. Business Decision
- **Fungsi:** Menerapkan satu aturan bisnis yang disepakati pemilik usaha untuk menjaga kejelasan informasi katalog dan kelancaran operasional chat dengan admin.
- **Alasan Dibutuhkan Pelanggan:** Menghindari salah paham terkait harga, ketersediaan stok, atau prioritas produk saat pelanggan melihat katalog sebelum menghubungi penjual.
- **Informasi Produk yang Diperlukan (Field API Terverifikasi):**
  - Bergantung pada opsi yang dipilih di Bagian 6, menggunakan field `price` dan/atau `stock`.

---

## 4. User Flow

Alur penggunaan katalog oleh pelanggan (berorientasi *mobile-first*):

1. **Membuka Website:** Pelanggan membuka halaman `katalog.html` melalui browser di smartphone. Sistem mengambil data 30 produk dari DummyJSON API dan menampilkannya sebagai daftar kartu produk.
2. **Mencari & Menyaring Produk:**
   - Jika sudah tahu nama barangnya, pelanggan mengetik kata kunci di kolom **Product Search**.
   - Jika ingin menelusuri jenis barang tertentu, pelanggan memilih kategori (dan/atau merek jika diaktifkan) pada **Product Filter**.
   - Daftar produk langsung diperbarui di layar sesuai pencarian dan filter.
3. **Melihat Informasi Produk:** Pelanggan membaca detail yang tampil pada kartu produk: gambar (`thumbnail`), nama (`title`), kategori (`category`), harga (`price`), dan sisa stok (`stock`), termasuk penyesuaian dari keputusan bisnis yang diterapkan.
4. **Menghubungi Penjual via WhatsApp:** Pelanggan menekan tombol pesan WhatsApp pada produk yang diinginkan. Browser otomatis membuka aplikasi/halaman WhatsApp menuju nomor penjual dengan draf pesan yang sudah berisi nama produk tersebut, sehingga pelanggan tinggal mengirim pesan.

---

## 5. Development Roadmap

Urutan pengerjaan disusun bertahap (satu pekerjaan per langkah) agar mudah diikuti oleh mahasiswa pemula dalam satu file `katalog.html`:

1. **Langkah 1 — Persiapan Kerangka File Tunggal & Setup React 18:**
   - *Pekerjaan:* Menyiapkan file `katalog.html` dengan struktur HTML dasar, viewport *mobile-first*, stylesheet dasar, serta memuat React 18 dan ReactDOM.
   - *Hasil yang Diharapkan:* Halaman kosong dapat dibuka di browser dan menampilkan judul toko GADGETORY tanpa error di konsol.
2. **Langkah 2 — Pengambilan Data API DummyJSON:**
   - *Pekerjaan:* Mengambil data produk dari `https://dummyjson.com/products?limit=30` dan menyimpannya di state React, lengkap dengan status loading dan pesan jika gagal memuat data.
   - *Hasil yang Diharapkan:* Data 30 produk berhasil diterima aplikasi dan siap ditampilkan.
3. **Langkah 3 — Fitur Product Catalog (Tampilan Kartu Mobile-First):**
   - *Pekerjaan:* Membangun tampilan daftar kartu produk yang menampilkan gambar, nama, kategori, harga, dan stok dengan tata letak responsif (1 kolom di HP, multi-kolom di layar lebih lebar).
   - *Hasil yang Diharapkan:* Seluruh produk tampil rapi, teks terbaca jelas, dan gambar tidak terpotong di layar smartphone.
4. **Langkah 4 — Fitur Product Search:**
   - *Pekerjaan:* Menambahkan kolom input pencarian dan menghubungkannya dengan state agar daftar produk otomatis tersaring berdasarkan kecocokan nama produk, serta menampilkan pesan jika produk tidak ditemukan.
   - *Hasil yang Diharapkan:* Mengetik kata kunci langsung memperbarui daftar produk secara real-time.
5. **Langkah 5 — Fitur Product Filter (Kategori & Pertimbangan Merek):**
   - *Pekerjaan:* Membuat daftar tombol atau dropdown kategori secara dinamis dari data API (serta filter merek jika diputuskan relevan dan tersedia pada data) yang dapat bekerja selaras bersama pencarian nama.
   - *Hasil yang Diharapkan:* Pelanggan bisa menyaring produk berdasarkan kategori (dan merek jika aktif) dan mengembalikannya ke pilihan "Semua".
6. **Langkah 6 — Fitur WhatsApp Ordering:**
   - *Pekerjaan:* Menambahkan tombol pesan pada setiap kartu produk yang mengarah ke tautan WhatsApp penjual dengan teks pesan otomatis berisi nama produk.
   - *Hasil yang Diharapkan:* Menekan tombol pesan membuka WhatsApp dengan nomor tujuan dan nama produk yang benar.
7. **Langkah 7 — Penerapan Business Decision:**
   - *Pekerjaan:* Mengimplementasikan satu keputusan bisnis yang telah Anda pilih dari Bagian 6 ke dalam tampilan atau logika katalog.
   - *Hasil yang Diharapkan:* Aturan bisnis berjalan konsisten di seluruh kartu produk.
8. **Langkah 8 — Uji Coba Akhir di Layar Mobile & Desktop:**
   - *Pekerjaan:* Menguji seluruh alur pencarian, filter, tampilan stok/harga, tombol WhatsApp, dan kerapian tampilan pada ukuran layar smartphone serta desktop.
   - *Hasil yang Diharapkan:* Website siap digunakan tanpa error dan memenuhi seluruh kriteria proyek.

---

## 6. Business Decision Options

Berikut tiga alternatif keputusan bisnis yang relevan dengan operasional GADGETORY. **Silakan pilih satu opsi** yang paling sesuai dengan kebutuhan Anda:

### Opsi A: Penanganan Produk dengan Stok Habis (`stock === 0`)
- **Permasalahan yang Ingin Diselesaikan:** Pelanggan sering kecewa atau tetap mengirim chat menanyakan produk yang sebenarnya sudah habis stoknya, sehingga admin harus menjelaskan ulang bahwa barang kosong.
- **Cara Penerapan:** Jika nilai `stock` bernilai `0`, kartu produk tetap tampil namun diberi tanda visual "Stok Habis" yang jelas dan tombol pemesanan WhatsApp dinonaktifkan (atau diubah keterangannya agar tidak memicu pesanan kosong).
- **Kelebihan:** Mengurangi chat masuk untuk barang yang tidak tersedia dan meningkatkan kepercayaan pelanggan karena status stok jujur sejak awal.
- **Kekurangan:** Pelanggan tidak bisa langsung menanyakan perkiraan kapan barang tersebut akan tersedia kembali melalui tombol yang sama.

### Opsi B: Konversi & Format Harga ke Rupiah (IDR)
- **Permasalahan yang Ingin Diselesaikan:** Data `price` dari DummyJSON API menggunakan angka satuan dolar AS (USD), yang dapat membingungkan pelanggan lokal di Indonesia saat memperkirakan harga barang.
- **Cara Penerapan:** Mengalikan nilai `price` dari API dengan kurs tetap yang ditentukan (misalnya Rp16.000 per 1 USD) lalu memformat tampilannya menjadi format mata uang Rupiah yang mudah dibaca.
- **Kelebihan:** Harga langsung terasa realistis dan familiar bagi mahasiswa, pekerja, dan masyarakat umum di Indonesia tanpa perlu menghitung kurs sendiri.
- **Kekurangan:** Karena kurs yang dipakai bersifat statis di sisi klien, angka Rupiah hanya bersifat estimasi simulasi dan tidak mengikuti fluktuasi kurs harian secara otomatis.

### Opsi C: Penandaan Stok Terbatas & Prioritas Produk Tersedia
- **Permasalahan yang Ingin Diselesaikan:** Pelanggan sulit membedakan mana produk yang stoknya masih aman dan mana yang hampir habis, serta berisiko melihat produk kosong di urutan paling atas.
- **Cara Penerapan:** Menampilkan label peringatan "Stok Terbatas" secara otomatis untuk produk dengan jumlah `stock` rendah (misalnya di bawah 10 unit) serta mengurutkan produk yang masih memiliki stok di bagian atas daftar.
- **Kelebihan:** Membantu pelanggan mengambil keputusan lebih cepat untuk barang yang hampir habis dan memastikan produk yang siap jual selalu mendapat perhatian utama.
- **Kekurangan:** Memerlukan penentuan batas angka stok terbatas yang disepakati dan sedikit logika pengurutan tambahan pada daftar produk.

---

## 7. Project Scope

### Termasuk dalam Proyek (In-Scope)
- Website katalog satu halaman dalam 1 file tunggal bernama `katalog.html` menggunakan HTML, CSS, JavaScript, dan React 18.
- Pengambilan data produk dari DummyJSON API (`https://dummyjson.com/products?limit=30`).
- Desain *mobile-first* yang nyaman diakses melalui smartphone maupun desktop.
- Lima fitur utama sesuai ketentuan:
  1. **Product Catalog** (gambar, nama, kategori, harga, stok).
  2. **Product Search** (pencarian berdasarkan nama produk).
  3. **Product Filter** (penyaringan berdasarkan kategori, serta merek bila relevan dengan data API).
  4. **WhatsApp Ordering** (tombol pemesanan otomatis ke WhatsApp penjual berisi nama produk).
  5. **Business Decision** (satu keputusan bisnis pilihan Anda dari Bagian 6).

### Sengaja Tidak Dikembangkan (Out-of-Scope)
Agar proyek tetap sederhana, realistis dikerjakan pemula, dan fokus pada tujuan utama katalog, fitur berikut **tidak** dimasukkan:
- Login dan registrasi pengguna.
- Keranjang belanja (*shopping cart*) dan proses *checkout* multi-produk.
- Integrasi *payment gateway* atau pembayaran online.
- Dashboard admin atau fitur tambah/edit/hapus produk (CRUD).
- Backend atau database sendiri.
- Fitur tambahan lain di luar lima fitur utama (seperti ulasan pengguna, wishlist, atau halaman detail terpisah).

