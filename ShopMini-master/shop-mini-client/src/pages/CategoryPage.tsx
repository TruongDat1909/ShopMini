import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import ProductList from "../components/ProductList";
import type { Product } from "../data/products";
import { getProducts } from "../services/productService";

export default function CategoryPage() {
  const { name } = useParams();
  return <CategoryPageContent key={name ?? "missing"} categoryName={name ?? ""} />;
}

function CategoryPageContent({ categoryName }: { categoryName: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadCategoryProducts() {
      setLoading(true);
      setError("");

      try {
        const allProducts = await getProducts();
        if (isMounted) {
          setProducts(
            allProducts.filter((product) => product.category === categoryName),
          );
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

    void loadCategoryProducts();
    return () => {
      isMounted = false;
    };
  }, [categoryName]);

  if (loading) {
    return (
      <p className="container product-loading" role="status">
        Đang tải sản phẩm...
      </p>
    );
  }

  if (error) {
    return (
      <section className="container page-message" role="alert">
        <h1>Không tải được sản phẩm</h1>
        <p>{error}</p>
        <Link className="btn page-action-link" to="/">
          Về trang chủ
        </Link>
      </section>
    );
  }

  return (
    <>
      <section className="container">
        <h1 className="section-title">Danh mục: {categoryName}</h1>
        <Link className="btn page-action-link" to="/">
          Về trang chủ
        </Link>
      </section>
      {products.length > 0 ? (
        <ProductList
          title={`Sản phẩm thuộc danh mục ${categoryName}`}
          items={products}
        />
      ) : (
        <p className="container product-empty-state" role="status">
          Không tìm thấy sản phẩm trong danh mục này.
        </p>
      )}
    </>
  );
}
