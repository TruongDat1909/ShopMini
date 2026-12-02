
import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";

export type CartItem = {
  product: Product;
  quantity: number;
};

type Props = {
  items: CartItem[];
  onUpdateQuantity: (id: number, quantity: number) => void;
  onRemove: (id: number) => void;
  onClear: () => void;
  onContinueShopping: () => void;
  canCheckout: boolean;
  checkoutError: string | null;
  onCheckout: () => void;
};

export default function Cart({
  items,
  onUpdateQuantity,
  onRemove,
  onClear,
  onContinueShopping,
  canCheckout,
  checkoutError,
  onCheckout,
}: Props) {
  const totalPrice = items.reduce(
    (total, item) =>
      total + item.product.price * item.quantity,
    0
  );
  const totalQuantity = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <main className="container cart-page">
      <div className="cart-heading">
        <h2 className="section-title">Giỏ hàng của bạn</h2>
        {items.length > 0 && (
          <button className="cart-clear-btn" type="button" onClick={onClear}>
            Xóa toàn bộ giỏ hàng
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="cart-empty">
          <h3>Giỏ hàng đang trống!</h3>
          <p>Hãy chọn sản phẩm bạn yêu thích.</p>

          <button className="btn" onClick={onContinueShopping}>
            Tiếp tục mua hàng
          </button>
        </div>
      ) : (
        <>
          <div className="cart-list">
            {items.map((item) => (
              <div className="cart-item" key={item.product.id}>
                <img
                  src={item.product.image}
                  alt={item.product.name}
                />

                <div className="cart-item-info">
                  <h3>{item.product.name}</h3>

                  <p className="product-price">
                    {formatPrice(item.product.price)}
                  </p>

                  <div className="quantity-control">
                    <button
                      type="button"
                      aria-label={`Giảm số lượng ${item.product.name}`}
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        onUpdateQuantity(
                          item.product.id,
                          item.quantity - 1
                        )
                      }
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      aria-label={`Tăng số lượng ${item.product.name}`}
                      disabled={item.quantity >= item.product.stock}
                      onClick={() =>
                        onUpdateQuantity(
                          item.product.id,
                          item.quantity + 1
                        )
                      }
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="cart-item-action">
                  <strong>
                    {formatPrice(item.product.price * item.quantity)}
                  </strong>

                  <button
                    className="remove-btn"
                    type="button"
                    onClick={() => onRemove(item.product.id)}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h3>Tóm tắt đơn hàng</h3>

            <div className="cart-summary-row">
              <span>Tổng số lượng sản phẩm</span>
              <strong>{totalQuantity}</strong>
            </div>

            <div className="cart-summary-row cart-summary-total">
              <span>Tổng tiền giỏ hàng</span>
              <strong className="total-price">{formatPrice(totalPrice)}</strong>
            </div>

            {checkoutError && (
              <p className="cart-checkout-error" role="alert">
                {checkoutError}
              </p>
            )}
            <button
              className="btn"
              type="button"
              disabled={!canCheckout}
              onClick={onCheckout}
            >
              Tiến hành đặt hàng
            </button>
          </div>
        </>
      )}
    </main>
  );
}
