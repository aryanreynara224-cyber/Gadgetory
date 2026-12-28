import { Link } from "react-router-dom";
import SafeImage from "./SafeImage.jsx";
import { useAddToCartFeedback } from "../hooks/useAddToCartFeedback.js";
import { getProductImageSources } from "../utils/imageMapper.js";
import { formatRupiah } from "../utils/currency.js";
import { openWhatsAppOrder } from "../utils/whatsapp.js";

export default function ProductCard({ product }) {
  const {
    feedback,
    isOutOfStock,
    isStockInvalid,
    isPurchasable,
    isAtMaxStock,
    isAddDisabled,
    addButtonLabel,
    handleAddToCart
  } = useAddToCartFeedback(product);

  let stockBadgeLabel = `Stok: ${product.stock}`;
  if (isOutOfStock) {
    stockBadgeLabel = "Stok Habis";
  } else if (isStockInvalid) {
    stockBadgeLabel = "Stok Tidak Valid";
  }

  let waButtonLabel = "Pesan via WhatsApp";
  if (isOutOfStock) {
    waButtonLabel = "Stok Habis";
  } else if (isStockInvalid) {
    waButtonLabel = "Stok Tidak Valid";
  }

  const imageSources = getProductImageSources(product);
  const brandName =
    typeof product.brand === "string" && product.brand.trim().length > 0
      ? product.brand.trim()
      : null;
  const categoryLabel = (product.category || "umum").replace(/-/g, " ");
  const formattedPrice = formatRupiah(product.price);
  const hasRating = typeof product.rating === "number" && Number.isFinite(product.rating);
  const detailPath = `/product/${product.id}`;

  return (
    <article className="product-card">
      <div>
        <Link to={detailPath} className="card-media-link" aria-label={`Lihat detail ${product.title}`}>
          <div className={`card-image-wrap ${!isPurchasable ? "is-out-of-stock" : ""}`}>
            <SafeImage
              sources={imageSources}
              alt={product.title}
              className="card-image"
              width={320}
              height={240}
              loading="lazy"
            />
          </div>
        </Link>

        <div className="card-body">
          <div className="card-meta-top">
            {brandName ? (
              <span className="product-brand">{brandName}</span>
            ) : (
              <span />
            )}
            {hasRating && (
              <span
                className="product-rating"
                aria-label={`Rating ${product.rating.toFixed(1)} dari 5`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                {product.rating.toFixed(1)}
              </span>
            )}
          </div>
          <span className="category-meta">{categoryLabel}</span>

          <Link to={detailPath} className="card-title-link">
            <h3 className="product-title">{product.title}</h3>
          </Link>

          <div className="price-stock-row">
            <span className="product-price">{formattedPrice}</span>
            <span className={`stock-badge ${isPurchasable ? "in-stock" : "out-of-stock"}`}>
              {stockBadgeLabel}
            </span>
          </div>
        </div>
      </div>

      <div className="card-footer">
        <div className="card-actions">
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
            {waButtonLabel}
          </button>
        </div>

        {feedback && (
          <p className="cart-feedback" role="status" aria-live="polite">
            {feedback}
          </p>
        )}
      </div>
    </article>
  );
}
