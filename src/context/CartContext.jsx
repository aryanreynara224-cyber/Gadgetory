import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useProducts } from "./ProductContext.jsx";
import { CART_STORAGE_KEY } from "../utils/constants.js";
import {
  getStockStatus,
  getValidStock,
  hasValidProductId,
  hasValidProductTitle,
  isValidPrice
} from "../utils/currency.js";
import {
  loadCartFromStorage,
  parseCartStorageEventValue,
  saveCartToStorage,
  serializeCartItems
} from "../utils/cartStorage.js";

const CartContext = createContext(null);

function normalizeCartItem(product) {
  return {
    id: typeof product.id === "string" ? product.id.trim() : product.id,
    title: product.title.trim(),
    brand:
      typeof product.brand === "string" && product.brand.trim().length > 0
        ? product.brand.trim()
        : "Umum",
    price: product.price, // Simpan harga USD asli untuk mencegah konversi ganda
    thumbnail: typeof product.thumbnail === "string" ? product.thumbnail.trim() : "",
    category:
      typeof product.category === "string" && product.category.trim().length > 0
        ? product.category.trim()
        : "umum",
    stock: product.stock,
    quantity: 1
  };
}

export function CartProvider({ children }) {
  const { products, loading: productsLoading, error: productsError } = useProducts();

  // Lazy initializer memulihkan keranjang sebelum render pertama sehingga tidak
  // pernah berkedip kosong atau menimpa data tersimpan dengan array kosong.
  const [initialState] = useState(() => loadCartFromStorage());
  const [items, setItems] = useState(initialState.items);
  const [storageNotice, setStorageNotice] = useState(initialState.notice);

  const itemsRef = useRef(items);
  const lastSerializedRef = useRef(
    initialState.hadError ? null : serializeCartItems(initialState.items)
  );
  const storageAvailableRef = useRef(initialState.available);

  const commitItems = useCallback((nextItems) => {
    itemsRef.current = nextItems;
    setItems(nextItems);
  }, []);

  // Sinkronisasi stok dan harga terbaru dari DummyJSON API tanpa memutasi data API
  useEffect(() => {
    if (productsLoading || productsError || products.length === 0) {
      return;
    }

    const currentItems = itemsRef.current;
    if (currentItems.length === 0) {
      return;
    }

    const productMap = new Map(
      products.map((product) => [String(product.id), product])
    );

    let changed = false;
    let clampedAny = false;

    const nextItems = currentItems.map((item) => {
      const latest = productMap.get(String(item.id));
      if (!latest) {
        return item;
      }

      const apiStock = getValidStock(latest.stock);
      const effectiveStock = apiStock !== null ? apiStock : item.stock;
      const apiPrice = isValidPrice(latest.price) ? latest.price : item.price;
      const apiTitle = hasValidProductTitle(latest.title)
        ? latest.title.trim()
        : item.title;
      const apiBrand =
        typeof latest.brand === "string" && latest.brand.trim().length > 0
          ? latest.brand.trim()
          : item.brand;
      const apiCategory =
        typeof latest.category === "string" && latest.category.trim().length > 0
          ? latest.category.trim()
          : item.category;
      const apiThumbnail =
        typeof latest.thumbnail === "string" && latest.thumbnail.trim().length > 0
          ? latest.thumbnail.trim()
          : item.thumbnail;

      let nextQty = item.quantity;
      if (apiStock !== null && apiStock > 0 && nextQty > apiStock) {
        nextQty = apiStock;
        clampedAny = true;
      }

      if (
        nextQty !== item.quantity ||
        effectiveStock !== item.stock ||
        apiPrice !== item.price ||
        apiTitle !== item.title ||
        apiBrand !== item.brand ||
        apiCategory !== item.category ||
        apiThumbnail !== item.thumbnail
      ) {
        changed = true;
        return {
          ...item,
          title: apiTitle,
          brand: apiBrand,
          category: apiCategory,
          thumbnail: apiThumbnail,
          price: apiPrice,
          stock: effectiveStock,
          quantity: nextQty
        };
      }

      return item;
    });

    if (changed) {
      commitItems(nextItems);
      if (clampedAny) {
        setStorageNotice(
          "Kuantitas beberapa produk disesuaikan dengan stok terbaru dari katalog."
        );
      }
    }
  }, [products, productsLoading, productsError, commitItems]);

  // Simpan otomatis ke localStorage hanya saat isi serialisasi benar-benar berubah
  useEffect(() => {
    if (!storageAvailableRef.current) {
      return;
    }

    const serialized = serializeCartItems(items);
    if (serialized === lastSerializedRef.current) {
      return;
    }

    const saved = saveCartToStorage(serialized);
    if (saved) {
      lastSerializedRef.current = serialized;
    } else {
      storageAvailableRef.current = false;
      setStorageNotice(
        "Perubahan keranjang tidak dapat disimpan di browser ini."
      );
    }
  }, [items]);

  // Sinkronisasi keranjang antar-tab melalui event browser `storage`.
  // Memperbarui lastSerializedRef sebelum commitItems agar tidak terjadi write-back loop.
  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const handleStorage = (event) => {
      if (!event) return;
      if (event.key !== null && event.key !== CART_STORAGE_KEY) {
        return;
      }

      try {
        if (event.storageArea && event.storageArea !== window.localStorage) {
          return;
        }
      } catch {
        return;
      }

      const parsed = parseCartStorageEventValue(event.newValue);
      if (!parsed.valid) {
        setStorageNotice(
          "Perubahan keranjang dari tab lain tidak valid dan diabaikan."
        );
        return;
      }

      if (parsed.serialized === lastSerializedRef.current) {
        return;
      }

      lastSerializedRef.current = parsed.serialized;
      commitItems(parsed.items);
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [commitItems]);

  // Status verifikasi stok tiap item terhadap data katalog terkini
  const getItemStatus = useCallback(
    (productId) => {
      const idKey = String(productId);
      const cartItem = items.find((entry) => String(entry.id) === idKey);
      const apiProduct = products.find((entry) => String(entry.id) === idKey);
      const catalogReady = !productsLoading && !productsError && products.length > 0;

      if (apiProduct) {
        const stockStatus = getStockStatus(apiProduct.stock);
        return {
          verified: true,
          missingFromCatalog: false,
          stockStatus,
          invalidStock: stockStatus === "invalid",
          outOfStock: stockStatus === "out_of_stock",
          available: stockStatus === "in_stock",
          maxStock: stockStatus === "in_stock" ? apiProduct.stock : 0
        };
      }

      if (catalogReady) {
        return {
          verified: false,
          missingFromCatalog: true,
          stockStatus: "unverified",
          invalidStock: false,
          outOfStock: false,
          available: false,
          maxStock: 0
        };
      }

      const fallbackStatus = cartItem ? getStockStatus(cartItem.stock) : "invalid";
      return {
        verified: false,
        missingFromCatalog: false,
        stockStatus: fallbackStatus,
        invalidStock: fallbackStatus === "invalid",
        outOfStock: fallbackStatus === "out_of_stock",
        available: fallbackStatus === "in_stock",
        maxStock: fallbackStatus === "in_stock" ? cartItem.stock : 0
      };
    },
    [items, products, productsLoading, productsError]
  );

  /**
   * Menambahkan produk ke keranjang dengan validasi ketat:
   * - ID, title non-kosong, price finite >= 0, dan stock integer > 0 wajib valid.
   * - Stok 0 dan stok tidak valid dibedakan dan selalu ditolak.
   * - Produk yang sama memperbarui quantity tanpa membuat baris duplikat.
   * - Quantity tidak pernah melebihi stok yang tersedia.
   */
  const addToCart = useCallback(
    (product) => {
      if (!product || typeof product !== "object" || Array.isArray(product)) {
        return { ok: false, reason: "invalid_product" };
      }

      if (!hasValidProductId(product.id)) {
        return { ok: false, reason: "invalid_product" };
      }

      if (!hasValidProductTitle(product.title)) {
        return { ok: false, reason: "invalid_product" };
      }

      if (!isValidPrice(product.price)) {
        return { ok: false, reason: "invalid_product" };
      }

      const stockStatus = getStockStatus(product.stock);
      if (stockStatus === "out_of_stock") {
        return { ok: false, reason: "out_of_stock" };
      }
      if (stockStatus === "invalid") {
        return { ok: false, reason: "invalid_stock" };
      }

      const maxStock = product.stock;
      const currentItems = itemsRef.current;
      const existingIndex = currentItems.findIndex(
        (item) => String(item.id) === String(product.id)
      );

      if (existingIndex !== -1) {
        const existingItem = currentItems[existingIndex];

        if (existingItem.quantity >= maxStock) {
          return {
            ok: false,
            reason: "max_stock",
            quantity: existingItem.quantity,
            stock: maxStock
          };
        }

        const nextQuantity = existingItem.quantity + 1;
        const nextItems = currentItems.map((item, idx) =>
          idx === existingIndex
            ? {
                ...item,
                stock: maxStock,
                price: product.price,
                quantity: nextQuantity
              }
            : item
        );

        commitItems(nextItems);
        return {
          ok: true,
          reason: "incremented",
          quantity: nextQuantity,
          stock: maxStock
        };
      }

      const newItem = normalizeCartItem(product);
      commitItems([...currentItems, newItem]);
      return {
        ok: true,
        reason: "added",
        quantity: 1,
        stock: maxStock
      };
    },
    [commitItems]
  );

  const increaseQuantity = useCallback(
    (productId) => {
      const idKey = String(productId);
      const currentItems = itemsRef.current;
      const existingIndex = currentItems.findIndex(
        (item) => String(item.id) === idKey
      );

      if (existingIndex === -1) {
        return { ok: false, reason: "not_found" };
      }

      const existingItem = currentItems[existingIndex];
      const apiProduct = products.find((entry) => String(entry.id) === idKey);
      const catalogReady = !productsLoading && !productsError && products.length > 0;

      if (catalogReady && !apiProduct) {
        return {
          ok: false,
          reason: "unverified",
          quantity: existingItem.quantity,
          stock: 0
        };
      }

      const stockSource = apiProduct ? apiProduct.stock : existingItem.stock;
      const stockStatus = getStockStatus(stockSource);

      if (stockStatus === "invalid") {
        return {
          ok: false,
          reason: "invalid_stock",
          quantity: existingItem.quantity,
          stock: 0
        };
      }

      if (stockStatus === "out_of_stock") {
        return {
          ok: false,
          reason: "out_of_stock",
          quantity: existingItem.quantity,
          stock: 0
        };
      }

      const maxStock = stockSource;

      if (existingItem.quantity >= maxStock) {
        return {
          ok: false,
          reason: "max_stock",
          quantity: existingItem.quantity,
          stock: maxStock
        };
      }

      const nextQuantity = existingItem.quantity + 1;
      const nextItems = currentItems.map((item, idx) =>
        idx === existingIndex
          ? { ...item, stock: maxStock, quantity: nextQuantity }
          : item
      );

      commitItems(nextItems);
      return {
        ok: true,
        reason: "increased",
        quantity: nextQuantity,
        stock: maxStock
      };
    },
    [products, productsLoading, productsError, commitItems]
  );

  const decreaseQuantity = useCallback(
    (productId) => {
      const idKey = String(productId);
      const currentItems = itemsRef.current;
      const existingIndex = currentItems.findIndex(
        (item) => String(item.id) === idKey
      );

      if (existingIndex === -1) {
        return { ok: false, reason: "not_found" };
      }

      const existingItem = currentItems[existingIndex];
      if (existingItem.quantity <= 1) {
        return {
          ok: false,
          reason: "min_quantity",
          quantity: 1
        };
      }

      const nextQuantity = existingItem.quantity - 1;
      const nextItems = currentItems.map((item, idx) =>
        idx === existingIndex ? { ...item, quantity: nextQuantity } : item
      );

      commitItems(nextItems);
      return {
        ok: true,
        reason: "decreased",
        quantity: nextQuantity
      };
    },
    [commitItems]
  );

  const removeItem = useCallback(
    (productId) => {
      const idKey = String(productId);
      const currentItems = itemsRef.current;
      const removedItem = currentItems.find((item) => String(item.id) === idKey);
      if (!removedItem) {
        return { ok: false, removedItem: null };
      }

      const nextItems = currentItems.filter((item) => String(item.id) !== idKey);
      commitItems(nextItems);
      return { ok: true, removedItem };
    },
    [commitItems]
  );

  const clearCart = useCallback(() => {
    const count = itemsRef.current.length;
    if (count === 0) {
      return { ok: false, clearedCount: 0 };
    }
    commitItems([]);
    return { ok: true, clearedCount: count };
  }, [commitItems]);

  const dismissStorageNotice = useCallback(() => {
    setStorageNotice("");
  }, []);

  const getItemQuantity = useCallback(
    (productId) => {
      const found = items.find((item) => String(item.id) === String(productId));
      return found ? found.quantity : 0;
    },
    [items]
  );

  // Hanya item dengan stok valid positif & terverifikasi (bukan 0/invalid/missing)
  // yang dihitung ke totalItems dan subtotalUSD.
  const cartSummary = useMemo(() => {
    let availableUnits = 0;
    let availableSubtotalUSD = 0;
    let savedUnits = 0;
    let unavailableItems = 0;

    for (const item of items) {
      const qty =
        typeof item.quantity === "number" && Number.isInteger(item.quantity) && item.quantity >= 1
          ? item.quantity
          : 0;
      savedUnits += qty;

      const status = getItemStatus(item.id);
      const priceValid = isValidPrice(item.price);

      if (status.available && priceValid && qty >= 1) {
        availableUnits += qty;
        availableSubtotalUSD += item.price * qty;
      } else {
        unavailableItems += 1;
      }
    }

    return {
      totalItems: availableUnits,
      subtotalUSD: Number.isFinite(availableSubtotalUSD) ? availableSubtotalUSD : 0,
      savedUnits,
      unavailableItems
    };
  }, [items, getItemStatus]);

  const { totalItems, subtotalUSD, savedUnits, unavailableItems } = cartSummary;

  const value = useMemo(
    () => ({
      items,
      totalItems,
      savedUnits,
      unavailableItems,
      subtotalUSD,
      storageNotice,
      addToCart,
      increaseQuantity,
      decreaseQuantity,
      removeItem,
      clearCart,
      dismissStorageNotice,
      getItemQuantity,
      getItemStatus
    }),
    [
      items,
      totalItems,
      savedUnits,
      unavailableItems,
      subtotalUSD,
      storageNotice,
      addToCart,
      increaseQuantity,
      decreaseQuantity,
      removeItem,
      clearCart,
      dismissStorageNotice,
      getItemQuantity,
      getItemStatus
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart harus digunakan di dalam CartProvider");
  }
  return context;
}
