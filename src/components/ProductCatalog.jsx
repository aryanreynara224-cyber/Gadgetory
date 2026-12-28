import ProductCard from "./ProductCard.jsx";

export default function ProductCatalog({ products }) {
  return (
    <div className="product-grid">
      {products.map((item) => (
        <ProductCard key={item.id} product={item} />
      ))}
    </div>
  );
}

