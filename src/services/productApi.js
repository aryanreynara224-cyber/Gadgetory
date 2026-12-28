import { CATEGORY_ENDPOINTS } from "../utils/constants.js";
import { hasValidProductId } from "../utils/currency.js";

/**
 * Menggabungkan array produk dari beberapa kategori secara stabil
 * dan menghapus duplikasi berdasarkan ID produk tanpa memutasi data sumber.
 */
export function deduplicateProducts(productLists = []) {
  const seenIds = new Set();
  const result = [];

  for (const list of productLists) {
    if (!Array.isArray(list)) continue;
    for (const product of list) {
      if (!product || typeof product !== "object" || Array.isArray(product)) {
        continue;
      }
      if (!hasValidProductId(product.id)) {
        continue;
      }

      const idKey = String(product.id).trim();
      if (seenIds.has(idKey)) {
        continue;
      }
      seenIds.add(idKey);
      result.push(product);
    }
  }

  return result;
}

/**
 * Mengambil seluruh produk dari endpoint kategori DummyJSON menggunakan
 * Promise.allSettled agar kegagalan sebagian kategori tidak menghilangkan
 * data dari kategori lain yang berhasil dimuat.
 */
export async function fetchAllProductsWithStatus({ signal, endpoints = CATEGORY_ENDPOINTS } = {}) {
  const results = await Promise.allSettled(
    endpoints.map(async (url) => {
      const response = await fetch(url, { signal });
      if (!response.ok) {
        const category = url.split("/").pop();
        console.error(`Gagal memuat kategori ${category} (status ${response.status})`);
        throw new Error(`HTTP error for ${category}`);
      }
      return response.json();
    })
  );

  if (signal?.aborted) {
    const abortErr = new Error("Request dibatalkan");
    abortErr.name = "AbortError";
    throw abortErr;
  }

  const fulfilledLists = [];
  let failedCount = 0;

  for (const outcome of results) {
    if (outcome.status === "fulfilled") {
      fulfilledLists.push(Array.isArray(outcome.value?.products) ? outcome.value.products : []);
    } else {
      if (outcome.reason?.name === "AbortError") {
        throw outcome.reason;
      }
      failedCount += 1;
      console.error("Permintaan kategori gagal:", outcome.reason?.message || outcome.reason);
    }
  }

  if (fulfilledLists.length === 0) {
    throw new Error("Gagal memuat daftar produk. Silakan coba lagi.");
  }

  return {
    products: deduplicateProducts(fulfilledLists),
    failedCount,
    totalCount: endpoints.length,
    isPartialFailure: failedCount > 0
  };
}

/**
 * Wrapper kompatibel yang hanya mengembalikan daftar produk terdeduplikasi.
 */
export async function fetchAllProducts({ signal, endpoints = CATEGORY_ENDPOINTS } = {}) {
  const result = await fetchAllProductsWithStatus({ signal, endpoints });
  return result.products;
}
