import type { Product } from "../data/products";
import { products } from "../data/products";

export type ShippingMethod = "standard" | "express";
export type PaymentMethod = "cod" | "bank-transfer" | "qr";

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
  status: "Chờ xác nhận";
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

function isStoredOrder(value: unknown): value is { id: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string"
  );
}

function readExistingOrders(): { entries: unknown[]; ids: Set<string> } {
  let storedValue: string | null;
  try {
    storedValue = window.localStorage.getItem(ORDER_STORAGE_KEY);
  } catch {
    throw new Error("Không thể truy cập dữ liệu đơn hàng đã lưu.");
  }

  if (storedValue === null) {
    return { entries: [], ids: new Set<string>() };
  }

  let parsedValue: unknown;
  try {
    parsedValue = JSON.parse(storedValue);
  } catch {
    throw new Error("Dữ liệu đơn hàng đã lưu bị lỗi, không thể tạo đơn mới.");
  }

  if (!Array.isArray(parsedValue)) {
    throw new Error("Dữ liệu đơn hàng đã lưu không hợp lệ, không thể tạo đơn mới.");
  }

  const ids = new Set<string>();
  for (const entry of parsedValue) {
    if (!isStoredOrder(entry)) {
      throw new Error("Dữ liệu đơn hàng đã lưu không hợp lệ, không thể tạo đơn mới.");
    }

    ids.add(entry.id);
  }

  return { entries: parsedValue, ids };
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
  const existingOrders = readExistingOrders();
  const order: Order = {
    id: createUniqueOrderId(existingOrders.ids),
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

  try {
    window.localStorage.setItem(
      ORDER_STORAGE_KEY,
      JSON.stringify([...existingOrders.entries, order]),
    );
  } catch {
    throw new Error("Không thể lưu đơn hàng. Vui lòng kiểm tra dung lượng trình duyệt và thử lại.");
  }

  return order;
}
