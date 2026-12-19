import Link from "next/link";
import { CategoryGrid } from "@/components/categories/category-grid";
import type { CategoryCardVariant } from "@/components/categories/category-card";
import { getActiveCategories } from "@/lib/public-api";

export async function CategoryCollection({ variant = "default" }: { variant?: CategoryCardVariant }) {
  const { categories, error } = await getActiveCategories();

  if (error) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-12 text-center"
      >
        <p className="font-heading text-lg font-semibold">Categories are temporarily unavailable</p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          We couldn&apos;t load the latest waste categories right now. Please refresh the page or
          check back shortly.
        </p>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-12 text-center"
      >
        <p className="font-heading text-lg font-semibold">No active waste categories yet</p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          New collection categories will appear here as soon as they are published. You can also
          check back soon or contact our team for help.
        </p>
        <Link
          href="/about"
          className="mt-4 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Learn more about EcoCycle
        </Link>
      </div>
    );
  }

  return <CategoryGrid categories={categories} variant={variant} />;
}
