// Konfigurasi nomor WhatsApp penjual (format internasional tanpa +, spasi, atau tanda hubung)
export const WHATSAPP_NUMBER = "6281234567890";

// Kurs konversi tetap USD ke IDR
export const USD_TO_IDR = 18300;

export const CATEGORY_ENDPOINTS = [
  "https://dummyjson.com/products/category/smartphones",
  "https://dummyjson.com/products/category/laptops",
  "https://dummyjson.com/products/category/tablets",
  "https://dummyjson.com/products/category/mobile-accessories"
];

export const CATEGORIES = [
  { label: "Semua", value: "Semua" },
  { label: "Smartphones", value: "smartphones" },
  { label: "Laptops", value: "laptops" },
  { label: "Tablets", value: "tablets" },
  { label: "Mobile Accessories", value: "mobile-accessories" }
];

// Path gambar fallback lokal yang kompatibel dengan base path relatif Vite
export const PRODUCT_IMAGE_FALLBACK = "./images/products/placeholder.svg";

// Key tunggal persistensi keranjang belanja pada localStorage
export const CART_STORAGE_KEY = "gadgetory_cart";

