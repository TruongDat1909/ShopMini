
import { formatPrice } from "../utils/format";
import type { Product } from "../data/products";

type Props = {
  product: Product;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
};

export default function ProductCard({
  product,
  onAddToCart,
  onViewDetails,
}: Props) {
  const isOutOfStock = product.stock === 0;

  return (
    <div className="product-card">
      <button
        className="product-image-button"
        type="button"
        aria-label={`Xem chi tiết ${product.name}`}
        onClick={() => onViewDetails(product)}
      >
        <img src={product.image} alt={product.name} />
      </button>

      <div className="product-body">
        <span className="product-category">
          {product.category}
        </span>

        <h3>
          <button
            className="product-name-button"
            type="button"
            onClick={() => onViewDetails(product)}
          >
            {product.name}
          </button>
        </h3>

        <p className="product-price">
          {formatPrice(product.price)}
        </p>

        <button
          className="product-detail-btn"
          type="button"
          onClick={() => onViewDetails(product)}
        >
          Xem chi tiết
        </button>

        {isOutOfStock && (
          <span className="out-of-stock">
            Hết hàng
          </span>
        )}

        <button
          className="btn"
          disabled={isOutOfStock}
          onClick={() => onAddToCart(product)}
        >
          {isOutOfStock ? "Đã hết hàng" : "Thêm vào giỏ"}
        </button>
      </div>
    </div>
  );
}
