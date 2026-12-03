import { useState } from "react";

import { formatPrice } from "../utils/format";
import { ORDER_STATUSES } from "../utils/orders";
import type { Order, OrderStatus } from "../utils/orders";

type Props = {
  orders: Order[];
  storageError: string | null;
  onCancelOrder: (orderId: string) => Order;
  onReorderOrder: (order: Order) => string | Promise<string>;
};

type StatusClass =
  | "pending"
  | "confirmed"
  | "packing"
  | "shipping"
  | "delivered"
  | "cancelled";

const STATUS_CLASSES: Record<OrderStatus, StatusClass> = {
  "Chờ xác nhận": "pending",
  "Đã xác nhận": "confirmed",
  "Đang đóng gói": "packing",
  "Đang giao hàng": "shipping",
  "Giao hàng thành công": "delivered",
  "Đã hủy": "cancelled",
};

function formatOrderDate(value: string): string {
  return new Date(value).toLocaleString("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getPaymentMethodLabel(order: Order): string {
  switch (order.paymentMethod) {
    case "cod":
      return "Thanh toán khi nhận hàng (COD)";
    case "bank-transfer":
      return "Chuyển khoản ngân hàng";
    case "qr":
      return "Thanh toán qua mã QR (mô phỏng)";
  }
}

function getShippingMethodLabel(order: Order): string {
  return order.shippingMethod === "standard"
    ? "Giao hàng tiêu chuẩn"
    : "Giao hàng nhanh";
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Không thể cập nhật đơn hàng. Vui lòng thử lại.";
}

function isOrderStatus(value: string): value is OrderStatus {
  return ORDER_STATUSES.some((status) => status === value);
}

export default function OrderHistory({
  orders,
  storageError,
  onCancelOrder,
  onReorderOrder,
}: Props) {
  const [searchKeyword, setSearchKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [actionNotice, setActionNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [isReordering, setIsReordering] = useState(false);

  const normalizedKeyword = searchKeyword.trim().toLowerCase();
  const visibleOrders = [...orders]
    .filter(
      (order) =>
        order.id.toLowerCase().includes(normalizedKeyword) &&
        (statusFilter === "all" || order.status === statusFilter),
    )
    .sort(
      (firstOrder, secondOrder) =>
        Date.parse(secondOrder.createdAt) - Date.parse(firstOrder.createdAt),
    );

  const handleCancelOrder = (order: Order) => {
    setActionNotice("");
    setActionError("");

    if (!window.confirm(`Bạn có chắc muốn hủy đơn hàng ${order.id}?`)) {
      return;
    }

    try {
      onCancelOrder(order.id);
      setActionNotice(`Đã hủy đơn hàng ${order.id}.`);
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  };

  const handleReorder = async (order: Order) => {
    if (isReordering) {
      return;
    }

    setActionNotice("");
    setActionError("");
    setIsReordering(true);
    try {
      setActionNotice(await onReorderOrder(order));
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setIsReordering(false);
    }
  };

  return (
    <section className="container order-history-page">
      <h1 className="section-title">Đơn hàng của tôi</h1>

      {storageError && (
        <p className="order-history-message order-history-error" role="alert">
          {storageError}
        </p>
      )}
      {actionError && (
        <p className="order-history-message order-history-error" role="alert">
          {actionError}
        </p>
      )}
      {actionNotice && (
        <p className="order-history-message order-history-notice" role="status">
          {actionNotice}
        </p>
      )}

      {orders.length > 0 && (
        <section className="order-history-filters" aria-label="Lọc đơn hàng">
          <div className="product-filter-field">
            <label htmlFor="order-search">Tìm theo mã đơn hàng</label>
            <input
              id="order-search"
              type="search"
              value={searchKeyword}
              placeholder="Nhập mã đơn hàng..."
              onChange={(event) => setSearchKeyword(event.target.value)}
            />
          </div>
          <div className="product-filter-field">
            <label htmlFor="order-status-filter">Trạng thái đơn hàng</label>
            <select
              id="order-status-filter"
              value={statusFilter}
              onChange={(event) => {
                const value = event.target.value;
                if (value === "all" || isOrderStatus(value)) {
                  setStatusFilter(value);
                }
              }}
            >
              <option value="all">Tất cả trạng thái</option>
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </section>
      )}

      {orders.length === 0 && !storageError ? (
        <section className="order-history-empty">
          <h2>Bạn chưa có đơn hàng nào</h2>
          <p>Các đơn hàng đã đặt sẽ được lưu và hiển thị tại đây.</p>
        </section>
      ) : visibleOrders.length === 0 && !storageError ? (
        <p className="order-history-empty-result" role="status">
          Không tìm thấy đơn hàng phù hợp.
        </p>
      ) : (
        <div className="order-history-list">
          {visibleOrders.map((order) => {
            const totalQuantity = order.items.reduce(
              (total, item) => total + item.quantity,
              0,
            );

            return (
              <article className="order-history-card" key={order.id}>
                <div className="order-history-card-heading">
                  <div>
                    <span className="order-history-label">Mã đơn hàng</span>
                    <h2>{order.id}</h2>
                  </div>
                  <span
                    className={`order-status order-status-${STATUS_CLASSES[order.status]}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="order-history-overview">
                  <div>
                    <span className="order-history-label">Ngày đặt</span>
                    <strong>{formatOrderDate(order.createdAt)}</strong>
                  </div>
                  <div>
                    <span className="order-history-label">Sản phẩm</span>
                    <strong>
                      {totalQuantity} sản phẩm ·{" "}
                      {order.items.map((item) => item.name).join(", ")}
                    </strong>
                  </div>
                  <div>
                    <span className="order-history-label">Tổng tiền</span>
                    <strong className="order-history-total">
                      {formatPrice(order.total)}
                    </strong>
                  </div>
                </div>

                <details className="order-history-details">
                  <summary>Chi tiết đơn hàng</summary>
                  <div className="order-recipient">
                    <h3>Thông tin người nhận</h3>
                    <p>
                      <strong>{order.customer.fullName}</strong>
                    </p>
                    <p>{order.customer.phone}</p>
                    <p>{order.customer.email}</p>
                    <p>
                      {[
                        order.customer.address,
                        order.customer.ward,
                        order.customer.city,
                      ].join(", ")}
                    </p>
                    {order.customer.note && (
                      <p>Ghi chú: {order.customer.note}</p>
                    )}
                  </div>

                  <h3 className="order-history-products-title">
                    Sản phẩm đã đặt
                  </h3>
                  <div className="order-history-products">
                    {order.items.map((item) => (
                      <div
                        className="order-history-product"
                        key={item.productId}
                      >
                        <img src={item.image} alt={item.name} />
                        <div>
                          <strong>{item.name}</strong>
                          <span>
                            {formatPrice(item.unitPrice)} × {item.quantity}
                          </span>
                        </div>
                        <strong>{formatPrice(item.lineTotal)}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="order-history-info-grid">
                    <div>
                      <span className="order-history-label">
                        Phương thức giao hàng
                      </span>
                      <strong>{getShippingMethodLabel(order)}</strong>
                    </div>
                    <div>
                      <span className="order-history-label">
                        Phương thức thanh toán
                      </span>
                      <strong>{getPaymentMethodLabel(order)}</strong>
                    </div>
                    <div>
                      <span className="order-history-label">
                        Trạng thái thanh toán
                      </span>
                      <strong>{order.paymentStatus}</strong>
                    </div>
                  </div>

                  <div className="order-history-amounts">
                    <div>
                      <span>Tiền hàng</span>
                      <strong>{formatPrice(order.subtotal)}</strong>
                    </div>
                    <div>
                      <span>Phí vận chuyển</span>
                      <strong>
                        {order.shippingFee === 0
                          ? "Miễn phí"
                          : formatPrice(order.shippingFee)}
                      </strong>
                    </div>
                    <div className="order-history-grand-total">
                      <span>Tổng thanh toán</span>
                      <strong>{formatPrice(order.total)}</strong>
                    </div>
                  </div>
                </details>

                <div className="order-history-actions">
                  {order.status === "Chờ xác nhận" && (
                    <button
                      className="order-cancel-button"
                      type="button"
                      onClick={() => handleCancelOrder(order)}
                    >
                      Hủy đơn hàng
                    </button>
                  )}
                  <button
                    className="btn order-reorder-button"
                    type="button"
                    disabled={isReordering}
                    onClick={() => void handleReorder(order)}
                  >
                    Mua lại sản phẩm
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
