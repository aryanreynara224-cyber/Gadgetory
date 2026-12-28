import { useMemo } from "react";
import HeroSection from "../components/HeroSection.jsx";
import CategoryShowcase from "../components/CategoryShowcase.jsx";
import { useProducts } from "../context/ProductContext.jsx";

const FEATURED_CATEGORY_ORDER = [
  "smartphones",
  "laptops",
  "tablets",
  "mobile-accessories"
];

/**
 * Memilih hingga 5 produk nyata dari DummyJSON API dengan variasi kategori
 * (memprioritaskan produk yang tersedia/stock > 0).
 */
function pickFeaturedProducts(products, maxCount = 5) {
  if (!Array.isArray(products) || products.length === 0) return [];

  const picked = [];
  const usedIds = new Set();

  const tryAdd = (item) => {
    if (!item || usedIds.has(item.id) || picked.length >= maxCount) return;
    usedIds.add(item.id);
    picked.push(item);
  };

  for (const category of FEATURED_CATEGORY_ORDER) {
    const inCategory = products.filter((p) => p.category === category);
    const preferred =
      inCategory.find((p) => p.stock > 0) || inCategory[0];
    tryAdd(preferred);
  }

  // Lengkapi slot kelima dari produk tersedia lainnya (prioritas rating tertinggi)
  const remaining = products
    .filter((p) => !usedIds.has(p.id))
    .sort((a, b) => {
      const aStock = a.stock > 0 ? 1 : 0;
      const bStock = b.stock > 0 ? 1 : 0;
      if (aStock !== bStock) return bStock - aStock;
      return (b.rating || 0) - (a.rating || 0);
    });

  for (const item of remaining) {
    if (picked.length >= maxCount) break;
    tryAdd(item);
  }

  return picked;
}

export default function HomePage() {
  const { products, loading, error, refetch } = useProducts();

  const featuredProducts = useMemo(
    () => pickFeaturedProducts(products, 5),
    [products]
  );

  return (
    <main>
      <HeroSection
        products={featuredProducts}
        loading={loading}
        error={error}
        onRetry={refetch}
      />

      <CategoryShowcase
        products={products}
        loading={loading}
        error={error}
        onRetry={refetch}
      />
    </main>
  );
}
