import { Link } from "react-router-dom";
import SafeImage from "./SafeImage.jsx";
import { getProductImageSources } from "../utils/imageMapper.js";
import { formatRupiah, getStockStatus } from "../utils/currency.js";
import "../styles/category-showcase.css";

const CATEGORY_META = [
  {
    value: "smartphones",
    title: "Smartphones",
    caption: "Ponsel harian hingga seri unggulan."
  },
  {
    value: "laptops",
    title: "Laptops",
    caption: "Laptop kerja, kuliah, dan komputasi ringan."
  },
  {
    value: "tablets",
    title: "Tablets",
    caption: "Layar ringkas untuk baca, catatan, dan mobilitas."
  },
  {
    value: "mobile-accessories",
    title: "Mobile Accessories",
    caption: ""
  }
];

const MAX_PREVIEW_ITEMS = 4;

function CategoryPreviewSkeleton() {
  return (
    <div className="cat-preview-grid" aria-hidden="true">
      {Array.from({ length: MAX_PREVIEW_ITEMS }).map((_, i) => (
        <div key={i} className="cat-skeleton-tile">
          <div className="cat-skeleton-media skeleton-shimmer" />
          <div className="cat-skeleton-line sm skeleton-shimmer" />
          <div className="cat-skeleton-line lg skeleton-shimmer" />
          <div className="cat-skeleton-line md skeleton-shimmer" />
        </div>
      ))}
    </div>
  );
}

export default function CategoryShowcase({
  products = [],
  loading = false,
  error = null,
  onRetry
}) {
  if (error) {
    return (
      <section className="cat-showcase-status" aria-label="Status daftar kategori">
        <div className="container">
          <div className="status-box" role="alert">
            <p className="status-title">Daftar Kategori Belum Dapat Dimuat</p>
            <p className="status-desc">{error}</p>
            {onRetry && (
              <button type="button" className="retry-btn" onClick={onRetry}>
                Coba Lagi
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="cat-showcase" aria-label="Jelajahi produk per kategori">
      <div className="cat-showcase-intro">
        <div className="container cat-showcase-intro-inner">
          <h2>Jelajahi per Kategori</h2>
          <Link to="/catalog" className="cat-intro-link">
            Lihat semua produk <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      {CATEGORY_META.map((cat, index) => {
        const categoryProducts = products
          .filter((item) => item && item.category === cat.value)
          .slice(0, MAX_PREVIEW_ITEMS);
        const bandClass = index % 2 === 0 ? "is-surface" : "is-tinted";
        const headingId = `cat-heading-${cat.value}`;

        return (
          <section
            key={cat.value}
            className={`cat-band ${bandClass}`}
            aria-labelledby={headingId}
          >
            <div className="container">
              <div className="cat-band-header">
                <div className="cat-band-heading">
                  <h3 id={headingId} className="cat-band-title">
                    {cat.title}
                  </h3>
                  {cat.caption && (
                    <p className="cat-band-caption">{cat.caption}</p>
                  )}
                </div>

                <Link
                  to={`/catalog?category=${encodeURIComponent(cat.value)}`}
                  className="cat-more-link"
                >
                  Lihat lainnya <span aria-hidden="true">→</span>
                </Link>
              </div>

              {loading ? (
                <div role="status" aria-live="polite">
                  <span className="sr-only">Memuat {cat.title}...</span>
                  <CategoryPreviewSkeleton />
                </div>
              ) : categoryProducts.length === 0 ? (
                <div className="cat-empty-state" role="status">
                  Belum ada produk pada kategori {cat.title} saat ini.
                </div>
              ) : (
                <div className="cat-preview-grid">
                  {categoryProducts.map((product) => {
                    const stockStatus = getStockStatus(product.stock);
                    const isUnavailable = stockStatus !== "in_stock";
                    const brandLabel = product.brand || "Umum";
                    const formattedPrice = formatRupiah(product.price);
                    const imageSources = getProductImageSources(product);

                    return (
                      <Link
                        key={product.id}
                        to={`/product/${product.id}`}
                        className="cat-preview-card"
                      >
                        <div
                          className={`cat-preview-media ${isUnavailable ? "is-out-of-stock" : ""}`}
                        >
                          <SafeImage
                            sources={imageSources}
                            alt={product.title}
                            className="cat-preview-img"
                            width={320}
                            height={240}
                            loading="lazy"
                          />
                        </div>

                        <div className="cat-preview-body">
                          <div className="cat-preview-meta">
                            <span className="cat-preview-brand">{brandLabel}</span>
                            {stockStatus === "out_of_stock" && (
                              <span className="cat-preview-out">Stok Habis</span>
                            )}
                            {stockStatus === "invalid" && (
                              <span className="cat-preview-out">Stok Tidak Valid</span>
                            )}
                          </div>
                          <h4 className="cat-preview-title">{product.title}</h4>
                          <p className="cat-preview-price">{formattedPrice}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

