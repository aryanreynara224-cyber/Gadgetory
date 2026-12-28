import { CATEGORIES } from "./constants.js";
import { getStockStatus, isValidPrice } from "./currency.js";

export const SORT_OPTIONS = [
  { value: "default", label: "Urutan Default" },
  { value: "price-asc", label: "Harga Termurah" },
  { value: "price-desc", label: "Harga Termahal" },
  { value: "rating-desc", label: "Rating Tertinggi" },
  { value: "stock-first", label: "Stok Tersedia Dulu" }
];

function formatCategoryLabel(value) {
  return String(value || "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Menghasilkan daftar kategori dari konfigurasi proyek dan melengkapinya jika
 * data API memiliki kategori tambahan yang belum terdaftar.
 */
export function getAvailableCategories(products = []) {
  const result = [...CATEGORIES];
  const seen = new Set(CATEGORIES.map((c) => c.value));

  for (const product of products) {
    const cat = typeof product?.category === "string" ? product.category.trim() : "";
    if (cat && !seen.has(cat)) {
      seen.add(cat);
      result.push({ label: formatCategoryLabel(cat), value: cat });
    }
  }

  return result;
}

function isValidRating(rating) {
  return typeof rating === "number" && Number.isFinite(rating) && rating >= 0;
}

function getStockSortRank(stock) {
  const status = getStockStatus(stock);
  if (status === "in_stock") return 2;
  if (status === "out_of_stock") return 1;
  return 0;
}

/**
 * Menyaring dan mengurutkan produk tanpa memutasi array asli dari ProductContext.
 * - Pencarian mencocokkan title, brand, dan category (case-insensitive, trimmed).
 * - Sorting harga selalu memakai nilai USD asli dari API; nilai invalid di akhir.
 * - Sorting stok menempatkan stok positif di atas, stok 0 berikutnya, dan invalid terakhir.
 */
export function filterAndSortProducts(
  products = [],
  { searchTerm = "", selectedCategory = "Semua", sortBy = "default" } = {}
) {
  const keyword = String(searchTerm).trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (!product) return false;

    const category = typeof product.category === "string" ? product.category : "";
    const matchesCategory =
      selectedCategory === "Semua" || category === selectedCategory;

    if (!matchesCategory) return false;
    if (keyword === "") return true;

    const title = typeof product.title === "string" ? product.title.toLowerCase() : "";
    const brand = typeof product.brand === "string" ? product.brand.toLowerCase() : "";
    const categoryRaw = category.toLowerCase();
    const categorySpaced = categoryRaw.replace(/-/g, " ");

    return (
      title.includes(keyword) ||
      brand.includes(keyword) ||
      categoryRaw.includes(keyword) ||
      categorySpaced.includes(keyword)
    );
  });

  if (sortBy === "default") {
    return filtered;
  }

  // Salin array sebelum sorting agar array sumber tidak termutasi
  const sorted = [...filtered];

  switch (sortBy) {
    case "price-asc":
      sorted.sort((a, b) => {
        const aValid = isValidPrice(a.price);
        const bValid = isValidPrice(b.price);
        if (aValid && bValid) return a.price - b.price;
        if (aValid) return -1;
        if (bValid) return 1;
        return 0;
      });
      break;
    case "price-desc":
      sorted.sort((a, b) => {
        const aValid = isValidPrice(a.price);
        const bValid = isValidPrice(b.price);
        if (aValid && bValid) return b.price - a.price;
        if (aValid) return -1;
        if (bValid) return 1;
        return 0;
      });
      break;
    case "rating-desc":
      sorted.sort((a, b) => {
        const aValid = isValidRating(a.rating);
        const bValid = isValidRating(b.rating);
        if (aValid && bValid) return b.rating - a.rating;
        if (aValid) return -1;
        if (bValid) return 1;
        return 0;
      });
      break;
    case "stock-first":
      sorted.sort((a, b) => {
        const aRank = getStockSortRank(a.stock);
        const bRank = getStockSortRank(b.stock);
        if (aRank !== bRank) {
          return bRank - aRank;
        }
        if (aRank === 2) {
          return b.stock - a.stock;
        }
        return 0;
      });
      break;
    default:
      break;
  }

  return sorted;
}

