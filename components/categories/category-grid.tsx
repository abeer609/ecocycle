import { CategoryCard, type CategoryCardVariant } from "@/components/categories/category-card";
import type { WasteCategory } from "@/lib/public-api";

export function CategoryGrid({
  categories,
  variant = "default",
}: {
  categories: WasteCategory[];
  variant?: CategoryCardVariant;
}) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <CategoryCard key={category.id} category={category} variant={variant} />
      ))}
    </div>
  );
}
