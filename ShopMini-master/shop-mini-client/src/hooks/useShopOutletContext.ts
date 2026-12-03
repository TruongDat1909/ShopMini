import { useOutletContext } from "react-router";

import type { CartItem } from "../components/Cart";
import type { Product } from "../data/products";

export type ShopOutletContext = {
  cartItems: CartItem[];
  cartCount: number;
  checkoutError: string | null;
  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  goHome: () => void;
  startCheckout: () => void;
};

export function useShopOutletContext(): ShopOutletContext {
  return useOutletContext<ShopOutletContext>();
}
