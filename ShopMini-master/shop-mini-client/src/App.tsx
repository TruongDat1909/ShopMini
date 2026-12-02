
import { useEffect, useState } from "react";

import Header from "./components/Header";
import Banner from "./components/Banner";
import CategoryList from "./components/CategoryList";
import ProductDetail from "./components/ProductDetail";
import ProductList from "./components/ProductList";
import Footer from "./components/Footer";
import Cart from "./components/Cart";
import Checkout from "./components/Checkout";

import type { CartItem } from "./components/Cart";
import type { Product } from "./data/products";

import { products } from "./data/products";
import { filterProducts, normalizeVietnamese } from "./utils/product";
import type { SortOrder } from "./utils/product";
import { getCartValidationError } from "./utils/orders";

import "./App.css";

type PriceRange = "all" | "under-200000" | "200000-500000" | "over-500000";

const PRICE_RANGE_FILTERS: Record<
  PriceRange,
  { minPrice?: number; maxPrice?: number }
> = {
  all: {},
  "under-200000": { maxPrice: 199999 },
  "200000-500000": { minPrice: 200000, maxPrice: 500000 },
  "over-500000": { minPrice: 500001 },
};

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

function StatePracticeExample() {
  // useState lưu giá trị thay đổi; setter cập nhật state và khiến React render lại.
  const [quantity, setQuantity] = useState(0);
  const [keyword, setKeyword] = useState("");
  const normalizedKeyword = normalizeVietnamese(keyword);
  const matchingProducts = normalizedKeyword
    ? products.filter((product) =>
        normalizeVietnamese(product.name).includes(normalizedKeyword),
      )
    : [];

  return (
    <section className="container" style={{ marginTop: 40, marginBottom: 40 }}>
      <h2 className="section-title">Thực hành useState</h2>

      <div style={{ display: "grid", gap: 12, maxWidth: 420 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* onClick chạy hàm cập nhật số lượng khi nhấn nút. */}
          <button
            className="btn"
            style={{ width: "auto" }}
            onClick={() => setQuantity((current) => Math.max(0, current - 1))}
          >
            Giảm
          </button>
          <button
            className="btn"
            style={{ width: "auto" }}
            onClick={() => setQuantity((current) => current + 1)}
          >
            Tăng
          </button>
        </div>

        {/* Conditional rendering chọn nội dung theo giá trị quantity. */}
        {quantity === 0 ? (
          <p>Chưa có sản phẩm</p>
        ) : (
          <p>Số lượng hiện tại: {quantity}</p>
        )}

        <label htmlFor="state-practice-keyword">
          Tên sản phẩm hoặc từ khóa tìm kiếm
        </label>
        <input
          id="state-practice-keyword"
          type="text"
          value={keyword}
          placeholder="Nhập từ khóa..."
          onChange={(event) => setKeyword(event.target.value)}
          style={{
            width: "100%",
            padding: 10,
            border: "1px solid #d1d5db",
            borderRadius: 8,
          }}
        />
        {normalizedKeyword &&
          (matchingProducts.length > 0 ? (
            <ul style={{ display: "grid", gap: 6, paddingLeft: 20 }}>
              {matchingProducts.map((product) => (
                <li key={product.id}>{product.name}</li>
              ))}
            </ul>
          ) : (
            <p>Không tìm thấy sản phẩm</p>
          ))}
      </div>
    </section>
  );
}

function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(loadCartItems);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [priceRange, setPriceRange] = useState<PriceRange>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder | "default">("default");
  const [inStockOnly, setInStockOnly] = useState(false);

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

  // Thêm sản phẩm vào giỏ hàng
  const addToCart = (product: Product, quantity = 1) => {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.product.id === product.id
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
            : item
        );
      }

      return [...currentItems, { product, quantity }];
    });
  };

  // Cập nhật số lượng sản phẩm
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
          ? {
              ...item,
              quantity: Math.min(quantity, item.product.stock),
            }
          : item,
      );
    });
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const checkoutError = getCartValidationError(cartItems);

  const handleOrderSaved = () => {
    setCartItems([]);
  };

  // Xóa sản phẩm khỏi giỏ hàng
  const removeFromCart = (id: number) => {
    setCartItems((items) =>
      items.filter((item) => item.product.id !== id)
    );
  };

  // Tổng số lượng sản phẩm trong giỏ
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cheapProducts = filterProducts(products, {
    maxPrice: 300000,
    sort: "asc",
  });
  const electronics = filterProducts(products, { category: "Điện tử" });
  const lowStockProducts = products.filter(
    (product) => 1 <= product.stock && product.stock <= 5,
  );
  const filteredProducts = filterProducts(products, {
    keyword: searchKeyword,
    category: selectedCategory === "Tất cả" ? undefined : selectedCategory,
    ...PRICE_RANGE_FILTERS[priceRange],
    sort: sortOrder === "default" ? undefined : sortOrder,
  }).filter((product) => !inStockOnly || product.stock > 0);
  const hasActiveProductFilters =
    Boolean(searchKeyword.trim()) ||
    selectedCategory !== "Tất cả" ||
    priceRange !== "all" ||
    sortOrder !== "default" ||
    inStockOnly;
  const selectedProductCartQuantity = selectedProduct
    ? cartItems.find((item) => item.product.id === selectedProduct.id)
        ?.quantity ?? 0
    : 0;
  const availableQuantityToAdd = selectedProduct
    ? Math.max(0, selectedProduct.stock - selectedProductCartQuantity)
    : 0;

  return (
    <>
      <Header
        cartCount={cartCount}
        onCartClick={() => {
          setShowCart(true);
          setShowCheckout(false);
        }}
        onHomeClick={() => {
          setShowCart(false);
          setShowCheckout(false);
          setSelectedProduct(null);
        }}
      />

      {showCart ? (
        showCheckout ? (
          <Checkout
            items={cartItems}
            onBackToCart={() => setShowCheckout(false)}
            onOrderSaved={handleOrderSaved}
            onContinueShopping={() => {
              setShowCart(false);
              setShowCheckout(false);
              setSelectedProduct(null);
            }}
          />
        ) : (
          <Cart
            items={cartItems}
            onUpdateQuantity={updateQuantity}
            onRemove={removeFromCart}
            onClear={clearCart}
            onContinueShopping={() => {
              setShowCart(false);
              setShowCheckout(false);
            }}
            canCheckout={!checkoutError}
            checkoutError={checkoutError}
            onCheckout={() => {
              if (!getCartValidationError(cartItems)) {
                setShowCheckout(true);
              }
            }}
          />
        )
      ) : selectedProduct ? (
        <ProductDetail
          key={selectedProduct.id}
          product={selectedProduct}
          availableQuantity={availableQuantityToAdd}
          onBack={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
          onBuyNow={(product, quantity) => {
            addToCart(product, quantity);
            setShowCart(true);
          }}
        />
      ) : (
        <main>
          <Banner />
          <CategoryList
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
          />
          <section
            className="container product-filters"
            aria-label="Bộ lọc sản phẩm nổi bật"
          >
            <div className="product-filter-field product-search-field">
              <label htmlFor="featured-product-search">
                Tìm kiếm sản phẩm
              </label>
              <input
                id="featured-product-search"
                type="search"
                value={searchKeyword}
                placeholder="Nhập tên sản phẩm..."
                onChange={(event) => setSearchKeyword(event.target.value)}
              />
            </div>
            <div className="product-filter-field">
              <label htmlFor="featured-product-price">Khoảng giá</label>
              <select
                id="featured-product-price"
                value={priceRange}
                onChange={(event) => {
                  const value = event.target.value;
                  if (
                    value === "all" ||
                    value === "under-200000" ||
                    value === "200000-500000" ||
                    value === "over-500000"
                  ) {
                    setPriceRange(value);
                  }
                }}
              >
                <option value="all">Tất cả mức giá</option>
                <option value="under-200000">Dưới 200.000 đ</option>
                <option value="200000-500000">200.000 – 500.000 đ</option>
                <option value="over-500000">Trên 500.000 đ</option>
              </select>
            </div>
            <div className="product-filter-field">
              <label htmlFor="featured-product-sort">Sắp xếp</label>
              <select
                id="featured-product-sort"
                value={sortOrder}
                onChange={(event) => {
                  const value = event.target.value;
                  if (
                    value === "default" ||
                    value === "asc" ||
                    value === "desc"
                  ) {
                    setSortOrder(value);
                  }
                }}
              >
                <option value="default">Mặc định</option>
                <option value="asc">Giá thấp đến cao</option>
                <option value="desc">Giá cao xuống thấp</option>
              </select>
            </div>
            <label className="product-filter-checkbox">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(event) => setInStockOnly(event.target.checked)}
              />
              <span>Chỉ hiện sản phẩm còn hàng</span>
            </label>
            <button
              className="filter-reset"
              type="button"
              onClick={() => {
                setSearchKeyword("");
                setPriceRange("all");
                setSortOrder("default");
                setInStockOnly(false);
              }}
            >
              Xóa bộ lọc
            </button>
          </section>
          {hasActiveProductFilters ? (
            <ProductList
              title="Kết quả sản phẩm"
              items={filteredProducts}
              onAddToCart={addToCart}
              onViewDetails={setSelectedProduct}
            />
          ) : (
            <>
              <ProductList
                title="Sản phẩm nổi bật"
                items={filteredProducts}
                onAddToCart={addToCart}
                onViewDetails={setSelectedProduct}
              />
              <ProductList
                title="Giá dưới 300.000 đ"
                items={cheapProducts}
                onAddToCart={addToCart}
                onViewDetails={setSelectedProduct}
              />
              <ProductList
                title="Đồ điện tử"
                items={electronics}
                onAddToCart={addToCart}
                onViewDetails={setSelectedProduct}
              />
              <ProductList
                title="Sản phẩm sắp hết hàng"
                items={lowStockProducts}
                onAddToCart={addToCart}
                onViewDetails={setSelectedProduct}
              />
            </>
          )}
          <StatePracticeExample />
        </main>
      )}

      <Footer />
    </>
  );
}

export default App;
