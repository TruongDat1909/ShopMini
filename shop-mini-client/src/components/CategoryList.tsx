
import { products } from "../data/products";

type Props = {
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
};

export default function CategoryList({
  selectedCategory,
  onCategorySelect,
}: Props) {
  const categories = [...new Set(products.map((p) => p.category))];
  const allCategories = ["Tất cả", ...categories];

  return (
    <section className="container category-section">
      <h2 className="section-title">Danh mục sản phẩm</h2>

      <div className="category-list">
        {allCategories.map((category) => (
          <button
            className={`category-item${selectedCategory === category ? " active" : ""}`}
            key={category}
            type="button"
            aria-pressed={selectedCategory === category}
            onClick={() => onCategorySelect(category)}
          >
            {category}
          </button>
        ))}
      </div>
    </section>
  );
}
