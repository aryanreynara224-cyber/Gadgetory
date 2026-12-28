import { SORT_OPTIONS } from "../utils/catalogFilters.js";

export default function SearchFilter({
  categories = [],
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  totalFiltered,
  totalAll,
  onReset
}) {
  const hasActiveFilter =
    searchTerm.trim() !== "" || selectedCategory !== "Semua" || sortBy !== "default";

  return (
    <section className="catalog-control-bar" aria-label="Pencarian dan filter katalog">
      <div className="container">
        <div className="catalog-toolbar">
          <div className="catalog-toolbar-top">
            <div className="catalog-search-wrap">
              <label htmlFor="product-search" className="sr-only">
                Cari nama, merek, atau kategori produk
              </label>
              <svg
                className="catalog-search-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                id="product-search"
                type="search"
                className="catalog-search-input"
                placeholder="Cari produk, merek, atau kategori..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
              />
              {searchTerm && (
                <button
                  type="button"
                  className="catalog-clear-btn"
                  aria-label="Hapus kata kunci pencarian"
                  onClick={() => onSearchChange("")}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M4 4l8 8M12 4l-8 8" />
                  </svg>
                </button>
              )}
            </div>

            <div className="catalog-sort-wrap">
              <label htmlFor="product-sort" className="catalog-sort-label">
                Urutkan
              </label>
              <select
                id="product-sort"
                className="catalog-sort-select"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="catalog-toolbar-bottom">
            <div className="filter-row" role="group" aria-label="Filter kategori produk">
              {categories.map((category) => (
                <button
                  key={category.value}
                  type="button"
                  className={`filter-btn catalog-tab-btn ${selectedCategory === category.value ? "active" : ""}`}
                  aria-pressed={selectedCategory === category.value}
                  onClick={() => onCategoryChange(category.value)}
                >
                  {category.label}
                </button>
              ))}
            </div>

            <div className="catalog-meta-bar">
              <p className="catalog-meta-text" aria-live="polite">
                <strong>{totalFiltered}</strong> dari <strong>{totalAll}</strong> produk
              </p>

              {hasActiveFilter && (
                <button
                  type="button"
                  className="catalog-reset-link"
                  onClick={onReset}
                >
                  Reset Filter
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
