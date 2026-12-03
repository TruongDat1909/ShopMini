
import { Link } from "react-router";

import { formatPrice } from "../utils/format";
import type { Product } from "../data/products";
import { useCart } from "../hooks/useCart";

type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {
  const { add } = useCart();
  const isOutOfStock = product.stock === 0;
  const productPath = `/products/${product.id}`;

  return (
    <div className="product-card">
      <Link
        className="product-image-button"
        aria-label={`Xem chi tiết ${product.name}`}
        to={productPath}
      >
        <img src={product.image} alt={product.name} />
      </Link>

      <div className="product-body">
        <span className="product-category">
          {product.category}
        </span>

        <h3>
          <Link
            className="product-name-button"
            to={productPath}
          >
            {product.name}
          </Link>
        </h3>

        <p className="product-price">
          {formatPrice(product.price)}
        </p>

        <Link
          className="product-detail-btn"
          to={productPath}
        >
          Xem chi tiết
        </Link>

        {isOutOfStock && (
          <span className="out-of-stock">
            Hết hàng
          </span>
        )}

        <button
          className="btn"
          disabled={isOutOfStock}
          onClick={() => add(product)}
        >
          {isOutOfStock ? "Đã hết hàng" : "Thêm vào giỏ"}
        </button>
      </div>
    </div>
  );
}
