import {
  createContext,
  useCallback,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";

import type { Product } from "../data/products";
import { products } from "../data/products";
import {
  addToCart,
  calcTotal,
  countItems,
  removeFromCart,
  updateQuantity,
} from "../utils/cart";
import type { CartItem } from "../utils/cart";

const CART_STORAGE_KEY = "shopmini-cart";

export type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  add: (product: Product, quantity?: number) => void;
  changeQuantity: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
};

// eslint-disable-next-line react-refresh/only-export-components -- Export the context for useCart.
export const CartContext = createContext<CartContextValue | null>(null);

function isStoredCartItem(value: unknown): value is {
  productId: number;
  quantity: number;
} {
  return (
    typeof value === "object" &&
    value !== null &&
    "productId" in value &&
    typeof value.productId === "number" &&
    Number.isInteger(value.productId) &&
    "quantity" in value &&
    typeof value.quantity === "number" &&
    Number.isInteger(value.quantity)
  );
}

function loadCart(): CartItem[] {
  try {
    const storedValue = window.localStorage.getItem(CART_STORAGE_KEY);
    if (storedValue === null) {
      return [];
    }

    const parsedValue: unknown = JSON.parse(storedValue);
    if (!Array.isArray(parsedValue)) {
      console.warn("Bỏ qua giỏ hàng đã lưu vì dữ liệu không phải danh sách.");
      return [];
    }

    let cart: CartItem[] = [];
    for (const entry of parsedValue) {
      if (!isStoredCartItem(entry)) {
        console.warn("Bỏ qua sản phẩm có dữ liệu giỏ hàng không hợp lệ.");
        continue;
      }

      const product = products.find((item) => item.id === entry.productId);
      if (!product || entry.quantity < 1 || entry.quantity > product.stock) {
        console.warn("Bỏ qua sản phẩm giỏ hàng không hợp lệ hoặc vượt tồn kho.");
        continue;
      }

      const nextCart = addToCart(cart, product, entry.quantity);
      if (nextCart === cart) {
        console.warn("Bỏ qua số lượng trùng vượt quá tồn kho.");
        continue;
      }
      cart = nextCart;
    }

    return cart;
  } catch (error) {
    console.error("Không thể đọc giỏ hàng đã lưu.", error);
    return [];
  }
}

type CartProviderProps = {
  children: ReactNode;
};

export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  useEffect(() => {
    const storedItems = items.map(({ product, quantity }) => ({
      productId: product.id,
      quantity,
    }));

    try {
      window.localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(storedItems),
      );
    } catch (error) {
      console.error("Không thể lưu giỏ hàng.", error);
    }
  }, [items]);

  const add = useCallback((product: Product, quantity = 1) => {
    setItems((previousItems) => addToCart(previousItems, product, quantity));
  }, []);

  const changeQuantity = useCallback(
    (productId: number, quantity: number) => {
      setItems((previousItems) =>
        updateQuantity(previousItems, productId, quantity),
      );
    },
    [],
  );

  const remove = useCallback((productId: number) => {
    setItems((previousItems) => removeFromCart(previousItems, productId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value: CartContextValue = {
    items,
    count: countItems(items),
    total: calcTotal(items),
    add,
    changeQuantity,
    remove,
    clear,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
