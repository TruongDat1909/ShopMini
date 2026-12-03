
import { useEffect } from "react";
import { Link } from "react-router";
import { getCartValidationError } from "../utils/orders";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onContinueShopping: () => void;
  onCheckout: () => void;
};

export default function Cart({
  isOpen,
  onClose,
  onContinueShopping,
  onCheckout,
}: Props) {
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

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      const currentPaddingRight = Number.parseFloat(
        window.getComputedStyle(document.body).paddingRight,
      );
      document.body.style.paddingRight = `${
        currentPaddingRight + scrollbarWidth
      }px`;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div
      className={`cart-overlay${isOpen ? " is-open" : ""}`}
      aria-hidden={!isOpen}
    >
      <button
        className="cart-backdrop"
        type="button"
        aria-label="Đóng giỏ hàng"
        tabIndex={isOpen ? 0 : -1}
        onClick={onClose}
      />
      <aside
        className="cart-drawer"
        role="dialog"
        aria-modal={isOpen}
        aria-labelledby="cart-drawer-title"
      >
        <header className="cart-drawer-header">
          <div>
            <h2 id="cart-drawer-title">Giỏ hàng</h2>
            <span className="cart-count">
              {count} sản phẩm
            </span>
          </div>
          <div className="cart-drawer-header-actions">
            {items.length > 0 && (
              <button
                className="cart-clear-btn"
                type="button"
                onClick={clear}
              >
                Xóa tất cả
              </button>
            )}
            <button
              className="cart-close-btn"
              type="button"
              aria-label="Đóng giỏ hàng"
              onClick={onClose}
              tabIndex={isOpen ? 0 : -1}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
        </header>

        {!isInitialized ? (
          <div className="cart-empty">
            <div className="cart-empty-icon" aria-hidden="true">🛒</div>
            <h3>
              {initializationError
                ? "Không thể khôi phục giỏ hàng"
                : "Đang khôi phục giỏ hàng..."}
            </h3>
            <p role={initializationError ? "alert" : "status"}>
              {initializationError ??
                "Đang tải dữ liệu sản phẩm để kiểm tra giỏ hàng."}
            </p>
            <Link
              className="cart-continue-btn cart-view-page-link"
              to="/cart"
              onClick={onClose}
              tabIndex={isOpen ? 0 : -1}
            >
              Xem giỏ hàng
            </Link>
          </div>
        ) : items.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty-icon" aria-hidden="true">🛒</div>
            <h3>Giỏ hàng đang trống</h3>
            <p>Hãy khám phá và chọn sản phẩm bạn yêu thích.</p>
            <button
              className="cart-continue-btn"
              type="button"
              onClick={onContinueShopping}
              tabIndex={isOpen ? 0 : -1}
            >
              Tiếp tục mua sắm
            </button>
            <Link
              className="cart-continue-btn cart-view-page-link"
              to="/cart"
              onClick={onClose}
              tabIndex={isOpen ? 0 : -1}
            >
              Xem giỏ hàng
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-scroll">
              <div className="cart-list">
                {items.map((item) => (
                  <article className="cart-item" key={item.product.id}>
                    <img src={item.product.image} alt={item.product.name} />

                    <div className="cart-item-info">
                      <h3>{item.product.name}</h3>
                      <p className="cart-unit-price">
                        {formatPrice(item.product.price)}
                      </p>
                      <div className="cart-item-controls">
                        <div className="quantity-control">
                          <button
                            type="button"
                            aria-label={`Giảm số lượng ${item.product.name}`}
                            onClick={() =>
                              changeQuantity(
                                item.product.id,
                                item.quantity - 1,
                              )
                            }
                          >
                            −
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Tăng số lượng ${item.product.name}`}
                            disabled={item.quantity >= item.product.stock}
                            onClick={() =>
                              changeQuantity(
                                item.product.id,
                                item.quantity + 1,
                              )
                            }
                          >
                            +
                          </button>
                        </div>
                        <div className="cart-item-action">
                          <strong>
                            {formatPrice(item.product.price * item.quantity)}
                          </strong>
                          <button
                            className="remove-btn"
                            type="button"
                            onClick={() => remove(item.product.id)}
                          >
                            Xóa
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <footer className="cart-drawer-footer">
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
                onClick={onCheckout}
                tabIndex={isOpen ? 0 : -1}
              >
                Tiến hành thanh toán
              </button>
              <button
                className="cart-continue-btn cart-continue-secondary"
                type="button"
                onClick={onContinueShopping}
                tabIndex={isOpen ? 0 : -1}
              >
                Tiếp tục mua sắm
              </button>
              <Link
                className="cart-continue-btn cart-continue-secondary cart-view-page-link"
                to="/cart"
                onClick={onClose}
                tabIndex={isOpen ? 0 : -1}
              >
                Xem giỏ hàng
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
