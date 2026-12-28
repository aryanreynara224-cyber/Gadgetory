# Audit 010A: Lean Brand Copywriting & AI-Slop Audit (GADGETORY)

- **Skill:** `antislop` v4.1.6
- **Mode:** `AFTER` (audit saja, tidak ada kode atau CSS yang diubah)
- **Acuan:** `DESIGN.md`, `.agents/skills/antislop/SKILL.md`
- **Pengecekan `R-02` (Em Dash):** Tidak ditemukan karakter em dash pada HTML, JSX, maupun JS (`index.html`, `src/components/*.jsx`, `src/pages/*.jsx`, `src/context/*.jsx`, `src/services/*.js`, `src/utils/*.js`).
- **Build & `npm audit`:** Tidak dijalankan karena tidak ada perubahan kode.

## Ringkasan

| Keputusan | Jumlah | Catatan |
|---|---:|---|
| **KEEP** | 9 kelompok komponen | Seluruh copy fungsional inti dan label aksesibilitas sudah baik |
| **REFINE** | 14 temuan | Jargon teknis, pengulangan fungsi UI, campuran bahasa, dan inkonsistensi kalimat |
| **REMOVE** | 1 temuan | Caption yang hanya mengulang judul kategori |
| **REVIEW** | 4 temuan | Bergantung pada preferensi tone brand atau rencana fitur lanjutan |

| Prioritas | Jumlah |
|---|---:|
| **High** | 0 |
| **Medium** | 5 |
| **Low** | 14 |

## Temuan

### Prioritas High

Tidak ada temuan High. Tidak ditemukan em dash (R-02), statistik fiktif (R-17), testimoni fiktif (R-18), maupun CTA/buzzword AI berat (R-15, R-16).

### Prioritas Medium

| Halaman/Komponen | Teks Aktual | Keputusan | Rekomendasi | Alasan | Prioritas |
|---|---|---|---|---|---|
| Hero (`HeroSection.jsx:380-381`) | `"Memuat Studio GADGETORY..."` & `"Menyiapkan lima perangkat elektronik unggulan dari katalog terbaru."` | **REFINE** | 1. `"Memuat katalog..."` / `"Sedang menyiapkan produk."`<br>2. Hapus subteks dan sisakan `"Memuat produk..."` | `"Studio"` adalah sisa jargon desain lama, `"terbaru"` tidak terverifikasi (R-36/R-38), dan `"lima"` mengulang detail internal. | Medium |
| API / Error (`productApi.js:14`) | `` `Gagal memuat kategori ${category} (status ${response.status})` `` | **REFINE** | 1. `"Gagal memuat daftar produk. Silakan coba lagi."`<br>2. Tampilkan nama kategori rapi tanpa `(status ${response.status})` | Slug mentah dan kode HTTP teknis tampil langsung ke pelanggan di Hero, Category Showcase, Catalog, dan Detail. | Medium |
| Detail (`ProductDetailPage.jsx:168`) | `` `Produk dengan ID "${id}" tidak tersedia di katalog GADGETORY.` `` | **REFINE** | `"Produk yang Anda cari tidak tersedia di katalog."` | Mengekspos parameter route internal (`ID`) dan string URL mentah ke pelanggan. | Medium |
| Cart (`ShoppingCartPage.jsx:140-143`) | `"Atur kuantitas produk pilihan Anda, hapus item yang tidak diperlukan, dan tinjau subtotal dalam Rupiah dengan kurs tetap Rp18.300/USD."` | **REFINE** | `"Harga dan subtotal dalam Rupiah (kurs Rp18.300/USD)."` | Bagian awal menjelaskan kontrol yang sudah terlihat langsung di halaman; hanya info kurs yang memberi nilai tambah. | Medium |
| Cart / Storage (`CartContext.jsx:158`) | `"Perubahan keranjang tidak dapat disimpan ke localStorage browser ini."` | **REFINE** | `"Perubahan keranjang tidak dapat disimpan di browser ini."` | Mengekspos istilah teknis `localStorage`. Bandingkan dengan `cartStorage.js:145` yang sudah memakai `"Penyimpanan browser"`. | Medium |

### Prioritas Low

| Halaman/Komponen | Teks Aktual | Keputusan | Rekomendasi | Alasan | Prioritas |
|---|---|---|---|---|---|
| Hero (`HeroSection.jsx:391`) | `"Perangkat Elektronik Pilihan"` (state error/kosong) | **REFINE** | Saat error: `"Produk Belum Dapat Dimuat"`; saat kosong: `"Belum Ada Produk"` | Terdengar seperti judul etalase normal, bukan kondisi error atau kosong. | Low |
| Hero / Card / Detail (`HeroSection.jsx:428-430, 444, 551`; `ProductCard.jsx:38-40, 54`; `ProductDetailPage.jsx:199-203, 218, 365`) | Variasi tombol & feedback: `Maks. (X)` vs `Maks. Stok (X)`; `Ditambahkan (X/Y unit)` vs `Ditambahkan (X/Y di keranjang)` vs `Berhasil ditambahkan (X/Y unit di keranjang).`; tautan `Keranjang` vs `Lihat Keranjang` | **REFINE** | Seragamkan: tombol `Maks. Stok (X)`, feedback `Ditambahkan (X/Y di keranjang)`, tautan `Lihat Keranjang` | Tiga permukaan memakai kalimat berbeda untuk aksi yang identik. | Low |
| Category Showcase (`CategoryShowcase.jsx:26`) | `"Aksesori pelengkap perangkat."` | **REMOVE** | Hapus tanpa pengganti | Hanya menerjemahkan ulang judul `"Mobile Accessories"` tanpa menambah informasi. | Low |
| Category Showcase (`CategoryShowcase.jsx:11, 16, 21`) | `"Ponsel harian hingga seri unggulan."`, `"Laptop kerja, kuliah, dan komputasi ringan."`, `"Layar ringkas untuk baca, catatan, dan mobilitas."` | **REVIEW** | 1. Hapus tanpa pengganti agar foto produk langsung berbicara<br>2. Pertahankan jika ingin warna editorial | Cukup natural, tetapi `"kerja, kuliah, dan komputasi ringan"` menggeneralisasi isi data produk API. | Low |
| Category Showcase (`CategoryShowcase.jsx:114`) | `"Memuat preview {cat.title}..."` (`sr-only`) | **REFINE** | `"Memuat {cat.title}..."` | Menghapus campuran kata Inggris `"preview"`. | Low |
| SearchFilter (`SearchFilter.jsx:25, 45`) | `<label>` `"Cari nama, merek, atau kategori produk"` vs `aria-label` `"Cari nama produk, merek, atau kategori"` | **REFINE** | Hapus `aria-label` duplikat pada `<input>` | `<label htmlFor="product-search">` sudah memberikan nama aksesibel; atribut ganda dengan teks berbeda bersifat redundan. | Low |
| ProductCard (`ProductCard.jsx:25`) | Fallback `brandName = product.brand \|\| "Umum"` | **REVIEW** | 1. Sembunyikan elemen brand saat data kosong (seperti `ProductDetailPage.jsx:258`)<br>2. Pertahankan `"Umum"` | `"Umum"` bukan merek nyata, namun membantu menjaga tinggi header kartu tetap rata. | Low |
| Detail (`ProductDetailPage.jsx:293`) | `<span>{reviewCount} ulasan</span>` | **REVIEW** | 1. Sembunyikan hingga daftar ulasan benar-benar ditampilkan<br>2. Pertahankan sebagai metadata API | Angka jumlah ulasan tampil tanpa daftar ulasan yang bisa dibaca atau diklik. | Low |
| Detail (`ProductDetailPage.jsx:376`) | `"Lihat Semua Katalog"` | **REFINE** | 1. `"Lihat semua produk"`<br>2. `"Buka katalog"` | Frasa `"Semua Katalog"` kurang natural (seolah ada banyak katalog) dan tidak konsisten dengan Homepage. | Low |
| Cart (`ShoppingCartPage.jsx:292`) | `"Quantity"` | **REFINE** | `"Jumlah"` | Mencampur bahasa Inggris padahal bagian lain memakai bahasa Indonesia (`kuantitas`, `Total unit`, `Kurangi jumlah`). | Low |
| Cart (`ShoppingCartPage.jsx:189`) | `"Belum ada perangkat yang ditambahkan. Pilih produk yang tersedia dari katalog untuk memasukkannya ke keranjang."` | **REFINE** | `"Tambahkan produk dari katalog untuk melihat daftarnya di sini."` | Mengulang pesan judul `"Keranjang belanja masih kosong"`. | Low |
| Cart (`ShoppingCartPage.jsx:71, 83, 366`) | Tiga variasi batas stok: `"Sudah mencapai batas stok tersedia (X unit)."`, `"Maksimal X unit tersedia di stok."`, `"Batas stok tersedia tercapai (X unit)."` | **REFINE** | Seragamkan ke `"Batas stok tersedia tercapai (X unit)."` | Pengulangan kalimat berbeda untuk kondisi yang sama dalam satu komponen. | Low |
| Cart (`ShoppingCartPage.jsx:406`) | `"Lanjut Lihat Katalog"` | **REFINE** | 1. `"Kembali ke Katalog"`<br>2. `"Lanjut Belanja"` | Frasa `"Lanjut Lihat"` terasa kaku dan berbeda dari tombol header (`"Kembali ke Katalog"`). | Low |
| Footer (`Footer.jsx:5`) | `"GADGETORY - Katalog Elektronik UMKM"` | **REVIEW** | 1. Pertahankan jika identitas UMKM ingin tetap eksplisit<br>2. Ringkas ke `"GADGETORY - Katalog Elektronik"` | Sesuai `DESIGN.md`, tetapi berbeda dari penamaan di Hero dan Catalog. | Low |

## Ringkasan Kelompok `KEEP` (Sudah Baik)

1. **Homepage & Hero (`index.html`, `HeroSection.jsx`):** `<title>`, eyebrow `"Katalog Elektronik"`, headline `"Gadget Harian, Tanpa Menebak."`, area kanan atas kosong, `"Geser untuk Jelajahi"`, penghitung `01 / 05`, tombol `"Lihat Detail"` dan `"Tambah ke Keranjang"`, serta seluruh `aria-label` carousel/panah/ticks.
2. **Category Showcase (`CategoryShowcase.jsx`):** `"Jelajahi per Kategori"`, `"Lihat semua produk →"`, nama kategori tanpa angka (`Smartphones`, `Laptops`, `Tablets`, `Mobile Accessories`), `"Lihat lainnya →"`, pesan empty kategori, dan label `"Stok Habis"`.
3. **Catalog & SearchFilter (`CatalogPage.jsx`, `SearchFilter.jsx`, `catalogFilters.js`):** breadcrumb `Beranda / Katalog`, `<h1>` `"Katalog Elektronik"`, `"Harga ditampilkan dalam Rupiah (kurs Rp18.300/USD)."`, placeholder `"Cari produk, merek, atau kategori..."`, label `"Urutkan"` beserta seluruh opsi sortir, `"{totalFiltered} dari {totalAll} produk"`, `"Reset Filter"`, dan state loading/empty/error/retry.
4. **ProductCard (`ProductCard.jsx`):** merek, kategori, judul, rating + `aria-label`, harga Rupiah, badge `Stok: X` / `"Stok Habis"`, `"Tambah ke Keranjang"`, dan `"Pesan via WhatsApp"`.
5. **ProductDetailPage (`ProductDetailPage.jsx`):** breadcrumb, label spesifikasi (`Merek`, `Kategori`, `Rating`, `Ketersediaan`, `SKU`, `Berat`, `Dimensi`), `"Informasi Produk"`, `"Produk Terkait"`, `"Kembali ke Katalog"`, dan `aria-label` galeri.
6. **ShoppingCartPage & Storage (`ShoppingCartPage.jsx`, `cartStorage.js`, `CartContext.jsx`):** breadcrumb, `"Keranjang Belanja"`, `"Ringkasan Pesanan"`, `"Total unit"`, `"Subtotal"`, `"Biaya pengiriman belum dihitung."`, `"Hapus"`, `"Kosongkan Keranjang"`, dialog konfirmasi, peringatan stok habis/belum terverifikasi, dan pesan `storageNotice` di `cartStorage.js`.
7. **Navbar (`Navbar.jsx`):** `GADGETORY`, `Beranda`, `Katalog`, `Keranjang`, dan `aria-label` dinamis.
8. **Footer (`Footer.jsx`):** `"© 2026 GADGETORY. Pemesanan langsung via WhatsApp."`
9. **Aksesibilitas & Umum (`ProductContext.jsx`):** `<h2 className="sr-only">Daftar Produk</h2>`, pesan fallback error `"Terjadi kesalahan saat mengambil data produk."`, dan `alt` gambar.

## Kesimpulan

Copywriting GADGETORY **sudah konsisten, bebas em dash, dan bebas jargon AI berat**. Penyempurnaan Homepage dan Catalog sebelumnya (`"Gadget Harian, Tanpa Menebak."`, penghapusan penomoran kategori, area kanan atas Hero kosong, `"Katalog Elektronik"`, dan result count ringkas) sudah tepat sasaran dan layak dipertahankan.

Perbaikan yang paling berdampak berada di 5 temuan **Medium**: membersihkan istilah teknis yang bocor ke pelanggan (`productApi.js`, `ProductDetailPage.jsx`, `CartContext.jsx`), menghapus jargon `"Studio"` dan klaim `"terbaru"` pada loading Hero, serta memangkas kalimat pembuka keranjang yang mengulang UI. Temuan **Low** berfokus pada penyeragaman kalimat feedback keranjang, campuran kata Inggris (`preview`, `Quantity`), dan penghapusan caption kategori yang mengulang judul.

