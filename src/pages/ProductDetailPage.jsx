import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import SafeImage from "../components/SafeImage.jsx";
import ProductCard from "../components/ProductCard.jsx";
import { useProducts } from "../context/ProductContext.jsx";
import { useAddToCartFeedback } from "../hooks/useAddToCartFeedback.js";
import { getProductImageSources } from "../utils/imageMapper.js";
import { PRODUCT_IMAGE_FALLBACK } from "../utils/constants.js";
import { formatRupiah, getStockStatus } from "../utils/currency.js";
import { openWhatsAppOrder } from "../utils/whatsapp.js";
import "../styles/product-detail.css";

function buildGalleryImages(product) {
  if (!product) return [];

  const preferredSources = getProductImageSources(product);
  const apiImages = Array.isArray(product.images) ? product.images : [];
  const seen = new Set();
  const gallery = [];

  for (const item of [...preferredSources, ...apiImages]) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed || trimmed === PRODUCT_IMAGE_FALLBACK || seen.has(trimmed)) continue;
    seen.add(trimmed);
    gallery.push(trimmed);
  }

  if (gallery.length === 0) {
    return [PRODUCT_IMAGE_FALLBACK];
  }

  return gallery;
}

function buildSpecs(product) {
  const specs = [];

  if (product.brand) {
    specs.push({ label: "Merek", value: product.brand });
  }
  if (product.category) {
    specs.push({
      label: "Kategori",
      value: product.category.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    });
  }
  if (typeof product.rating === "number" && Number.isFinite(product.rating)) {
    specs.push({ label: "Rating", value: `${product.rating.toFixed(1)} / 5` });
  }
  const stockStatus = getStockStatus(product.stock);
  if (stockStatus === "out_of_stock") {
    specs.push({ label: "Ketersediaan", value: "Stok Habis" });
  } else if (stockStatus === "in_stock") {
    specs.push({ label: "Ketersediaan", value: `${product.stock} unit` });
  } else {
    specs.push({ label: "Ketersediaan", value: "Data stok tidak valid" });
  }
  if (product.sku) {
    specs.push({ label: "SKU", value: product.sku });
  }
  if (typeof product.weight === "number" && product.weight > 0) {
    specs.push({ label: "Berat", value: `${product.weight} oz` });
  }
  if (product.dimensions && typeof product.dimensions === "object") {
    const { width, height, depth } = product.dimensions;
    if (width != null && height != null && depth != null) {
      specs.push({ label: "Dimensi", value: `${width} × ${height} × ${depth} cm` });
    }
  }

  return specs;
}

function DetailSkeleton() {
  return (
    <div className="detail-layout" role="status" aria-live="polite">
      <span className="sr-only">Memuat detail produk...</span>
      <div className="detail-skeleton-media skeleton-shimmer" aria-hidden="true" />
      <div className="detail-info" aria-hidden="true">
        <div className="detail-skeleton-line sm skeleton-shimmer" />
        <div className="detail-skeleton-line lg skeleton-shimmer" />
        <div className="detail-skeleton-line sm skeleton-shimmer" />
        <div className="detail-skeleton-line price skeleton-shimmer" />
        <div className="detail-skeleton-line skeleton-shimmer" />
        <div className="detail-skeleton-line skeleton-shimmer" />
        <div className="detail-skeleton-line btn skeleton-shimmer" />
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const { products, loading, error, refetch } = useProducts();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const product = useMemo(
    () => products.find((item) => String(item.id) === String(id)) || null,
    [products, id]
  );

  const {
    feedback: cartFeedback,
    isOutOfStock,
    isStockInvalid,
    isPurchasable,
    isAtMaxStock,
    isAddDisabled,
    addButtonLabel,
    handleAddToCart
  } = useAddToCartFeedback(product, { duration: 3000, resetKey: id });

  const galleryImages = useMemo(() => buildGalleryImages(product), [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter(
        (item) =>
          item.category === product.category &&
          String(item.id) !== String(product.id)
      )
      .slice(0, 4);
  }, [products, product]);

  useEffect(() => {
    setSelectedImageIndex(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  if (loading) {
    return (
      <main className="detail-page">
        <div className="container">
          <DetailSkeleton />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="detail-page">
        <div className="container">
          <div className="status-box" role="alert">
            <p className="status-title">Gagal Memuat Detail Produk</p>
            <p className="status-desc">{error}</p>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "center" }}>
              <button type="button" className="retry-btn" onClick={refetch}>
                Coba Lagi
              </button>
              <Link to="/catalog" className="detail-back-btn">
                Kembali ke Katalog
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="detail-page">
        <div className="container">
          <div className="status-box" role="status" aria-live="polite">
            <p className="status-title">Produk Tidak Ditemukan</p>
            <p className="status-desc">
              Produk yang Anda cari tidak tersedia di katalog.
            </p>
            <Link to="/catalog" className="retry-btn">
              Kembali ke Katalog
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const formattedPrice = formatRupiah(product.price);
  const categoryLabel = (product.category || "umum").replace(/-/g, " ");
  const hasRating = typeof product.rating === "number" && Number.isFinite(product.rating);
  const reviewCount = Array.isArray(product.reviews) ? product.reviews.length : 0;
  const specs = buildSpecs(product);
  const safeImageIdx = Math.min(selectedImageIndex, galleryImages.length - 1);
  const mainImageSrc = galleryImages[safeImageIdx];

  return (
    <main className="detail-page">
      <div className="container">
        <nav className="detail-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Beranda</Link>
          <span className="detail-breadcrumb-sep" aria-hidden="true">/</span>
          <Link to="/catalog">Katalog</Link>
          <span className="detail-breadcrumb-sep" aria-hidden="true">/</span>
          <span className="detail-breadcrumb-current" aria-current="page">
            {product.title}
          </span>
        </nav>

        <article className="detail-layout">
          <div className="detail-gallery">
            <div className="detail-main-media">
              <SafeImage
                src={mainImageSrc}
                fallbackSrc={product.thumbnail || PRODUCT_IMAGE_FALLBACK}
                alt={product.title}
                className={`detail-main-img ${!isPurchasable ? "is-out-of-stock" : ""}`}
                loading="eager"
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="detail-thumbs" role="group" aria-label="Galeri gambar produk">
                {galleryImages.map((imgUrl, index) => (
                  <button
                    key={imgUrl}
                    type="button"
                    className={`detail-thumb-btn ${index === safeImageIdx ? "active" : ""}`}
                    aria-label={`Lihat gambar ${index + 1} dari ${galleryImages.length}`}
                    aria-pressed={index === safeImageIdx}
                    onClick={() => setSelectedImageIndex(index)}
                  >
                    <SafeImage
                      src={imgUrl}
                      alt=""
                      className="detail-thumb-img"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="detail-info">
            <div className="detail-badges">
              <span className="detail-cat-pill">{categoryLabel}</span>
              {product.brand && (
                <span className="detail-brand">{product.brand}</span>
              )}
            </div>

            <h1 className="detail-title">{product.title}</h1>

            {(hasRating || reviewCount > 0) && (
              <div className="detail-rating-row">
                {hasRating && (
                  <span
                    className="detail-rating"
                    aria-label={`Rating ${product.rating.toFixed(1)} dari 5`}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    {product.rating.toFixed(1)}
                  </span>
                )}
                {reviewCount > 0 && (
                  <span>{reviewCount} ulasan</span>
                )}
              </div>
            )}

            <div className="detail-price-box">
              <span className="detail-price">{formattedPrice}</span>
              <span className={`stock-badge ${isPurchasable ? "in-stock" : "out-of-stock"}`}>
                {isOutOfStock
                  ? "Stok Habis"
                  : isStockInvalid
                    ? "Stok Tidak Valid"
                    : `Stok: ${product.stock}`}
              </span>
            </div>

            {product.description && (
              <p className="detail-desc">{product.description}</p>
            )}

            {specs.length > 0 && (
              <section className="detail-specs" aria-labelledby="specs-heading">
                <h2 id="specs-heading">Informasi Produk</h2>
                <div className="detail-spec-list">
                  {specs.map((spec) => (
                    <div key={spec.label} className="detail-spec-row">
                      <span className="detail-spec-label">{spec.label}</span>
                      <span className="detail-spec-value">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div className="detail-actions">
              <div className="detail-actions-primary">
                <button
                  type="button"
                  className={`cart-add-btn ${isAddDisabled ? "" : "active"}`}
                  disabled={isAddDisabled}
                  aria-disabled={isAddDisabled}
                  aria-label={
                    isOutOfStock
                      ? `${product.title} stok habis`
                      : isStockInvalid
                        ? `${product.title} data stok tidak valid`
                        : isAtMaxStock
                          ? `${product.title} sudah mencapai batas stok di keranjang`
                          : `Tambah ${product.title} ke keranjang`
                  }
                  onClick={handleAddToCart}
                >
                  {addButtonLabel}
                </button>
                <button
                  type="button"
                  className={`wa-button ${isPurchasable ? "active" : ""}`}
                  disabled={!isPurchasable}
                  aria-disabled={!isPurchasable}
                  aria-label={
                    isOutOfStock
                      ? `${product.title} stok habis`
                      : isStockInvalid
                        ? `${product.title} data stok tidak valid`
                        : `Pesan ${product.title} via WhatsApp`
                  }
                  onClick={isPurchasable ? () => openWhatsAppOrder(product) : undefined}
                >
                  {isOutOfStock
                    ? "Stok Habis"
                    : isStockInvalid
                      ? "Stok Tidak Valid"
                      : "Pesan via WhatsApp"}
                </button>
              </div>
              <Link to="/catalog" className="detail-back-btn">
                Kembali ke Katalog
              </Link>
              {cartFeedback && (
                <p className="cart-feedback detail-cart-feedback" role="status" aria-live="polite">
                  {cartFeedback}{" "}
                  <Link to="/cart" className="cart-feedback-link">
                    Lihat Keranjang
                  </Link>
                </p>
              )}
            </div>
          </div>
        </article>

        {relatedProducts.length > 0 && (
          <section className="detail-related" aria-labelledby="related-heading">
            <div className="detail-related-header">
              <h2 id="related-heading">Produk Terkait</h2>
              <Link to="/catalog" className="detail-related-link">
                Lihat semua produk
              </Link>
            </div>
            <div className="product-grid">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

