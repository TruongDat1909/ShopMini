import { useCallback, useEffect, useState } from "react";
import { Route, Routes } from "react-router";

import type { CartItem } from "./components/Cart";
import Layout from "./components/Layout";
import AboutPage from "./pages/AboutPage";
import CartPage from "./pages/CartPage";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import type { Product } from "./data/products";
import { products } from "./data/products";
import type { Order } from "./utils/orders";
import {
  cancelStoredOrder,
  getCartValidationError,
  getStoredOrders,
} from "./utils/orders";
import "./App.css";

const CART_STORAGE_KEY = "shopmini-cart";

type StoredCartItem = {
  productId: number;
  quantity: number;
};

function isStoredCartItem(value: unknown): value is StoredCartItem {
  return (
    typeof value === "object" &&
    value !== null &&
    "productId" in value &&
    typeof value.productId === "number" &&
    "quantity" in value &&
    typeof value.quantity === "number"
  );
}

function loadCartItems(): CartItem[] {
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

    const itemsByProductId = new Map<number, CartItem>();
    for (const entry of parsedValue) {
      if (!isStoredCartItem(entry)) {
        console.warn("Bỏ qua sản phẩm có dữ liệu giỏ hàng không hợp lệ.");
        continue;
      }

      const product = products.find((item) => item.id === entry.productId);
      if (
        !product ||
        !Number.isInteger(entry.quantity) ||
        entry.quantity < 1 ||
        entry.quantity > product.stock
      ) {
        console.warn("Bỏ qua sản phẩm giỏ hàng không hợp lệ hoặc vượt tồn kho.");
        continue;
      }

      const existingItem = itemsByProductId.get(product.id);
      if (existingItem) {
        if (existingItem.quantity + entry.quantity > product.stock) {
          console.warn("Bỏ qua số lượng trùng vượt quá tồn kho.");
          continue;
        }

        itemsByProductId.set(product.id, {
          product,
          quantity: existingItem.quantity + entry.quantity,
        });
      } else {
        itemsByProductId.set(product.id, {
          product,
          quantity: entry.quantity,
        });
      }
    }

    return [...itemsByProductId.values()];
  } catch (error) {
    console.error("Không thể đọc giỏ hàng đã lưu.", error);
    return [];
  }
}

type OrderHistoryState = {
  orders: Order[];
  error: string | null;
};

function loadOrderHistory(): OrderHistoryState {
  try {
    return { orders: getStoredOrders(), error: null };
  } catch (error) {
    console.error("Không thể đọc lịch sử đơn hàng.", error);
    return {
      orders: [],
      error:
        error instanceof Error
          ? error.message
          : "Không thể đọc lịch sử đơn hàng đã lưu.",
    };
  }
}

function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(loadCartItems);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showOrderHistory, setShowOrderHistory] = useState(false);
  const [orderHistory, setOrderHistory] = useState<OrderHistoryState>(
    loadOrderHistory,
  );
  const closeCart = useCallback(() => setShowCart(false), []);
  const openCart = useCallback(() => {
    setShowCart(true);
    setShowCheckout(false);
    setShowOrderHistory(false);
  }, []);
  const goHome = useCallback(() => {
    setShowCart(false);
    setShowCheckout(false);
    setShowOrderHistory(false);
  }, []);

  useEffect(() => {
    const storedItems = cartItems.map(({ product, quantity }) => ({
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
  }, [cartItems]);

  const addToCart = (product: Product, quantity = 1) => {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.product.id === product.id,
      );
      const currentQuantity = existingItem?.quantity ?? 0;

      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > product.stock - currentQuantity
      ) {
        return currentItems;
      }

      if (existingItem) {
        return currentItems.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }

      return [...currentItems, { product, quantity }];
    });
  };

  const updateQuantity = (id: number, quantity: number) => {
    if (!Number.isInteger(quantity) || quantity < 0) {
      return;
    }

    setCartItems((items) => {
      if (quantity === 0) {
        return items.filter((item) => item.product.id !== id);
      }

      return items.map((item) =>
        item.product.id === id
          ? { ...item, quantity: Math.min(quantity, item.product.stock) }
          : item,
      );
    });
  };

  const clearCart = () => setCartItems([]);
  const removeFromCart = (id: number) => {
    setCartItems((items) => items.filter((item) => item.product.id !== id));
  };
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  const checkoutError = getCartValidationError(cartItems);
  const startCheckout = () => {
    if (!getCartValidationError(cartItems)) {
      setShowCart(false);
      setShowCheckout(true);
      setShowOrderHistory(false);
    }
  };

  const handleOrderSaved = (order: Order) => {
    setCartItems([]);
    setOrderHistory((current) => ({
      orders: [order, ...current.orders],
      error: null,
    }));
  };

  const handleCancelOrder = (orderId: string): Order => {
    const cancelledOrder = cancelStoredOrder(orderId);
    setOrderHistory((current) => ({
      ...current,
      orders: current.orders.map((order) =>
        order.id === cancelledOrder.id ? cancelledOrder : order,
      ),
    }));
    return cancelledOrder;
  };

  const handleReorderOrder = (order: Order): string => {
    let updatedCart = [...cartItems];
    let addedLineCount = 0;
    const skippedItems: string[] = [];

    for (const orderItem of order.items) {
      const product = products.find(
        (candidate) => candidate.id === orderItem.productId,
      );
      if (!product) {
        skippedItems.push(`${orderItem.name}: sản phẩm không còn trong danh mục`);
        continue;
      }

      const existingItem = updatedCart.find(
        (item) => item.product.id === product.id,
      );
      const availableQuantity = product.stock - (existingItem?.quantity ?? 0);
      if (orderItem.quantity > availableQuantity) {
        skippedItems.push(
          `${product.name}: chỉ còn có thể thêm ${Math.max(availableQuantity, 0)}`,
        );
        continue;
      }

      if (existingItem) {
        updatedCart = updatedCart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + orderItem.quantity }
            : item,
        );
      } else {
        updatedCart.push({ product, quantity: orderItem.quantity });
      }
      addedLineCount += 1;
    }

    if (addedLineCount > 0) {
      setCartItems(updatedCart);
    }

    const addedMessage =
      addedLineCount > 0
        ? `Đã thêm ${addedLineCount} mặt hàng vào giỏ.`
        : "Không có sản phẩm nào được thêm vào giỏ.";
    return skippedItems.length > 0
      ? `${addedMessage} Không thể thêm: ${skippedItems.join("; ")}.`
      : addedMessage;
  };

  const shop = {
    cartItems,
    cartCount,
    checkoutError,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    openCart,
    closeCart,
    goHome,
    startCheckout,
  };

  return (
    <Routes>
      <Route
        element={
          <Layout
            shop={shop}
            showCart={showCart}
            showCheckout={showCheckout}
            showOrderHistory={showOrderHistory}
            orders={orderHistory.orders}
            orderHistoryError={orderHistory.error}
            onOrdersClick={() => {
              setShowCart(false);
              setShowCheckout(false);
              setShowOrderHistory(true);
            }}
            onBackToCart={() => setShowCheckout(false)}
            onOrderSaved={handleOrderSaved}
            onContinueShopping={goHome}
            onCancelOrder={handleCancelOrder}
            onReorderOrder={handleReorderOrder}
          />
        }
      >
        <Route index element={<HomePage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
