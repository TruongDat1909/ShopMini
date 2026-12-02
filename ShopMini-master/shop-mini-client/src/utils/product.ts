import type { Product } from "../data/products";

export type SortOrder = "asc" | "desc";

export type ProductFilter = {
  keyword?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: SortOrder;
};

export function normalizeVietnamese(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim()
    .replace(/\s+/g, " ");
}

export function getCategories(products: Product[]): string[] {
  return [...new Set(products.map((p) => p.category))];
}

export function filterProducts(
  products: Product[],
  filter: ProductFilter = {},
): Product[] {
  const { keyword = "", category, minPrice, maxPrice, sort } = filter;
  const kw = normalizeVietnamese(keyword);

  const result = products.filter((p) => {
    const matchKeyword = normalizeVietnamese(p.name).includes(kw);
    const matchCategory = !category || p.category === category;
    const matchMinPrice = minPrice === undefined || p.price >= minPrice;
    const matchMaxPrice = maxPrice === undefined || p.price <= maxPrice;
    const matchPrice = matchMinPrice && matchMaxPrice;
    return matchKeyword && matchCategory && matchPrice;
  });

  if (sort === "asc") return [...result].sort((a, b) => a.price - b.price);
  if (sort === "desc") return [...result].sort((a, b) => b.price - a.price);
  return result;
}

export function searchByPriceRange(
  products: Product[],
  min: number,
  max: number,
): Product[] {
  return products.filter((p) => p.price >= min && p.price <= max);
}

export function groupByCategory(
  products: Product[],
): Record<string, number> {
  return products.reduce<Record<string, number>>((counts, product) => {
    counts[product.category] = (counts[product.category] ?? 0) + 1;
    return counts;
  }, {});
}
