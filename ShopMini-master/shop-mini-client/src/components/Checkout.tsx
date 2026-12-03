import { useRef, useState } from "react";
import type { FormEvent } from "react";

import type { CartItem } from "./Cart";
import { formatPrice } from "../utils/format";
import {
  calculateShippingFee,
  createAndSaveOrder,
  getCartValidationError,
} from "../utils/orders";
import type {
  CustomerDetails,
  Order,
  PaymentMethod,
  ShippingMethod,
} from "../utils/orders";

type Props = {
  items: CartItem[];
  onBackToCart: () => void;
  onOrderSaved: (order: Order) => void;
  onContinueShopping: () => void;
};

type CustomerField = keyof CustomerDetails;
type CustomerErrors = Partial<Record<CustomerField, string>>;

const INITIAL_CUSTOMER: CustomerDetails = {
  fullName: "",
  phone: "",
  email: "",
  city: "",
  ward: "",
  address: "",
  note: "",
};

const CUSTOMER_FIELDS: {
  name: Exclude<CustomerField, "note">;
  label: string;
  type: "text" | "tel" | "email";
  placeholder: string;
  autocomplete: string;
}[] = [
  {
    name: "fullName",
    label: "Họ và tên",
    type: "text",
    placeholder: "Nguyễn Văn An",
    autocomplete: "name",
  },
  {
    name: "phone",
    label: "Số điện thoại",
    type: "tel",
    placeholder: "0912 345 678",
    autocomplete: "tel",
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    placeholder: "ban@example.com",
    autocomplete: "email",
  },
  {
    name: "city",
    label: "Tỉnh/thành phố",
    type: "text",
    placeholder: "Nhập tỉnh/thành phố",
    autocomplete: "address-level1",
  },
  {
    name: "ward",
    label: "Phường/xã",
    type: "text",
    placeholder: "Nhập phường/xã",
    autocomplete: "address-level3",
  },
  {
    name: "address",
    label: "Địa chỉ nhận hàng cụ thể",
    type: "text",
    placeholder: "Số nhà, tên đường, tòa nhà...",
    autocomplete: "street-address",
  },
];

function validateCustomer(customer: CustomerDetails): CustomerErrors {
  const errors: CustomerErrors = {};
  const requiredFields: {
    name: Exclude<CustomerField, "note">;
    label: string;
  }[] = [
    { name: "fullName", label: "Họ và tên" },
    { name: "phone", label: "Số điện thoại" },
    { name: "email", label: "Email" },
    { name: "city", label: "Tỉnh/thành phố" },
    { name: "ward", label: "Phường/xã" },
    { name: "address", label: "Địa chỉ nhận hàng cụ thể" },
  ];

  for (const field of requiredFields) {
    if (!customer[field.name].trim()) {
      errors[field.name] = `Vui lòng nhập ${field.label.toLocaleLowerCase("vi-VN")}.`;
    }
  }

  if (customer.phone.trim()) {
    const normalizedPhone = customer.phone.replace(/[\s().-]/g, "");
    if (!/^(?:\+84|0)\d{9}$/.test(normalizedPhone)) {
      errors.phone = "Số điện thoại không hợp lệ. Vui lòng nhập số gồm 10 chữ số.";
    }
  }

  if (
    customer.email.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())
  ) {
    errors.email = "Email không hợp lệ. Vui lòng kiểm tra lại địa chỉ email.";
  }

  return errors;
}

function getPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case "cod":
      return "Thanh toán khi nhận hàng (COD)";
    case "bank-transfer":
      return "Chuyển khoản ngân hàng";
    case "qr":
      return "Thanh toán qua mã QR (mô phỏng)";
  }
}

export default function Checkout({
  items,
  onBackToCart,
  onOrderSaved,
  onContinueShopping,
}: Props) {
  const [customer, setCustomer] = useState<CustomerDetails>(INITIAL_CUSTOMER);
  const [errors, setErrors] = useState<CustomerErrors>({});
  const [formError, setFormError] = useState("");
  const [shippingMethod, setShippingMethod] =
    useState<ShippingMethod>("standard");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cod");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedOrder, setSavedOrder] = useState<Order | null>(null);
  const submissionLock = useRef(false);

  const subtotal = items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  );
  const shippingFee = calculateShippingFee(subtotal, shippingMethod);
  const cartError = getCartValidationError(items);

  const handleCustomerChange = (field: CustomerField, value: string) => {
    setCustomer((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
    setFormError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submissionLock.current || savedOrder) {
      return;
    }

    const nextErrors = validateCustomer(customer);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFormError("Vui lòng kiểm tra và bổ sung các thông tin còn thiếu.");
      return;
    }

    const currentCartError = getCartValidationError(items);
    if (currentCartError) {
      setFormError(currentCartError);
      return;
    }

    submissionLock.current = true;
    setIsSubmitting(true);
    try {
      const normalizedCustomer: CustomerDetails = {
        ...customer,
        fullName: customer.fullName.trim(),
        phone: customer.phone.trim(),
        email: customer.email.trim(),
        city: customer.city.trim(),
        ward: customer.ward.trim(),
        address: customer.address.trim(),
        note: customer.note.trim(),
      };
      const order = createAndSaveOrder(
        items,
        normalizedCustomer,
        shippingMethod,
        paymentMethod,
      );
      onOrderSaved(order);
      setSavedOrder(order);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Đã xảy ra lỗi khi lưu đơn hàng. Vui lòng thử lại.",
      );
      submissionLock.current = false;
    } finally {
      setIsSubmitting(false);
    }
  };

  if (savedOrder) {
    return (
      <section className="container checkout-page">
        <section className="checkout-success" aria-live="polite">
          <div className="checkout-success-icon" aria-hidden="true">
            ✓
          </div>
          <p className="checkout-eyebrow">ĐẠT STORE</p>
          <h1>Đặt hàng thành công!</h1>
          <p>
            Cảm ơn {savedOrder.customer.fullName}. Đơn hàng của bạn đang chờ
            xác nhận.
          </p>
          <div className="checkout-success-details">
            <span>Mã đơn hàng</span>
            <strong>{savedOrder.id}</strong>
            <span>Trạng thái</span>
            <strong>{savedOrder.status}</strong>
            <span>Tổng thanh toán</span>
            <strong className="checkout-total">{formatPrice(savedOrder.total)}</strong>
          </div>
          {savedOrder.paymentMethod !== "cod" && (
            <p className="checkout-payment-reminder">
              {getPaymentMethodLabel(savedOrder.paymentMethod)} chưa được xác
              nhận. Đơn hàng không được đánh dấu đã thanh toán.
            </p>
          )}
          <button
            className="btn checkout-submit"
            type="button"
            onClick={onContinueShopping}
          >
            Tiếp tục mua sắm
          </button>
        </section>
      </section>
    );
  }

  return (
    <section className="container checkout-page">
      <button
        className="detail-back checkout-back"
        type="button"
        onClick={onBackToCart}
      >
        ← Quay lại giỏ hàng
      </button>
      <h1 className="section-title checkout-title">Thông tin đặt hàng</h1>

      {cartError && (
        <p className="checkout-form-error" role="alert">
          {cartError}
        </p>
      )}

      <form className="checkout-layout" onSubmit={handleSubmit} noValidate>
        <div className="checkout-main">
          <section className="checkout-panel">
            <h2>Thông tin khách hàng</h2>
            <div className="checkout-fields">
              {CUSTOMER_FIELDS.map((field) => (
                <div
                  className={`checkout-field${field.name === "address" ? " checkout-field-wide" : ""}`}
                  key={field.name}
                >
                  <label htmlFor={`checkout-${field.name}`}>
                    {field.label} <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id={`checkout-${field.name}`}
                    type={field.type}
                    autoComplete={field.autocomplete}
                    value={customer[field.name]}
                    placeholder={field.placeholder}
                    aria-invalid={Boolean(errors[field.name])}
                    aria-describedby={
                      errors[field.name]
                        ? `checkout-${field.name}-error`
                        : undefined
                    }
                    onChange={(event) =>
                      handleCustomerChange(field.name, event.target.value)
                    }
                  />
                  {errors[field.name] && (
                    <span
                      className="checkout-field-error"
                      id={`checkout-${field.name}-error`}
                    >
                      {errors[field.name]}
                    </span>
                  )}
                </div>
              ))}
              <div className="checkout-field checkout-field-wide">
                <label htmlFor="checkout-note">Ghi chú đơn hàng</label>
                <textarea
                  id="checkout-note"
                  rows={3}
                  value={customer.note}
                  placeholder="Ghi chú thêm cho đơn hàng (không bắt buộc)"
                  onChange={(event) =>
                    handleCustomerChange("note", event.target.value)
                  }
                />
              </div>
            </div>
          </section>

          <section className="checkout-panel">
            <h2>Phương thức giao hàng</h2>
            <div className="checkout-choice-list">
              <label className="checkout-choice">
                <input
                  type="radio"
                  name="shipping-method"
                  checked={shippingMethod === "standard"}
                  onChange={() => setShippingMethod("standard")}
                />
                <span className="checkout-choice-copy">
                  <strong>Giao hàng tiêu chuẩn</strong>
                  <small>
                    {subtotal >= 500000
                      ? "Miễn phí cho đơn hàng từ 500.000 đ"
                      : "Dự kiến giao trong 3–5 ngày"}
                  </small>
                </span>
                <strong>
                  {subtotal >= 500000 ? "Miễn phí" : formatPrice(30000)}
                </strong>
              </label>
              <label className="checkout-choice">
                <input
                  type="radio"
                  name="shipping-method"
                  checked={shippingMethod === "express"}
                  onChange={() => setShippingMethod("express")}
                />
                <span className="checkout-choice-copy">
                  <strong>Giao hàng nhanh</strong>
                  <small>Dự kiến giao trong 1–2 ngày</small>
                </span>
                <strong>{formatPrice(50000)}</strong>
              </label>
            </div>
          </section>

          <section className="checkout-panel">
            <h2>Phương thức thanh toán</h2>
            <div className="checkout-choice-list">
              <label className="checkout-choice checkout-payment-choice">
                <input
                  type="radio"
                  name="payment-method"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                />
                <span className="checkout-choice-copy">
                  <strong>Thanh toán khi nhận hàng (COD)</strong>
                  <small>Thanh toán trực tiếp khi nhận đơn hàng</small>
                </span>
              </label>
              <label className="checkout-choice checkout-payment-choice">
                <input
                  type="radio"
                  name="payment-method"
                  checked={paymentMethod === "bank-transfer"}
                  onChange={() => setPaymentMethod("bank-transfer")}
                />
                <span className="checkout-choice-copy">
                  <strong>Chuyển khoản ngân hàng</strong>
                  <small>Chưa tích hợp giao dịch ngân hàng thực tế</small>
                </span>
              </label>
              <label className="checkout-choice checkout-payment-choice">
                <input
                  type="radio"
                  name="payment-method"
                  checked={paymentMethod === "qr"}
                  onChange={() => setPaymentMethod("qr")}
                />
                <span className="checkout-choice-copy">
                  <strong>Thanh toán qua mã QR</strong>
                  <small>Giao diện mã QR mô phỏng</small>
                </span>
              </label>
            </div>
            {paymentMethod === "bank-transfer" && (
              <p className="checkout-payment-notice">
                Chưa có API ngân hàng. Giao dịch chuyển khoản chưa được kiểm
                chứng và đơn hàng sẽ không được xác nhận đã thanh toán.
              </p>
            )}
            {paymentMethod === "qr" && (
              <div className="checkout-qr-notice">
                <div className="checkout-qr-code" aria-hidden="true">
                  <span>MÔ PHỎNG</span>
                </div>
                <p>
                  Đây chỉ là giao diện minh họa, không phải mã thanh toán thật.
                  Đơn hàng vẫn chờ xác nhận.
                </p>
              </div>
            )}
          </section>
        </div>

        <aside className="checkout-panel checkout-summary">
          <h2>Đơn hàng của bạn</h2>
          <div className="checkout-items">
            {items.map((item) => (
              <div className="checkout-item" key={item.product.id}>
                <img src={item.product.image} alt={item.product.name} />
                <div className="checkout-item-info">
                  <strong>{item.product.name}</strong>
                  <span>
                    {formatPrice(item.product.price)} × {item.quantity}
                  </span>
                </div>
                <strong className="checkout-line-total">
                  {formatPrice(item.product.price * item.quantity)}
                </strong>
              </div>
            ))}
          </div>
          <div className="checkout-summary-row">
            <span>Tổng tiền hàng</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>
          <div className="checkout-summary-row">
            <span>Phí vận chuyển</span>
            <strong>
              {shippingFee === 0 ? "Miễn phí" : formatPrice(shippingFee)}
            </strong>
          </div>
          <div className="checkout-summary-row checkout-grand-total">
            <span>Tổng thanh toán</span>
            <strong className="checkout-total">
              {formatPrice(subtotal + shippingFee)}
            </strong>
          </div>
          {formError && (
            <p className="checkout-form-error" role="alert">
              {formError}
            </p>
          )}
          <button
            className="btn checkout-submit"
            type="submit"
            disabled={isSubmitting || Boolean(cartError)}
          >
            {isSubmitting ? "Đang lưu đơn hàng..." : "Xác nhận đặt hàng"}
          </button>
          <p className="checkout-secure-note">
            Đơn hàng được lưu trên thiết bị này. Trạng thái ban đầu: Chờ xác
            nhận.
          </p>
        </aside>
      </form>
    </section>
  );
}
