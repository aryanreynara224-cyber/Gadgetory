import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { fetchAllProductsWithStatus } from "../services/productApi.js";

const ProductContext = createContext(null);

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [partialError, setPartialError] = useState(null);
  const abortControllerRef = useRef(null);

  const loadProducts = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError(null);
    setPartialError(null);

    try {
      const result = await fetchAllProductsWithStatus({ signal: controller.signal });
      if (!controller.signal.aborted) {
        setProducts(result.products);
        setPartialError(
          result.isPartialFailure
            ? "Sebagian kategori belum dapat dimuat. Produk yang tersedia tetap ditampilkan."
            : null
        );
      }
    } catch (err) {
      if (err.name === "AbortError" || controller.signal.aborted) {
        return;
      }
      setError(err.message || "Terjadi kesalahan saat mengambil data produk.");
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadProducts();
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [loadProducts]);

  const value = useMemo(
    () => ({ products, loading, error, partialError, refetch: loadProducts }),
    [products, loading, error, partialError, loadProducts]
  );

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error("useProducts harus digunakan di dalam ProductProvider");
  }
  return context;
}

