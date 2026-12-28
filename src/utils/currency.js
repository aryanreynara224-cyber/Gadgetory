import { USD_TO_IDR } from "./constants.js";

const idrFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

/**
 * Validasi ID produk: number finite atau string non-kosong.
 */
export function hasValidProductId(id) {
  return (
    (typeof id === "number" && Number.isFinite(id)) ||
    (typeof id === "string" && id.trim().length > 0)
  );
}

/**
 * Validasi judul produk: string non-kosong setelah trim.
 */
export function hasValidProductTitle(title) {
  return typeof title === "string" && title.trim().length > 0;
}

/**
 * Validasi harga produk: angka finite dan tidak negatif (tanpa koersi string).
 */
export function isValidPrice(price) {
  return typeof price === "number" && Number.isFinite(price) && price >= 0;
}

/**
 * Mengonversi harga USD asli dari API menjadi format Rupiah (IDR).
 * Tidak mengubah nilai harga asli pada objek produk untuk mencegah konversi ganda.
 * Harga tidak valid mengembalikan teks aman tanpa NaN, Infinity, atau nilai negatif.
 */
export function formatRupiah(hargaUSD) {
  if (!isValidPrice(hargaUSD)) {
    return "Harga tidak tersedia";
  }
  return idrFormatter.format(hargaUSD * USD_TO_IDR);
}

/**
 * Mengklasifikasikan status stok secara ketat (tanpa koersi string/desimal):
 * - "in_stock"     : integer positif (> 0)
 * - "out_of_stock" : tepat angka 0
 * - "invalid"      : negatif, null, undefined, string, desimal, NaN, Infinity
 */
export function getStockStatus(stock) {
  if (typeof stock !== "number" || !Number.isInteger(stock) || stock < 0) {
    return "invalid";
  }
  if (stock === 0) {
    return "out_of_stock";
  }
  return "in_stock";
}

/**
 * Mengembalikan stok integer valid (>= 0), atau null apabila tidak valid.
 */
export function getValidStock(stock) {
  const status = getStockStatus(stock);
  return status === "invalid" ? null : stock;
}

/**
 * Menentukan apakah produk berstatus stok habis (tepat 0).
 * Nilai stok tidak valid tidak dianggap stok habis.
 */
export function isProductOutOfStock(product) {
  return Boolean(product) && getStockStatus(product.stock) === "out_of_stock";
}

/**
 * Menentukan apakah data stok produk tidak valid.
 */
export function isProductStockInvalid(product) {
  return !product || getStockStatus(product.stock) === "invalid";
}

/**
 * Menentukan apakah produk memiliki stok integer positif dan boleh dibeli.
 */
export function isProductPurchasable(product) {
  return Boolean(product) && getStockStatus(product.stock) === "in_stock";
}

