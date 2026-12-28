import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import SearchFilter from "../components/SearchFilter.jsx";
import ProductCatalog from "../components/ProductCatalog.jsx";
import { useProducts } from "../context/ProductContext.jsx";
import {
  filterAndSortProducts,
  getAvailableCategories
} from "../utils/catalogFilters.js";
import "../styles/catalog.css";

const SKELETON_COUNT = 8;

function CatalogSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat daftar produk...</span>
      <div className="product-grid" aria-hidden="true">
        {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
          <div key={index} className="skeleton-card">
            <div className="skeleton-media skeleton-shimmer" />
            <div className="skeleton-body">
              <div className="skeleton-line short skeleton-shimmer" />
              <div className="skeleton-line title skeleton-shimmer" />
              <div className="skeleton-line price skeleton-shimmer" />
              <div className="skeleton-btn skeleton-shimmer" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CatalogPage() {
  const { products, loading, error, partialError, refetch } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("category") || "Semua";

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [sortBy, setSortBy] = useState("default");

  const categories = useMemo(
    () => getAvailableCategories(products),
    [products]
  );

  useEffect(() => {
    if (categoryParam === "Semua") {
      setSelectedCategory("Semua");
      return;
    }
    const isKnown = categories.some((item) => item.value === categoryParam);
    setSelectedCategory(isKnown ? categoryParam : "Semua");
  }, [categoryParam, categories]);

  const handleCategoryChange = (categoryValue) => {
    setSelectedCategory(categoryValue);
    const nextParams = new URLSearchParams(searchParams);
    if (categoryValue === "Semua") {
      nextParams.delete("category");
    } else {
      nextParams.set("category", categoryValue);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        searchTerm,
        selectedCategory,
        sortBy
      }),
    [products, searchTerm, selectedCategory, sortBy]
  );

  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("Semua");
    setSortBy("default");
    setSearchParams({}, { replace: true });
  };

  return (
    <main id="katalog" className="catalog-page">
      <header className="catalog-hero-band">
        <div className="container">
          <nav className="catalog-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Beranda</Link>
            <span className="catalog-breadcrumb-sep" aria-hidden="true">/</span>
            <span className="catalog-breadcrumb-current" aria-current="page">
              Katalog
            </span>
          </nav>

          <div className="catalog-header">
            <div className="catalog-header-main">
              <h1>Katalog Elektronik</h1>
              <p>Harga ditampilkan dalam Rupiah (kurs Rp18.300/USD).</p>
            </div>
          </div>
        </div>
      </header>

      {!loading && !error && products.length > 0 && (
        <SearchFilter
          categories={categories}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          sortBy={sortBy}
          onSortChange={setSortBy}
          totalFiltered={filteredProducts.length}
          totalAll={products.length}
          onReset={handleResetFilters}
        />
      )}

      <div className="container catalog-content">
        <h2 className="sr-only">Daftar Produk</h2>
        {!loading && partialError && (
          <div className="status-desc" role="status" aria-live="polite" style={{ marginBottom: "16px", maxWidth: "none" }}>
            {partialError}
          </div>
        )}
        {loading && <CatalogSkeleton />}

        {!loading && error && (
          <div className="status-box" role="alert">
            <p className="status-title">Gagal Memuat Produk</p>
            <p className="status-desc">{error}</p>
            <button type="button" className="retry-btn" onClick={refetch}>
              Coba Lagi
            </button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="status-box" role="status" aria-live="polite">
            <p className="status-title">Katalog Masih Kosong</p>
            <p className="status-desc">
              Belum ada produk yang dapat ditampilkan saat ini. Silakan muat ulang halaman.
            </p>
            <button type="button" className="retry-btn" onClick={refetch}>
              Muat Ulang
            </button>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          filteredProducts.length === 0 ? (
            <div className="status-box" role="status" aria-live="polite">
              <p className="status-title">Produk tidak ditemukan</p>
              <p className="status-desc">
                Tidak ada hasil yang cocok. Coba kata kunci lain atau reset filter.
              </p>
              <button type="button" className="retry-btn" onClick={handleResetFilters}>
                Reset Filter
              </button>
            </div>
          ) : (
            <ProductCatalog products={filteredProducts} />
          )
        )}
      </div>
    </main>
  );
}
