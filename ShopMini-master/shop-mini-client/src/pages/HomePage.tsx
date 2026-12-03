import { useEffect, useState } from "react";

import Banner from "../components/Banner";
import CategoryList from "../components/CategoryList";
import ProductList from "../components/ProductList";
import type { Product } from "../data/products";
import { getProducts } from "../services/productService";
import {
  filterProducts,
  getCategories,
  normalizeVietnamese,
} from "../utils/product";
import type { SortOrder } from "../utils/product";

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

function StatePracticeExample({ products }: { products: Product[] }) {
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

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [priceRange, setPriceRange] = useState<PriceRange>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder | "default">("default");
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      setLoading(true);
      try {
        const loadedProducts = await getProducts();
        if (isMounted) {
          setProducts(loadedProducts);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Đã xảy ra lỗi không xác định.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  const categories = getCategories(products);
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

  return (
    <>
      <Banner />
      {loading ? (
        <p className="container product-loading" role="status">
          Đang tải sản phẩm...
        </p>
      ) : error ? (
        <p className="container product-load-error" role="alert">
          Không tải được dữ liệu sản phẩm: {error}
        </p>
      ) : (
        <>
      <CategoryList
        categories={categories}
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
      />
      <section
        className="container product-filters"
        aria-label="Bộ lọc sản phẩm nổi bật"
      >
        <div className="product-filter-field product-search-field">
          <label htmlFor="featured-product-search">Tìm kiếm sản phẩm</label>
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
              if (value === "default" || value === "asc" || value === "desc") {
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
            setSelectedCategory("Tất cả");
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
        />
      ) : (
        <>
          <ProductList
            title="Sản phẩm nổi bật"
            items={filteredProducts}
          />
          <ProductList
            title="Giá dưới 300.000 đ"
            items={cheapProducts}
          />
          <ProductList
            title="Đồ điện tử"
            items={electronics}
          />
          <ProductList
            title="Sản phẩm sắp hết hàng"
            items={lowStockProducts}
          />
        </>
      )}
      <StatePracticeExample products={products} />
        </>
      )}
    </>
  );
}
