import { CART_STORAGE_KEY } from "./constants.js";
import {
  getStockStatus,
  hasValidProductId,
  hasValidProductTitle,
  isValidPrice
} from "./currency.js";

/**
 * Memeriksa apakah localStorage tersedia dan dapat diakses tanpa melempar error
 * (aman untuk lingkungan tanpa window, private mode ketat, atau quota penuh).
 */
export function isLocalStorageAvailable() {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    const storage = window.localStorage;
    if (!storage) return false;
    const probeKey = "__gadgetory_storage_probe__";
    storage.setItem(probeKey, "1");
    storage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Menyaring dan memvalidasi satu item keranjang agar hanya memiliki field
 * yang diizinkan, harga USD asli, angka valid, dan quantity bulat positif.
 */
export function validateCartItem(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }

  const rawId = raw.id;
  if (!hasValidProductId(rawId)) {
    return null;
  }
  const id = typeof rawId === "string" ? rawId.trim() : rawId;

  if (!hasValidProductTitle(raw.title)) {
    return null;
  }
  const title = raw.title.trim();

  if (!isValidPrice(raw.price)) {
    return null;
  }
  const price = raw.price;

  const stockStatus = getStockStatus(raw.stock);
  if (stockStatus === "invalid") {
    return null;
  }
  const stock = raw.stock;

  const rawQty = raw.quantity;
  if (typeof rawQty !== "number" || !Number.isInteger(rawQty) || rawQty < 1) {
    return null;
  }

  const quantity = stock > 0 ? Math.min(rawQty, stock) : rawQty;
  const brand =
    typeof raw.brand === "string" && raw.brand.trim().length > 0
      ? raw.brand.trim()
      : "Umum";
  const category =
    typeof raw.category === "string" && raw.category.trim().length > 0
      ? raw.category.trim()
      : "umum";
  const thumbnail = typeof raw.thumbnail === "string" ? raw.thumbnail.trim() : "";

  return {
    id,
    title,
    brand,
    price,
    thumbnail,
    category,
    stock,
    quantity
  };
}

/**
 * Menghasilkan daftar item valid tanpa duplikasi ID.
 */
export function sanitizeCartItems(rawList) {
  if (!Array.isArray(rawList)) {
    return { items: [], hadInvalid: true };
  }

  const seenIds = new Set();
  const items = [];
  let hadInvalid = false;

  for (const entry of rawList) {
    const valid = validateCartItem(entry);
    if (!valid) {
      hadInvalid = true;
      continue;
    }

    const idKey = String(valid.id);
    if (seenIds.has(idKey)) {
      hadInvalid = true;
      continue;
    }

    if (entry.quantity !== valid.quantity) {
      hadInvalid = true;
    }

    seenIds.add(idKey);
    items.push(valid);
  }

  return { items, hadInvalid };
}

/**
 * Serialisasi hanya field resmi keranjang (tanpa nilai Rupiah hasil konversi
 * maupun data sensitif pengguna).
 */
export function serializeCartItems(items) {
  const cleanPayload = (Array.isArray(items) ? items : []).map((item) => ({
    id: item.id,
    title: item.title,
    brand: item.brand,
    price: item.price,
    thumbnail: item.thumbnail,
    category: item.category,
    stock: item.stock,
    quantity: item.quantity
  }));
  return JSON.stringify(cleanPayload);
}

/**
 * Memulihkan data keranjang dari localStorage secara aman dan tervalidasi.
 */
export function loadCartFromStorage() {
  if (!isLocalStorageAvailable()) {
    return {
      items: [],
      available: false,
      hadError: false,
      notice:
        "Penyimpanan browser tidak tersedia. Keranjang tetap berjalan sementara selama tab ini terbuka."
    };
  }

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === null) {
      return { items: [], available: true, hadError: false, notice: "" };
    }

    const parsed = JSON.parse(raw);
    const { items, hadInvalid } = sanitizeCartItems(parsed);

    if (hadInvalid) {
      return {
        items,
        available: true,
        hadError: true,
        notice:
          "Sebagian data keranjang tersimpan tidak valid dan telah dibersihkan secara otomatis."
      };
    }

    return { items, available: true, hadError: false, notice: "" };
  } catch {
    return {
      items: [],
      available: true,
      hadError: true,
      notice:
        "Data keranjang tersimpan tidak dapat dibaca dan telah direset dengan aman."
    };
  }
}

/**
 * Memvalidasi payload mentah dari event `storage` tab lain tanpa menimpa
 * state valid apabila data rusak, malformed, atau melanggar aturan validasi.
 */
export function parseCartStorageEventValue(rawValue) {
  if (rawValue === null) {
    return {
      valid: true,
      items: [],
      hadInvalid: false,
      serialized: serializeCartItems([])
    };
  }

  if (typeof rawValue !== "string") {
    return { valid: false, items: null, hadInvalid: true, serialized: null };
  }

  try {
    const parsed = JSON.parse(rawValue);
    const { items, hadInvalid } = sanitizeCartItems(parsed);

    if (hadInvalid) {
      return { valid: false, items: null, hadInvalid: true, serialized: null };
    }

    return {
      valid: true,
      items,
      hadInvalid: false,
      serialized: serializeCartItems(items)
    };
  } catch {
    return { valid: false, items: null, hadInvalid: true, serialized: null };
  }
}

/**
 * Menyimpan data keranjang ke localStorage. Mengembalikan true jika berhasil.
 */
export function saveCartToStorage(serialized) {
  if (!isLocalStorageAvailable()) {
    return false;
  }

  try {
    window.localStorage.setItem(CART_STORAGE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}

