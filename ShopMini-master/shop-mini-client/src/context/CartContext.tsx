import {
  createContext,
  useCallback,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";

import type { Product } from "../data/products";
import { getProducts } from "../services/productService";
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
  isInitialized: boolean;
  initializationError: string | null;
  add: (product: Product, quantity?: number) => void;
  changeQuantity: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
};

// eslint-disable-next-line react-refresh/only-export-components -- Export the context for useCart.
export const CartContext = createContext<CartContextValue | null>(null);

type StoredCartItem = {
  productId: number;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  isInitialized: boolean;
  initializationError: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseStoredCartItem(value: unknown): StoredCartItem | undefined {
  if (!isRecord(value) || typeof value.quantity !== "number") {
    return undefined;
  }

  const nestedProduct = isRecord(value.product) ? value.product : undefined;
  const productId =
    typeof value.productId === "number"
      ? value.productId
      : nestedProduct?.id;

  if (
    typeof productId !== "number" ||
    !Number.isInteger(productId) ||
    !Number.isInteger(value.quantity) ||
    value.quantity < 1
  ) {
    return undefined;
  }

  return { productId, quantity: value.quantity };
}

function restoreCart(
  storedValue: string | null,
  products: Product[],
): CartItem[] {
  if (storedValue === null) {
    return [];
  }

  let parsedValue: unknown;
  try {
    parsedValue = JSON.parse(storedValue);
  } catch (error) {
    console.error("Dữ liệu giỏ hàng đã lưu không phải JSON hợp lệ.", error);
    return [];
  }

  if (!Array.isArray(parsedValue)) {
    console.warn("Bỏ qua giỏ hàng đã lưu vì dữ liệu không phải danh sách.");
    return [];
  }

  const productsById = new Map(products.map((product) => [product.id, product]));
  let cart: CartItem[] = [];

  for (const entry of parsedValue) {
    const storedItem = parseStoredCartItem(entry);
    if (!storedItem) {
      console.warn("Bỏ qua sản phẩm có dữ liệu giỏ hàng không hợp lệ.");
      continue;
    }

    const product = productsById.get(storedItem.productId);
    if (!product) {
      console.warn("Bỏ qua sản phẩm giỏ hàng không còn trong danh mục.");
      continue;
    }

    const currentQuantity =
      cart.find((item) => item.product.id === product.id)?.quantity ?? 0;
    const quantityToRestore = Math.min(
      storedItem.quantity,
      product.stock - currentQuantity,
    );
    if (quantityToRestore < storedItem.quantity) {
      console.warn("Giảm số lượng đã lưu theo tồn kho hiện tại.");
    }
    if (quantityToRestore < 1) {
      continue;
    }

    const nextCart = addToCart(cart, product, quantityToRestore);
    if (nextCart === cart) {
      console.warn("Bỏ qua số lượng trùng vượt quá tồn kho.");
      continue;
    }
    cart = nextCart;
  }

  return cart;
}

function mergePendingItems(
  restoredItems: CartItem[],
  pendingItems: CartItem[],
  products: Product[],
): CartItem[] {
  const productsById = new Map(products.map((product) => [product.id, product]));
  return pendingItems.reduce((cart, item) => {
    const currentProduct = productsById.get(item.product.id);
    if (!currentProduct) {
      console.warn("Bỏ qua sản phẩm vừa thêm vì không còn trong danh mục.");
      return cart;
    }

    const currentQuantity =
      cart.find((entry) => entry.product.id === currentProduct.id)?.quantity ?? 0;
    const quantityToAdd = Math.min(
      item.quantity,
      currentProduct.stock - currentQuantity,
    );
    return quantityToAdd > 0
      ? addToCart(cart, currentProduct, quantityToAdd)
      : cart;
  }, restoredItems);
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Không thể khôi phục giỏ hàng.";
}

type CartProviderProps = {
  children: ReactNode;
};

export function CartProvider({ children }: CartProviderProps) {
  const [cartState, setCartState] = useState<CartState>({
    items: [],
    isInitialized: false,
    initializationError: null,
  });
  const { items, isInitialized, initializationError } = cartState;

  useEffect(() => {
    let isMounted = true;

    async function initializeCart() {
      try {
        const products = await getProducts();
        const storedValue = window.localStorage.getItem(CART_STORAGE_KEY);
        const restoredItems = restoreCart(storedValue, products);

        if (isMounted) {
          setCartState((currentState) => ({
            items: mergePendingItems(
              restoredItems,
              currentState.items,
              products,
            ),
            isInitialized: true,
            initializationError: null,
          }));
        }
      } catch (error) {
        console.error("Không thể khởi tạo giỏ hàng từ dữ liệu sản phẩm.", error);
        if (isMounted) {
          setCartState((currentState) => ({
            ...currentState,
            initializationError: getErrorMessage(error),
          }));
        }
      }
    }

    void initializeCart();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isInitialized) {
      return;
    }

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
  }, [items, isInitialized]);

  const add = useCallback((product: Product, quantity = 1) => {
    setCartState((currentState) => ({
      ...currentState,
      items: addToCart(currentState.items, product, quantity),
    }));
  }, []);

  const changeQuantity = useCallback(
    (productId: number, quantity: number) => {
      setCartState((currentState) => ({
        ...currentState,
        items: updateQuantity(currentState.items, productId, quantity),
      }));
    },
    [],
  );

  const remove = useCallback((productId: number) => {
    setCartState((currentState) => ({
      ...currentState,
      items: removeFromCart(currentState.items, productId),
    }));
  }, []);

  const clear = useCallback(() => {
    setCartState((currentState) => ({ ...currentState, items: [] }));
  }, []);

  const value: CartContextValue = {
    items,
    count: countItems(items),
    total: calcTotal(items),
    isInitialized,
    initializationError,
    add,
    changeQuantity,
    remove,
    clear,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
