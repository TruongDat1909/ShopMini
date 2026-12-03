import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import ProductDetail from "../components/ProductDetail";
import ProductList from "../components/ProductList";
import type { Product } from "../data/products";
import { useCart } from "../hooks/useCart";
import { getProducts } from "../services/productService";

export default function ProductDetailPage() {
  const { id } = useParams();
  return <ProductDetailContent key={id ?? "missing"} id={id} />;
}

function ProductDetailContent({ id }: { id: string | undefined }) {
  const navigate = useNavigate();
  const { items, add } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      try {
        const products = await getProducts();
        const loadedProduct = products.find(
          (candidate) => candidate.id === Number(id),
        );
        if (isMounted) {
          setProduct(loadedProduct ?? null);
          setSimilarProducts(
            loadedProduct
              ? products
                  .filter(
                    (candidate) =>
                      candidate.category === loadedProduct.category &&
                      candidate.id !== loadedProduct.id,
                  )
                  .slice(0, 3)
              : [],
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

    void loadProduct();
    return () => {
      isMounted = false;
    };
  }, [id]);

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
    items.find((item) => item.product.id === product.id)?.quantity ?? 0;
  const availableQuantity = Math.max(0, product.stock - cartQuantity);

  const addSelectedQuantity = (selectedQuantity: number): boolean => {
    if (
      !Number.isInteger(selectedQuantity) ||
      selectedQuantity < 1 ||
      selectedQuantity > availableQuantity
    ) {
      return false;
    }

    add(product, selectedQuantity);
    return true;
  };

  return (
    <>
      <ProductDetail
        product={product}
        availableQuantity={availableQuantity}
        quantity={quantity}
        onQuantityChange={(nextQuantity) => {
          if (
            Number.isInteger(nextQuantity) &&
            nextQuantity >= 1 &&
            nextQuantity <= availableQuantity
          ) {
            setQuantity(nextQuantity);
          }
        }}
        onBack={() => navigate("/")}
        onAddToCart={(_selectedProduct, selectedQuantity) => {
          addSelectedQuantity(selectedQuantity);
        }}
        onBuyNow={(_selectedProduct, selectedQuantity) => {
          if (addSelectedQuantity(selectedQuantity)) {
            navigate("/cart");
          }
        }}
      />
      {similarProducts.length > 0 && (
        <ProductList title="Sản phẩm tương tự" items={similarProducts} />
      )}
    </>
  );
}
