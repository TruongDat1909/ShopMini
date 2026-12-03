import { useOutletContext } from "react-router";

export type ShopOutletContext = {
  openCart: () => void;
  closeCart: () => void;
  goHome: () => void;
  startCheckout: () => void;
};

export function useShopOutletContext(): ShopOutletContext {
  return useOutletContext<ShopOutletContext>();
}
