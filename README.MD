# GADGETORY — Digital Electronics Catalog

GADGETORY adalah website katalog digital toko elektronik yang dirancang untuk membantu pelanggan mencari, melihat, dan memesan produk elektronik dengan lebih mudah.

Proyek ini dikembangkan menggunakan HTML, CSS, JavaScript, React, dan DummyJSON API sebagai sumber data produk.

## ✨ Features

- **Product Catalog** — Menampilkan berbagai produk elektronik.
- **Product Search** — Mencari produk berdasarkan nama.
- **Category Filter** — Memfilter produk berdasarkan kategori.
- **API Integration** — Mengambil data produk secara dinamis dari DummyJSON API.
- **WhatsApp Ordering** — Mengarahkan pelanggan ke WhatsApp dengan pesan pesanan otomatis.
- **Stock Management Display** — Menampilkan informasi ketersediaan stok produk.
- **Responsive Design** — Tampilan menyesuaikan perangkat desktop, tablet, dan smartphone.
- **Loading & Error Handling** — Menyediakan indikator loading, pesan error, dan fitur coba lagi.

## 🛠️ Technologies

- HTML5
- CSS3
- JavaScript
- React 18
- Babel Standalone
- DummyJSON API
- Google Fonts

## 📦 Product Categories

GADGETORY menyediakan beberapa kategori produk:

- Smartphones
- Laptops
- Tablets
- Mobile Accessories

## 🔗 API Sources

Data produk diperoleh dari DummyJSON API:

- [Smartphones](https://dummyjson.com/products/category/smartphones)
- [Laptops](https://dummyjson.com/products/category/laptops)
- [Tablets](https://dummyjson.com/products/category/tablets)
- [Mobile Accessories](https://dummyjson.com/products/category/mobile-accessories)

## 📱 Business Logic

GADGETORY menerapkan aturan ketersediaan stok sebagai berikut:

- Produk dengan stok lebih dari 0 tetap dapat dipesan melalui WhatsApp.
- Produk dengan stok 0 tetap ditampilkan di katalog.
- Produk dengan stok 0 menampilkan label **"Stok Habis"**.
- Tombol pemesanan WhatsApp pada produk yang stoknya habis dinonaktifkan.

Keputusan ini bertujuan untuk menghindari pesanan pada produk yang tidak tersedia dan meningkatkan kepercayaan pelanggan.

## 🚀 How to Run

1. Clone repository:

   ```bash
   git clone https://github.com/USERNAME/gadgetory.git
   ```

2. Masuk ke folder proyek:

   ```bash
   cd gadgetory
   ```

3. Buka file `katalog.html` menggunakan browser.

Tidak diperlukan instalasi Node.js atau npm karena proyek menggunakan React dan Babel melalui CDN.

Pastikan perangkat terhubung ke internet agar CDN dan DummyJSON API dapat diakses.

## 📁 Project Structure

```text
gadgetory/
│
├── katalog.html
├── README.md
│
└── docs/
    ├── analisis-api.md
    ├── desain-ui-ux.md
    └── rencana-katalog.md
```

## 🌐 Live Demo

github pages :  https://aryanreynara224-cyber.github.io/Gadgetory/
vercel : gadgetory-snowy.vercel.app

## 👨‍💻 Developer

Developed as a portfolio project to demonstrate frontend web development, API integration, and responsive user interface implementation.

---

**GADGETORY — Explore Electronics, Made Simple.**