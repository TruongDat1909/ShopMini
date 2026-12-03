import { Outlet, useNavigate } from "react-router";

import Cart from "./Cart";
import Checkout from "./Checkout";
import Footer from "./Footer";
import Header from "./Header";
import OrderHistory from "./OrderHistory";
import type { ShopOutletContext } from "../hooks/useShopOutletContext";
import type { Order } from "../utils/orders";

type Props = {
  shop: ShopOutletContext;
  showCart: boolean;
  showCheckout: boolean;
  showOrderHistory: boolean;
  orders: Order[];
  orderHistoryError: string | null;
  onOrdersClick: () => void;
  onBackToCart: () => void;
  onOrderSaved: (order: Order) => void;
  onContinueShopping: () => void;
  onCancelOrder: (orderId: string) => Order;
  onReorderOrder: (order: Order) => string;
};

export default function Layout({
  shop,
  showCart,
  showCheckout,
  showOrderHistory,
  orders,
  orderHistoryError,
  onOrdersClick,
  onBackToCart,
  onOrderSaved,
  onContinueShopping,
  onCancelOrder,
  onReorderOrder,
}: Props) {
  const navigate = useNavigate();

  const handleContinueShopping = () => {
    shop.goHome();
    onContinueShopping();
    navigate("/");
  };

  return (
    <>
      <Header
        cartCount={shop.cartCount}
        onCartClick={shop.openCart}
        onOrdersClick={onOrdersClick}
        onHomeClick={shop.goHome}
      />
      <main className="layout-main">
        {showOrderHistory ? (
          <OrderHistory
            orders={orders}
            storageError={orderHistoryError}
            onCancelOrder={onCancelOrder}
            onReorderOrder={onReorderOrder}
          />
        ) : showCheckout ? (
          <Checkout
            items={shop.cartItems}
            onBackToCart={onBackToCart}
            onOrderSaved={onOrderSaved}
            onContinueShopping={handleContinueShopping}
          />
        ) : (
          <Outlet context={shop} />
        )}
      </main>
      <Footer />
      <Cart
        items={shop.cartItems}
        isOpen={showCart && !showCheckout && !showOrderHistory}
        onClose={shop.closeCart}
        onUpdateQuantity={shop.updateQuantity}
        onRemove={shop.removeFromCart}
        onClear={shop.clearCart}
        onContinueShopping={shop.closeCart}
        canCheckout={!shop.checkoutError}
        checkoutError={shop.checkoutError}
        onCheckout={shop.startCheckout}
      />
    </>
  );
}
