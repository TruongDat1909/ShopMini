
import ProductCard from "./ProductCard";
import type { Product } from "../data/products";

type Props = {
  title: string;
  items: Product[];
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
};

export default function ProductList({
  title,
  items,
  onAddToCart,
  onViewDetails,
}: Props) {
  return (
    <section className="container">
      <h2 className="section-title">{title}</h2>

      {items.length > 0 ? (
        <div className="product-grid">
          {items.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onAddToCart={onAddToCart}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>
      ) : (
        <p className="product-empty-state" role="status">
          Không tìm thấy sản phẩm phù hợp.
        </p>
      )}
    </section>
  );
}
