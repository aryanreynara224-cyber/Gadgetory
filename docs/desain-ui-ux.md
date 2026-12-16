# Rancangan UI/UX Website Katalog Produk — GADGETORY

Dokumen ini merupakan panduan desain antarmuka dan pengalaman pengguna (*UI/UX*) untuk website katalog elektronik **GADGETORY**, disusun berdasarkan [rencana-katalog.md](file:///d:/short%20class%20dibimbing/DSF%2056.2/rencana-katalog.md) dan [analisis-api.md](file:///d:/short%20class%20dibimbing/DSF%2056.2/analisis-api.md) agar siap diimplementasikan dalam satu file `katalog.html` menggunakan HTML, CSS, JavaScript, dan React 18.

---

## 1. Konsep dan Identitas Visual GADGETORY

- **Konsep Utama:** *Clean Tech Catalog* — tampilan modern, minimalis, dan profesional dengan hierarki informasi yang tegas agar pengunjung langsung fokus pada produk elektronik tanpa gangguan dekorasi berlebihan.
- **Karakteristik Pengalaman Pengguna:**
  - **Mobile-first & Ringan:** Dirancang lebih dulu untuk kenyamanan layar smartphone (mayoritas pelanggan UMKM), lalu diperluas rapi ke tablet dan desktop.
  - **Cepat Dipindai:** Informasi penting seperti foto, merek, harga, status stok, dan tombol WhatsApp dapat dibaca dalam hitungan detik oleh pelajar, mahasiswa, pekerja, maupun masyarakat umum.
  - **Konsisten:** Menggunakan sistem jarak (*spacing*), sudut membulat (*border-radius*), dan bayangan lembut (*shadow*) yang seragam di seluruh komponen.

---

## 2. Palet Warna (Kode HEX)

Palet dirancang menggunakan dominasi **biru tua / navy** sebagai identitas toko elektronik yang terpercaya, dipadukan dengan aksen biru teknologi yang cerah dan latar putih keabuan yang bersih.

| Peran Warna | Nama Warna | Kode HEX | Penggunaan | Kontras & Keterbacaan |
|---|---|---|---|---|
| **Primary (Utama)** | Deep Navy | `#0F2942` | Navbar, judul utama, latar Hero, elemen identitas merek | Memberi kesan profesional, stabil, dan khas teknologi. |
| **Primary Hover / Secondary Navy** | Royal Navy | `#1E3A8A` | Gradasi lembut Hero atau status aktif tombol navigasi | Menjaga kedalaman visual tetap konsisten. |
| **Accent (Aksen Teknologi)** | Electric Blue | `#0284C7` | Badge kategori, sorotan fokus input pencarian, tautan aktif | Segar, modern, dan kontras jelas di atas latar putih. |
| **Action (Tombol WhatsApp)** | Emerald WhatsApp | `#15803D` | Tombol aktif **"Pesan via WhatsApp"** (hover `#166534`) | Langsung dikenali pengguna sebagai aksi WhatsApp dengan kontras teks putih tinggi. |
| **Background (Latar Halaman)** | Cool Off-White | `#F8FAFC` | Latar belakang utama halaman | Tidak menyilaukan mata saat menggulir 38 produk. |
| **Surface (Kartu Produk)** | Pure White | `#FFFFFF` | Latar kartu produk, search bar, dan filter bar | Memisahkan area produk dari latar halaman dengan batas `#E2E8F0`. |
| **Text Primary** | Slate Dark | `#0F172A` | Nama produk (`title`), harga (`price`), heading section | Kontras sangat tinggi di atas `#FFFFFF` dan `#F8FAFC`. |
| **Text Secondary** | Slate Muted | `#475569` | Nama merek (`brand`), deskripsi hero, label pendukung | Membedakan teks sekunder tanpa mengurangi keterbacaan. |
| **Status Tersedia** | Soft Green | `#DCFCE7` (latar) / `#166534` (teks) | Badge jumlah stok saat `stock > 0` | Menunjukkan barang siap dipesan secara positif. |
| **Status Stok Habis** | Soft Red / Neutral | `#FEE2E2` (latar) / `#991B1B` (teks) | Badge **"Stok Habis"** saat `stock === 0` | Memberi sinyal peringatan yang langsung terlihat. |
| **Disabled State** | Muted Gray | `#E2E8F0` (latar) / `#64748B` (teks) | Tombol WhatsApp nonaktif saat `stock === 0` | Menegaskan bahwa tombol tidak dapat diklik. |

---

## 3. Rekomendasi Tipografi

Menggunakan kombinasi dua jenis huruf modern dari Google Fonts yang ringan dan sangat jelas di layar smartphone maupun desktop:

- **Font Judul & Logo:** **Plus Jakarta Sans** (ketebalan *SemiBold 600* dan *Bold 700*)
  - Digunakan untuk logo GADGETORY, judul Hero, judul section, dan nama produk (`title`). Memberikan kesan modern, rapi, dan bersahabat.
- **Font Isi, Metadata & Angka:** **Inter** (ketebalan *Regular 400*, *Medium 500*, dan *SemiBold 600*)
  - Digunakan untuk deskripsi singkat, merek (`brand`), kategori (`category`), angka harga (`price`), informasi stok (`stock`), serta teks tombol. Huruf `Inter` memiliki keterbacaan sangat baik pada ukuran kecil di layar HP.

**Skala Ukuran & Konsistensi Gaya:**
- **Judul Hero:** `28px` (smartphone) hingga `40px` (desktop), tebal `700`.
- **Judul Produk di Kartu:** `16px–18px`, tebal `600`, maksimal 2 baris agar tinggi kartu seragam.
- **Harga Produk:** `18px–20px`, tebal `700` dengan warna `#0F2942` agar langsung menonjol.
- **Label Kategori & Merek:** `12px–13px`, tebal `500`.
- **Spacing, Radius & Shadow:**
  - *Border-radius:* `12px` untuk kartu produk dan kotak gambar; `8px` untuk tombol dan input pencarian; `9999px` (pill) untuk tombol filter kategori dan badge stok.
  - *Shadow:* Bayangan halus (`0 1px 3px rgba(15, 23, 42, 0.08)`) pada kondisi normal, sedikit lebih tegas saat kartu disorot di desktop.

---

## 4. Struktur dan Deskripsi Setiap Bagian Halaman

Halaman disusun vertikal dari atas ke bawah dengan alur yang logis dan tanpa elemen pengganggu:

1. **Navbar (Bagian Atas):**
   - Posisi menempel di atas layar (*sticky*) dengan latar `#0F2942` (Deep Navy) dan teks putih agar identitas merek selalu terlihat saat pelanggan menggulir katalog.
   - Kiri: Logo teks **GADGETORY** (dengan ikon perangkat sederhana).
   - Kanan: Navigasi ringkas (tautan lompat ke **Beranda** dan **Katalog**), tetap bersih tanpa menu bertingkat atau tombol login.
2. **Hero Section:**
   - Latar bernuansa biru tua (`#0F2942` ke `#1E3A8A`) dengan kontras teks putih yang tinggi.
   - Berisi: judul utama yang mengajak pelanggan menemukan perangkat elektronik pilihan, deskripsi singkat 1–2 kalimat tentang kemudahan cek stok & pesan langsung via WhatsApp, serta satu tombol ajakan bertindak (**Lihat Katalog**) yang menggulir halus ke area produk.
3. **Search Bar & Category Filter (Area Kontrol Katalog):**
   - Diletakkan tepat di atas daftar produk agar mudah dijangkau ibu jari di smartphone.
   - **Search Bar:** Input pencarian lebar penuh (di HP) dengan ikon kaca pembesar dan teks petunjuk *"Cari nama produk (mis. iPhone, MacBook, iPad)..."*, ditambah tombol hapus teks cepat jika sudah terisi.
   - **Category Filter:** Lima tombol pil yang sejajar dan bisa digeser horizontal di HP: **Semua**, **Smartphones**, **Laptops**, **Tablets**, dan **Mobile Accessories**. Tombol yang sedang aktif menggunakan warna latar `#0F2942` dengan teks putih, sedangkan yang tidak aktif berlatar `#FFFFFF` dengan garis tepi `#CBD5E1`.
   - Di bawah filter, tampilkan ringkasan jumlah produk yang ditemukan (misalnya *"Menampilkan 38 produk"* atau *"Menampilkan 5 produk"*).
4. **Product Catalog (Grid Produk):**
   - Menampilkan 38 produk gabungan dari 4 kategori API dalam grid kartu yang rapi dan tinggi kartu seragam.
   - Menyediakan tiga kondisi tampilan yang jelas: status **memuat data** (*loading*), status **gagal mengambil data** (dengan tombol muat ulang), dan status **hasil pencarian kosong** (dengan tombol reset pencarian/filter).
5. **Footer:**
   - Bagian penutup sederhana dengan latar `#0F2942` atau `#FFFFFF` bergaris atas tipis.
   - Menampilkan identitas toko **GADGETORY — Katalog Elektronik UMKM**, keterangan singkat pemesanan via WhatsApp, dan informasi hak cipta.

---

## 5. Rancangan Kartu Produk

Setiap kartu produk dirancang dengan struktur vertikal yang seragam agar mudah dibandingkan:

1. **Area Gambar (`thumbnail`):**
   - Ditempatkan di bagian paling atas kartu dengan rasio tetap `4:3` atau `1:1` dan latar netral `#F1F5F9` agar semua gambar produk tampak sejajar.
   - Menggunakan tampilan gambar utuh tanpa terpotong (*contain* atau *cover* yang proporsional) dan memiliki pengganti visual jika gambar gagal dimuat.
   - Di pojok kanan atas area gambar dapat ditempatkan badge kecil **Kategori** (`category`) berlatar `#E0F2FE` dan teks `#0369A1`.
2. **Area Informasi Produk:**
   - **Merek (`brand`):** Teks kecil di atas judul produk dengan huruf kapital atau semi-tebal berwarna `#475569`.
   - **Nama Produk (`title`):** Judul utama kartu yang tebal dan jelas (`#0F172A`).
   - **Harga (`price`) & Informasi Stok (`stock`):** Disusun sejajar kiri-kanan (atau bertumpuk rapi jika ruang sempit): harga di kiri dengan ukuran menonjol, dan badge status stok di kanan.
3. **Area Aksi (Footer Kartu):**
   - Satu tombol penuh selebar kartu di bagian paling bawah: **Pesan via WhatsApp** (dengan ikon chat).
   - Posisi tombol selalu sejajar di dasar kartu meskipun panjang nama produk berbeda-beda.

---

## 6. Tampilan Kondisi Stok Habis vs Stok Tersedia

Penerapan visual mengikuti **Keputusan Bisnis Resmi GADGETORY** berdasarkan nilai `stock` dari API:

| Kondisi Data (`stock`) | Keberadaan Kartu | Label Stok | Tampilan & Perilaku Tombol WhatsApp |
|---|---|---|---|
| **`stock > 0`** | Produk ditampilkan normal | Badge hijau lembut (`#DCFCE7` / `#166534`) bertuliskan **"Stok: [jumlah]"** (contoh: *Stok: 25*). | Tombol **aktif** berlatar `#15803D` dengan teks putih **"Pesan via WhatsApp"**. Saat diklik, membuka WhatsApp penjual dengan pesan otomatis berisi `title` produk. |
| **`stock === 0`** | Produk **tetap ditampilkan** (tidak disembunyikan) dengan sedikit penurunan opacity pada area gambar agar langsung terlihat perbedaannya | Badge merah lembut (`#FEE2E2` / `#991B1B`) bertuliskan **"Stok Habis"**. | Tombol **dinonaktifkan** (*disabled*), berlatar abu-abu `#E2E8F0` dengan teks `#64748B` bertuliskan **"Stok Habis"** (atau **"Tidak Tersedia"**), kursor tidak berubah menjadi tangan, dan tidak mengarahkan ke WhatsApp saat diklik. |

---

## 7. Rancangan Responsive (Smartphone, Tablet, Desktop)

| Aspek Tata Letak | Smartphone (`< 640px`) | Tablet (`640px – 1023px`) | Desktop (`>= 1024px`) |
|---|---|---|---|
| **Navbar** | Logo di kiri, tautan ringkas di kanan dengan jarak rapat (`16px` padding samping). | Logo di kiri, navigasi lebih lega di kanan. | Kontainer terpusat (maksimal lebar `1200px`) dengan ruang kiri-kanan seimbang. |
| **Hero Section** | Teks rata kiri/tengah ringkas, ukuran judul `28px`, tombol selebar layar agar mudah ditekan ibu jari. | Padding lebih lega, judul `34px`, tombol ukuran standar. | Judul `40px`, deskripsi dibatasi lebar baca nyaman (`600px`), tombol kompak. |
| **Search & Filter** | Search bar lebar penuh di atas; tombol filter kategori tersusun dalam baris yang dapat digeser ke samping (*horizontal scroll*) tanpa memakan tinggi layar. | Search bar dan filter tersusun rapi dalam 2 baris; semua 5 tombol kategori terlihat tanpa scroll samping. | Search bar dan 5 tombol filter kategori tampil sejajar atau terpusat rapi dalam satu area kontrol yang ringkas. |
| **Grid Produk** | **1 kolom** penuh agar gambar dan teks produk tetap besar dan mudah dibaca di layar HP. | **2 kolom** dengan jarak antar kartu `20px`. | **3 kolom** (atau **4 kolom** pada layar lebar `>= 1280px`) dengan jarak antar kartu `24px`. |
| **Ukuran Gambar Kartu** | Tinggi proporsional (`200px–220px`) agar kartu terlihat jelas tanpa memakan seluruh layar. | Rasio `4:3` seragam antar dua kolom. | Rasio `4:3` seragam dengan ruang putih di sekeliling produk agar terlihat bersih. |

---

## 8. Alasan Pemilihan Desain

1. **Warna Navy (`#0F2942`) & Electric Blue (`#0284C7`):** Dalam industri ritel elektronik, biru tua membangun rasa percaya terhadap keaslian dan profesionalitas toko UMKM, sementara aksen biru cerah memberi kesan teknologi modern tanpa membuat halaman terasa ramai.
2. **Tombol WhatsApp Hijau (`#15803D`) yang Kontras:** Karena tujuan utama website adalah mendorong pelanggan langsung memesan via WhatsApp, warna hijau khas WhatsApp pada tombol aksi utama langsung menarik perhatian mata di setiap kartu produk.
3. **Pendekatan Mobile-First:** Pelajar, mahasiswa, dan pekerja mayoritas membuka tautan katalog dari chat WhatsApp di smartphone. Grid 1 kolom di HP, filter kategori yang mudah digeser, dan tombol aksi selebar kartu memastikan pengalaman belanja tetap nyaman tanpa perlu memperbesar layar (*zoom*).
4. **Kepatuhan Penuh pada Batasan & API:** Seluruh elemen kartu hanya memakai field yang sudah terverifikasi di [analisis-api.md](file:///d:/short%20class%20dibimbing/DSF%2056.2/analisis-api.md) (`thumbnail`, `title`, `brand`, `category`, `price`, `stock`), sehingga desain ini realistis dan langsung siap diimplementasikan dalam 1 file `katalog.html` dengan React 18 tanpa fitur tambahan di luar ruang lingkup.

