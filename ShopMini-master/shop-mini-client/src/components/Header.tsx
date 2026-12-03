
import { Link, NavLink } from "react-router";

import { useCart } from "../hooks/useCart";

type Props = {
  onCartClick: () => void;
  onOrdersClick: () => void;
  onHomeClick: () => void;
};

export default function Header({
  onCartClick,
  onOrdersClick,
  onHomeClick,
}: Props) {
  const { count } = useCart();

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo" onClick={onHomeClick}>
          Đạt<span>Store</span>
        </Link>

        <nav className="nav">
          <NavLink
            to="/"
            end
            onClick={onHomeClick}
            className={({ isActive }) => (isActive ? "active" : undefined)}
          >
            Trang chủ
          </NavLink>

          <Link to="/" onClick={onHomeClick}>
            Sản phẩm
          </Link>

          <NavLink
            to="/about"
            onClick={onHomeClick}
            className={({ isActive }) => (isActive ? "active" : undefined)}
          >
            Giới thiệu
          </NavLink>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="orders-link"
            onClick={onOrdersClick}
          >
            Đơn hàng của tôi
          </button>
          <button
            type="button"
            className="cart-link"
            onClick={onCartClick}
          >
            🛒 Giỏ hàng ({count})
          </button>
        </div>

      </div>
    </header>
  );
}
