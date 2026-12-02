import type { Product } from "../data/products";
import { products } from "../data/products";

export type ShippingMethod = "standard" | "express";
export type PaymentMethod = "cod" | "bank-transfer" | "qr";
export const ORDER_STATUSES = [
  "Chờ xác nhận",
  "Đã xác nhận",
  "Đang đóng gói",
  "Đang giao hàng",
  "Giao hàng thành công",
  "Đã hủy",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type CustomerDetails = {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  ward: string;
  address: string;
  note: string;
};

export type Order = {
  id: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: "Chưa xác nhận";
  customer: CustomerDetails;
  items: {
    productId: number;
    name: string;
    image: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
  subtotal: number;
  shippingMethod: ShippingMethod;
  shippingFee: number;
  paymentMethod: PaymentMethod;
  total: number;
};

const ORDER_STORAGE_KEY = "shopmini-orders";
const STANDARD_SHIPPING_FEE = 30000;
const EXPRESS_SHIPPING_FEE = 50000;
const FREE_SHIPPING_THRESHOLD = 500000;

type CartLine = {
  product: Product;
  quantity: number;
};

export function getCartValidationError(items: readonly CartLine[]): string | null {
  if (items.length === 0) {
    return "Giỏ hàng đang trống. Vui lòng thêm sản phẩm trước khi đặt hàng.";
  }

  const productIds = new Set<number>();
  for (const item of items) {
    const product = products.find((candidate) => candidate.id === item.product.id);
    if (!product || productIds.has(item.product.id)) {
      return "Giỏ hàng có sản phẩm không hợp lệ. Vui lòng kiểm tra lại giỏ hàng.";
    }

    if (
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > product.stock
    ) {
      return `Số lượng ${product.name} không hợp lệ hoặc đã vượt quá tồn kho.`;
    }

    productIds.add(item.product.id);
  }

  return null;
}

export function calculateShippingFee(
  subtotal: number,
  method: ShippingMethod,
): number {
  if (method === "standard" && subtotal >= FREE_SHIPPING_THRESHOLD) {
    return 0;
  }

  return method === "express" ? EXPRESS_SHIPPING_FEE : STANDARD_SHIPPING_FEE;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isShippingMethod(value: unknown): value is ShippingMethod {
  return value === "standard" || value === "express";
}

function isPaymentMethod(value: unknown): value is PaymentMethod {
  return value === "cod" || value === "bank-transfer" || value === "qr";
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return ORDER_STATUSES.some((status) => status === value);
}

function isCustomerDetails(value: unknown): value is CustomerDetails {
  return (
    isRecord(value) &&
    typeof value.fullName === "string" &&
    typeof value.phone === "string" &&
    typeof value.email === "string" &&
    typeof value.city === "string" &&
    typeof value.ward === "string" &&
    typeof value.address === "string" &&
    typeof value.note === "string"
  );
}

function isOrderItem(value: unknown): value is Order["items"][number] {
  return (
    isRecord(value) &&
    typeof value.productId === "number" &&
    typeof value.name === "string" &&
    typeof value.image === "string" &&
    typeof value.unitPrice === "number" &&
    Number.isFinite(value.unitPrice) &&
    typeof value.quantity === "number" &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0 &&
    typeof value.lineTotal === "number" &&
    Number.isFinite(value.lineTotal)
  );
}

function isOrder(value: unknown): value is Order {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.createdAt === "string" &&
    Number.isFinite(Date.parse(value.createdAt)) &&
    isOrderStatus(value.status) &&
    value.paymentStatus === "Chưa xác nhận" &&
    isCustomerDetails(value.customer) &&
    Array.isArray(value.items) &&
    value.items.length > 0 &&
    value.items.every(isOrderItem) &&
    typeof value.subtotal === "number" &&
    Number.isFinite(value.subtotal) &&
    isShippingMethod(value.shippingMethod) &&
    typeof value.shippingFee === "number" &&
    Number.isFinite(value.shippingFee) &&
    isPaymentMethod(value.paymentMethod) &&
    typeof value.total === "number" &&
    Number.isFinite(value.total)
  );
}

export function getStoredOrders(): Order[] {
  let storedValue: string | null;
  try {
    storedValue = window.localStorage.getItem(ORDER_STORAGE_KEY);
  } catch {
    throw new Error("Không thể truy cập lịch sử đơn hàng đã lưu.");
  }

  if (storedValue === null) {
    return [];
  }

  let parsedValue: unknown;
  try {
    parsedValue = JSON.parse(storedValue);
  } catch {
    throw new Error("Dữ liệu lịch sử đơn hàng bị lỗi, không thể hiển thị.");
  }

  if (!Array.isArray(parsedValue)) {
    throw new Error("Dữ liệu lịch sử đơn hàng không hợp lệ, không thể hiển thị.");
  }

  const orders: Order[] = [];
  for (const entry of parsedValue) {
    if (!isOrder(entry)) {
      throw new Error("Một đơn hàng đã lưu không hợp lệ, không thể hiển thị lịch sử.");
    }

    orders.push(entry);
  }

  return orders;
}

function saveOrders(orders: Order[], errorMessage: string): void {
  try {
    window.localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    throw new Error(errorMessage);
  }
}

function createUniqueOrderId(existingIds: ReadonlySet<string>): string {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const randomPart =
      typeof window.crypto.randomUUID === "function"
        ? window.crypto.randomUUID().slice(0, 8)
        : Math.random().toString(36).slice(2, 10);
    const orderId = `DH-${Date.now()}-${randomPart}`.toUpperCase();
    if (!existingIds.has(orderId)) {
      return orderId;
    }
  }

  throw new Error("Không thể tạo mã đơn hàng duy nhất. Vui lòng thử lại.");
}

export function createAndSaveOrder(
  items: readonly CartLine[],
  customer: CustomerDetails,
  shippingMethod: ShippingMethod,
  paymentMethod: PaymentMethod,
): Order {
  const cartError = getCartValidationError(items);
  if (cartError) {
    throw new Error(cartError);
  }

  const orderItems = items.map(({ product, quantity }) => {
    const currentProduct = products.find((item) => item.id === product.id);
    if (!currentProduct) {
      throw new Error("Không tìm thấy sản phẩm trong danh mục hiện tại.");
    }

    return {
      productId: currentProduct.id,
      name: currentProduct.name,
      image: currentProduct.image,
      unitPrice: currentProduct.price,
      quantity,
      lineTotal: currentProduct.price * quantity,
    };
  });
  const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const shippingFee = calculateShippingFee(subtotal, shippingMethod);
  const existingOrders = getStoredOrders();
  const order: Order = {
    id: createUniqueOrderId(
      new Set(existingOrders.map((existingOrder) => existingOrder.id)),
    ),
    createdAt: new Date().toISOString(),
    status: "Chờ xác nhận",
    paymentStatus: "Chưa xác nhận",
    customer,
    items: orderItems,
    subtotal,
    shippingMethod,
    shippingFee,
    paymentMethod,
    total: subtotal + shippingFee,
  };

  saveOrders(
    [...existingOrders, order],
    "Không thể lưu đơn hàng. Vui lòng kiểm tra dung lượng trình duyệt và thử lại.",
  );

  return order;
}

export function cancelStoredOrder(orderId: string): Order {
  const orders = getStoredOrders();
  const order = orders.find((existingOrder) => existingOrder.id === orderId);
  if (!order) {
    throw new Error("Không tìm thấy đơn hàng cần hủy.");
  }
  if (order.status !== "Chờ xác nhận") {
    throw new Error("Chỉ có thể hủy đơn hàng đang chờ xác nhận.");
  }

  const cancelledOrder: Order = { ...order, status: "Đã hủy" };
  saveOrders(
    orders.map((existingOrder) =>
      existingOrder.id === orderId ? cancelledOrder : existingOrder,
    ),
    "Không thể cập nhật trạng thái đơn hàng. Vui lòng thử lại.",
  );
  return cancelledOrder;
}
