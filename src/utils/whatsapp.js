import { WHATSAPP_NUMBER } from "./constants.js";
import {
  formatRupiah,
  hasValidProductId,
  hasValidProductTitle,
  isProductPurchasable,
  isValidPrice
} from "./currency.js";

function normalizeBasePath(pathname) {
  if (!pathname || pathname === "/") {
    return "/";
  }
  if (pathname.endsWith("/") || pathname.endsWith(".html")) {
    return pathname;
  }
  return `${pathname}/`;
}

function resolveProductDetailUrl(productId, options = {}) {
  const { detailUrl, location: customLocation } = options;

  if (typeof detailUrl === "string" && detailUrl.trim()) {
    return detailUrl.trim();
  }

  const loc =
    customLocation ??
    (typeof window !== "undefined" && window.location ? window.location : null);

  if (!loc || !loc.origin || !hasValidProductId(productId)) {
    return null;
  }

  const basePath = normalizeBasePath(loc.pathname);
  return `${loc.origin}${basePath}#/product/${productId}`;
}

/**
 * Membuat URL pemesanan WhatsApp otomatis untuk satu produk.
 * Mengembalikan null apabila produk tidak valid, harga invalid, stok nol, atau stok invalid.
 */
export function buildWhatsAppOrderUrl(product, options = {}) {
  if (!product || typeof product !== "object" || Array.isArray(product)) {
    return null;
  }
  if (!hasValidProductId(product.id)) {
    return null;
  }
  if (!hasValidProductTitle(product.title)) {
    return null;
  }
  if (!isValidPrice(product.price)) {
    return null;
  }
  if (!isProductPurchasable(product)) {
    return null;
  }

  const title = product.title.trim();
  const brandName =
    typeof product.brand === "string" && product.brand.trim().length > 0
      ? product.brand.trim()
      : null;
  const formattedPrice = formatRupiah(product.price);
  const detailUrl = resolveProductDetailUrl(product.id, options);

  const lines = [
    "Halo GADGETORY, saya tertarik untuk memesan produk berikut:",
    "",
    `Nama Produk: ${title}`,
    `ID Produk: ${product.id}`
  ];

  if (brandName) {
    lines.push(`Merek: ${brandName}`);
  }

  lines.push(`Harga: ${formattedPrice}`);

  if (detailUrl) {
    lines.push(`Link Produk: ${detailUrl}`);
  }

  lines.push("", "Apakah produk ini masih tersedia? Terima kasih.");

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function openWhatsAppOrder(product, options = {}) {
  if (typeof window === "undefined") return;
  const waUrl = buildWhatsAppOrderUrl(product, options);
  if (!waUrl) return;
  window.open(waUrl, "_blank", "noopener,noreferrer");
}

