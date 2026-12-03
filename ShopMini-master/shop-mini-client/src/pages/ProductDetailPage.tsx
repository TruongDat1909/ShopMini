import { Link, useNavigate, useParams } from "react-router";

import ProductDetail from "../components/ProductDetail";
import { products } from "../data/products";
import { useShopOutletContext } from "../hooks/useShopOutletContext";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    cartItems,
    addToCart,
    openCart,
  } = useShopOutletContext();
  const product = products.find((item) => item.id === Number(id));

  if (!product) {
    return (
      <section className="container page-message">
        <h1>Không tìm thấy sản phẩm</h1>
        <p>Sản phẩm bạn đang tìm hiện không có trong danh mục.</p>
        <Link className="btn page-action-link" to="/">
          Về trang chủ
        </Link>
      </section>
    );
  }

  const cartQuantity =
    cartItems.find((item) => item.product.id === product.id)?.quantity ?? 0;
  const availableQuantity = Math.max(0, product.stock - cartQuantity);

  return (
    <ProductDetail
      key={product.id}
      product={product}
      availableQuantity={availableQuantity}
      onBack={() => navigate("/")}
      onAddToCart={addToCart}
      onBuyNow={(selectedProduct, quantity) => {
        addToCart(selectedProduct, quantity);
        openCart();
      }}
    />
  );
}
