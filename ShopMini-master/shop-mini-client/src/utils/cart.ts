import type { Product } from "../data/products";

export type CartItem = {
  product: Product;
  quantity: number;
};

export function addToCart(
  cart: CartItem[],
  product: Product,
  quantity = 1,
): CartItem[] {
  if (!Number.isInteger(quantity) || quantity < 1 || product.stock < 1) {
    return cart;
  }

  const existing = cart.find((item) => item.product.id === product.id);
  const currentQuantity = existing?.quantity ?? 0;
  if (quantity > product.stock - currentQuantity) {
    return cart;
  }

  if (existing) {
    return cart.map((item) =>
      item.product.id === product.id
        ? { ...item, quantity: item.quantity + quantity }
        : item,
    );
  }
  return [...cart, { product, quantity }];
}

export function removeFromCart(
  cart: CartItem[],
  productId: number,
): CartItem[] {
  return cart.filter((item) => item.product.id !== productId);
}

export function updateQuantity(
  cart: CartItem[],
  productId: number,
  quantity: number,
): CartItem[] {
  if (!Number.isInteger(quantity) || quantity < 0) return cart;
  if (quantity === 0) return removeFromCart(cart, productId);

  const existing = cart.find((item) => item.product.id === productId);
  if (!existing) return cart;

  const safeQuantity = Math.min(quantity, existing.product.stock);
  if (safeQuantity === 0) return removeFromCart(cart, productId);

  return cart.map((item) =>
    item.product.id === productId
      ? { ...item, quantity: safeQuantity }
      : item,
  );
}

export function countItems(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

export function calcTotal(cart: CartItem[]): number {
  return cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
}
