
type Props = {
  cartCount: number;
  onCartClick: () => void;
  onOrdersClick: () => void;
  onHomeClick: () => void;
};

export default function Header({
  cartCount,
  onCartClick,
  onOrdersClick,
  onHomeClick,
}: Props) {
  return (
    <header className="header">
      <div className="container header-inner">

        <a
          href="#"
          className="logo"
          onClick={(e) => {
            e.preventDefault();
            onHomeClick();
          }}
        >
          Đạt<span>Store</span>
        </a>

        <nav className="nav">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onHomeClick();
            }}
          >
            Trang chủ
          </a>

          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onHomeClick();
            }}
          >
            Sản phẩm
          </a>

          <a href="#gioi-thieu">
            Giới thiệu
          </a>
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
            🛒 Giỏ hàng ({cartCount})
          </button>
        </div>

      </div>
    </header>
  );
}
