import { useState } from "react";

import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";

type Props = {
  product: Product;
  availableQuantity: number;
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
};

export default function ProductDetail({
  product,
  availableQuantity,
  onBack,
  onAddToCart,
  onBuyNow,
}: Props) {
  const [quantity, setQuantity] = useState(1);
  const maxQuantity = Math.max(availableQuantity, 1);
  const displayedQuantity = Math.min(quantity, maxQuantity);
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
          <p className="product-category">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="product-detail-price">{formatPrice(product.price)}</p>

          <dl className="product-detail-meta">
            <div>
              <dt>Mã sản phẩm</dt>
              <dd>#{product.id}</dd>
            </div>
            <div>
              <dt>Danh mục</dt>
              <dd>{product.category}</dd>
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
            <p>Chưa có mô tả cho sản phẩm này.</p>
          </div>

          <div className="detail-quantity">
            <span>Số lượng</span>
            <div className="detail-quantity-control">
              <button
                type="button"
                aria-label="Giảm số lượng"
                disabled={!canPurchase || displayedQuantity <= 1}
                onClick={() =>
                  setQuantity((currentQuantity) =>
                    Math.max(
                      1,
                      Math.min(currentQuantity, maxQuantity) - 1,
                    ),
                  )
                }
              >
                −
              </button>
              <span aria-live="polite">{displayedQuantity}</span>
              <button
                type="button"
                aria-label="Tăng số lượng"
                disabled={!canPurchase || displayedQuantity >= maxQuantity}
                onClick={() =>
                  setQuantity((currentQuantity) =>
                    Math.min(
                      maxQuantity,
                      Math.min(currentQuantity, maxQuantity) + 1,
                    ),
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
