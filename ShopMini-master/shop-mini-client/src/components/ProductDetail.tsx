import { Link } from "react-router";

import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";

type Props = {
  product: Product;
  availableQuantity: number;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
};

export default function ProductDetail({
  product,
  availableQuantity,
  quantity,
  onQuantityChange,
  onBack,
  onAddToCart,
  onBuyNow,
}: Props) {
  const maxQuantity = Math.max(availableQuantity, 1);
  const displayedQuantity = Math.min(quantity, maxQuantity);
  const categoryPath = `/category/${encodeURIComponent(product.category)}`;
  const canPurchase = product.stock > 0 && availableQuantity > 0;
  const canAddSelectedQuantity =
    canPurchase && displayedQuantity <= availableQuantity;

  return (
    <section className="container product-detail">
      <button className="detail-back" type="button" onClick={onBack}>
        ← Quay lại danh sách sản phẩm
      </button>

      <section className="product-detail-panel">
        <div className="product-detail-image">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-detail-info">
          <Link className="product-category" to={categoryPath}>
            {product.category}
          </Link>
          <h1>{product.name}</h1>
          <p className="product-detail-price">{formatPrice(product.price)}</p>

          <dl className="product-detail-meta">
            <div>
              <dt>Mã sản phẩm</dt>
              <dd>#{product.id}</dd>
            </div>
            <div>
              <dt>Danh mục</dt>
              <dd>
                <Link to={categoryPath}>{product.category}</Link>
              </dd>
            </div>
            <div>
              <dt>Số lượng tồn kho</dt>
              <dd>{product.stock}</dd>
            </div>
            <div>
              <dt>Trạng thái</dt>
              <dd>
                <span
                  className={`product-stock-status ${
                    product.stock > 0 ? "in-stock" : "out-of-stock-status"
                  }`}
                >
                  {product.stock > 0 ? "Còn hàng" : "Hết hàng"}
                </span>
              </dd>
            </div>
          </dl>

          <div className="product-description">
            <h2>Mô tả sản phẩm</h2>
            <p>{product.description || "Chưa có mô tả cho sản phẩm này."}</p>
          </div>

          <div className="detail-quantity">
            <span>Số lượng</span>
            <div className="detail-quantity-control">
              <button
                type="button"
                aria-label="Giảm số lượng"
                disabled={!canPurchase || displayedQuantity <= 1}
                onClick={() => onQuantityChange(displayedQuantity - 1)}
              >
                −
              </button>
              <input
                type="number"
                min={1}
                max={availableQuantity}
                step={1}
                value={displayedQuantity}
                aria-label="Số lượng sản phẩm"
                disabled={!canPurchase}
                onChange={(event) =>
                  onQuantityChange(event.currentTarget.valueAsNumber)
                }
              />
              <button
                type="button"
                aria-label="Tăng số lượng"
                disabled={!canPurchase || displayedQuantity >= maxQuantity}
                onClick={() =>
                  onQuantityChange(
                    Math.min(maxQuantity, displayedQuantity + 1),
                  )
                }
              >
                +
              </button>
            </div>
          </div>

          {product.stock > 0 && !canPurchase && (
            <p className="detail-stock-note">
              Số lượng tồn kho đã được thêm vào giỏ hàng.
            </p>
          )}

          <div className="product-detail-actions">
            <button
              className="btn"
              type="button"
              disabled={!canAddSelectedQuantity}
              onClick={() => onAddToCart(product, displayedQuantity)}
            >
              Thêm vào giỏ hàng
            </button>
            <button
              className="btn btn-buy-now"
              type="button"
              disabled={!canAddSelectedQuantity}
              onClick={() => onBuyNow(product, displayedQuantity)}
            >
              Mua ngay
            </button>
          </div>
        </div>
      </section>
    </section>
  );
}
