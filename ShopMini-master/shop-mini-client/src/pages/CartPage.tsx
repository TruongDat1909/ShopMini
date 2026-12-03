import { Link } from "react-router";

import { getCartValidationError } from "../utils/orders";
import { formatPrice } from "../utils/format";
import { useShopOutletContext } from "../hooks/useShopOutletContext";
import { useCart } from "../hooks/useCart";

export default function CartPage() {
  const { startCheckout } = useShopOutletContext();
  const {
    items,
    count,
    total,
    isInitialized,
    initializationError,
    changeQuantity,
    remove,
    clear,
  } = useCart();
  const checkoutError = getCartValidationError(items);

  if (!isInitialized) {
    return (
      <section className="container cart-page">
        <h1 className="section-title">Giỏ hàng</h1>
        <p
          className={initializationError ? "product-load-error" : "product-loading"}
          role={initializationError ? "alert" : "status"}
        >
          {initializationError
            ? `Không thể khôi phục giỏ hàng: ${initializationError}`
            : "Đang khôi phục giỏ hàng..."}
        </p>
      </section>
    );
  }

  return (
    <section className="container cart-page">
      <h1 className="section-title">Giỏ hàng</h1>
      {items.length === 0 ? (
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
          <div className="cart-page-table-wrap">
            <table className="cart-page-table">
              <thead>
                <tr>
                  <th scope="col">Sản phẩm</th>
                  <th scope="col">Đơn giá</th>
                  <th scope="col">Số lượng</th>
                  <th scope="col">Thành tiền</th>
                  <th scope="col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {items.map(({ product, quantity }) => (
                  <tr key={product.id}>
                    <td>
                      <div className="cart-page-product">
                        <img src={product.image} alt={product.name} />
                        <Link to={`/products/${product.id}`}>
                          {product.name}
                        </Link>
                      </div>
                    </td>
                    <td>{formatPrice(product.price)}</td>
                    <td>
                      <div className="quantity-control">
                        <button
                          type="button"
                          aria-label={`Giảm số lượng ${product.name}`}
                          onClick={() =>
                            changeQuantity(product.id, quantity - 1)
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
                            changeQuantity(product.id, quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>
                      <strong>{formatPrice(product.price * quantity)}</strong>
                    </td>
                    <td>
                      <button
                        className="remove-btn"
                        type="button"
                        onClick={() => remove(product.id)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="cart-page-summary">
            <button
              className="cart-clear-btn"
              type="button"
              onClick={clear}
            >
              Xóa tất cả
            </button>
            {checkoutError && (
              <p className="cart-checkout-error" role="alert">
                {checkoutError}
              </p>
            )}
            <div className="cart-footer-total">
              <span>Tổng tiền</span>
              <strong className="total-price">{formatPrice(total)}</strong>
            </div>
            <p className="cart-footer-count">
              Tạm tính cho {count} sản phẩm
            </p>
            <button
              className="cart-checkout-btn"
              type="button"
              disabled={Boolean(checkoutError)}
              onClick={startCheckout}
            >
              Tiến hành thanh toán
            </button>
            <Link className="cart-continue-btn cart-view-page-link" to="/">
              Tiếp tục mua sắm
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
