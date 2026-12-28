import { PRODUCT_IMAGE_FALLBACK } from "./constants.js";

/**
 * Pemetaan ID produk DummyJSON ke path relatif gambar lokal di dalam `public/images/products/`.
 *
 * Biarkan kosong hingga file gambar asli (yang telah diperiksa lisensi, relevansi,
 * dan kualitasnya) tersedia di folder lokal.
 *
 * Contoh pengisian nanti:
 *   121: "catalog/iphone-5s.webp",
 */
export const LOCAL_CATALOG_IMAGES = {};

/**
 * Pemetaan ID produk DummyJSON ke path relatif gambar cutout/transparan khusus Hero Showcase
 * di dalam `public/images/products/featured/`.
 *
 * Contoh pengisian nanti:
 *   121: "featured/iphone-5s.webp",
 */
export const LOCAL_FEATURED_IMAGES = {};

/**
 * Mengubah path relatif di bawah `public/images/products/` menjadi URL relatif yang
 * kompatibel dengan Vite `base: "./"` serta deployment subpath GitHub Pages (`/Gadgetory/`).
 */
export function resolveProductAssetPath(relativePath) {
  if (typeof relativePath !== "string") return null;
  const trimmed = relativePath.trim();
  if (!trimmed) return null;

  // Hilangkan awalan "/" agar tidak menjadi root-relative path yang rusak di subpath repo.
  const normalized = trimmed.replace(/^\/+/, "").replace(/^\.\//, "");
  return `./images/products/${normalized}`;
}

/**
 * Memastikan URL/path gambar valid berupa string non-kosong.
 */
function normalizeSource(src) {
  if (typeof src !== "string") return null;
  const trimmed = src.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Menghapus duplikasi sambil mempertahankan urutan prioritas.
 */
function uniqueSources(list) {
  const seen = new Set();
  const result = [];
  for (const item of list) {
    const clean = normalizeSource(item);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      result.push(clean);
    }
  }
  return result;
}

/**
 * Mengembalikan daftar sumber gambar terurut (tanpa mengubah objek produk asli dari API):
 * 1. Gambar lokal (featured -> catalog untuk variant "featured", atau catalog untuk default).
 * 2. Thumbnail dari DummyJSON API.
 * 3. Placeholder lokal (`./images/products/placeholder.svg`).
 */
export function getProductImageSources(product, variant = "catalog") {
  const id = product?.id;
  const featuredLocal =
    variant === "featured" && id != null
      ? resolveProductAssetPath(LOCAL_FEATURED_IMAGES[id])
      : null;
  const catalogLocal =
    id != null ? resolveProductAssetPath(LOCAL_CATALOG_IMAGES[id]) : null;
  const apiThumbnail = product?.thumbnail;

  return uniqueSources([
    featuredLocal,
    catalogLocal,
    apiThumbnail,
    PRODUCT_IMAGE_FALLBACK
  ]);
}

/**
 * Mengembalikan satu sumber gambar prioritas tertinggi untuk produk tertentu.
 */
export function getProductImage(product, variant = "catalog") {
  return getProductImageSources(product, variant)[0];
}

/**
 * Helper khusus untuk kebutuhan gambar unggulan di HeroSection / Hero Showcase mendatang.
 */
export function getFeaturedImageSources(product) {
  return getProductImageSources(product, "featured");
}

