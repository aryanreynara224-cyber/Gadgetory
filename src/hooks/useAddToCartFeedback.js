import { useCallback, useEffect, useRef, useState } from "react";
import { useCart } from "../context/CartContext.jsx";
import { getStockStatus } from "../utils/currency.js";

/**
 * Mengelola state feedback inline, pembersihan timer, dan label tombol
 * Tambah ke Keranjang secara seragam di Hero, ProductCard, dan ProductDetailPage.
 */
export function useAddToCartFeedback(product, { duration = 2600, resetKey } = {}) {
  const { addToCart, getItemQuantity } = useCart();
  const [feedback, setFeedback] = useState("");
  const timerRef = useRef(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  useEffect(() => {
    clearTimer();
    setFeedback("");
  }, [resetKey, clearTimer]);

  const stockStatus = product ? getStockStatus(product.stock) : "invalid";
  const isOutOfStock = stockStatus === "out_of_stock";
  const isStockInvalid = stockStatus === "invalid";
  const isPurchasable = stockStatus === "in_stock";
  const quantityInCart = product ? getItemQuantity(product.id) : 0;
  const maxStock = isPurchasable ? product.stock : 0;
  const isAtMaxStock = isPurchasable && quantityInCart >= maxStock;
  const isAddDisabled = !isPurchasable || isAtMaxStock;

  const handleAddToCart = useCallback(() => {
    if (!product || isAddDisabled) return;

    const result = addToCart(product);
    clearTimer();

    if (result.ok) {
      setFeedback(`Ditambahkan (${result.quantity}/${result.stock} di keranjang)`);
    } else if (result.reason === "max_stock") {
      setFeedback(`Batas stok tersedia tercapai (${result.stock} unit).`);
    } else if (result.reason === "out_of_stock") {
      setFeedback("Stok produk ini sedang habis.");
    } else if (result.reason === "invalid_stock") {
      setFeedback("Data stok produk tidak valid.");
    } else {
      setFeedback("Data produk tidak valid.");
    }

    timerRef.current = setTimeout(() => {
      setFeedback("");
      timerRef.current = null;
    }, duration);
  }, [product, isAddDisabled, addToCart, clearTimer, duration]);

  let addButtonLabel = "Tambah ke Keranjang";
  if (isOutOfStock) {
    addButtonLabel = "Stok Habis";
  } else if (isStockInvalid) {
    addButtonLabel = "Stok Tidak Valid";
  } else if (isAtMaxStock) {
    addButtonLabel = `Maks. Stok (${quantityInCart})`;
  }

  return {
    feedback,
    stockStatus,
    isOutOfStock,
    isStockInvalid,
    isPurchasable,
    quantityInCart,
    isAtMaxStock,
    isAddDisabled,
    addButtonLabel,
    handleAddToCart
  };
}

