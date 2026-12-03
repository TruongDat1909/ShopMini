import { Link } from "react-router";

import { formatPrice } from "../utils/format";
import { useShopOutletContext } from "../hooks/useShopOutletContext";

export default function CartPage() {
  const shop = useShopOutletContext();
  const totalPrice = shop.cartItems.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  );

  return (
    <section className="container cart-page">
      <h1 className="section-title">Giỏ hàng</h1>
      {shop.cartItems.length === 0 ? (
        <div className="cart-empty cart-page-empty">
          <div className="cart-empty-icon" aria-hidden="true">
            🛒
          </div>
          <h2>Giỏ hàng đang trống</h2>
          <p>Hãy khám phá và chọn sản phẩm bạn yêu thích.</p>
          <Link className="cart-continue-btn cart-view-page-link" to="/">
            Tiếp tục mua sắm
          </Link>
        </div>
      ) : (
        <>
          <div className="cart-page-list">
            {shop.cartItems.map(({ product, quantity }) => (
              <article className="cart-item" key={product.id}>
                <img src={product.image} alt={product.name} />
                <div className="cart-item-info">
                  <h2>
                    <Link to={`/products/${product.id}`}>{product.name}</Link>
                  </h2>
                  <p className="cart-unit-price">{formatPrice(product.price)}</p>
                  <div className="cart-item-controls">
                    <div className="quantity-control">
                      <button
                        type="button"
                        aria-label={`Giảm số lượng ${product.name}`}
                        onClick={() =>
                          shop.updateQuantity(product.id, quantity - 1)
                        }
                      >
                        −
                      </button>
                      <span>{quantity}</span>
                      <button
                        type="button"
                        aria-label={`Tăng số lượng ${product.name}`}
                        disabled={quantity >= product.stock}
                        onClick={() =>
                          shop.updateQuantity(product.id, quantity + 1)
                        }
                      >
                        +
                      </button>
                    </div>
                    <div className="cart-item-action">
                      <strong>{formatPrice(product.price * quantity)}</strong>
                      <button
                        className="remove-btn"
                        type="button"
                        onClick={() => shop.removeFromCart(product.id)}
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="cart-page-summary">
            <button
              className="cart-clear-btn"
              type="button"
              onClick={shop.clearCart}
            >
              Xóa tất cả
            </button>
            {shop.checkoutError && (
              <p className="cart-checkout-error" role="alert">
                {shop.checkoutError}
              </p>
            )}
            <div className="cart-footer-total">
              <span>Tổng tiền</span>
              <strong className="total-price">{formatPrice(totalPrice)}</strong>
            </div>
            <p className="cart-footer-count">
              Tạm tính cho {shop.cartCount} sản phẩm
            </p>
            <button
              className="cart-checkout-btn"
              type="button"
              disabled={Boolean(shop.checkoutError)}
              onClick={shop.startCheckout}
            >
              Tiến hành thanh toán
            </button>
          </div>
        </>
      )}
    </section>
  );
}
