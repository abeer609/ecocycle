"use client";

import { Eye } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { CategoryDetailsDialog } from "@/components/categories/category-details-dialog";
import { RequestPickupButton } from "@/components/public/request-pickup-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import type { WasteCategory } from "@/lib/public-api";
import { cn } from "@/lib/utils";

export type CategoryCardVariant = "default" | "detailed" | "service";

export function CategoryCard({
  category,
  variant = "default",
  className,
}: {
  category: WasteCategory;
  variant?: CategoryCardVariant;
  className?: string;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);

  return (
    <>
      <div
        id={`category-${category.id}`}
        className={cn(
          "group flex h-full scroll-mt-24 flex-col overflow-hidden rounded-2xl bg-card text-card-foreground ring-1 ring-foreground/10 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:ring-primary/25",
          className,
        )}
      >
        <div className="relative h-44 w-full shrink-0 overflow-hidden bg-muted">
          <Image
            src={category.image}
            alt={category.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <Badge
            variant="secondary"
            className="absolute left-3 top-3 bg-background/90 text-foreground shadow-sm backdrop-blur"
          >
            {formatCurrency(category.pricePerKg)} / kg
          </Badge>
        </div>

        <div className="flex flex-1 flex-col gap-4 p-5">
          <div className="space-y-1.5">
            <h3 className="font-heading text-lg font-semibold leading-snug">{category.name}</h3>
            <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
              {category.description}
            </p>
          </div>

          {variant === "detailed" ? (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Accepted examples
              </p>
              <ul className="flex flex-wrap gap-1.5">
                {category.acceptedExamples.map((example) => (
                  <li
                    key={example}
                    className="rounded-md bg-secondary/60 px-2 py-1 text-xs text-secondary-foreground"
                  >
                    {example}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
            <Button type="button" variant="outline" size="sm" onClick={() => setDetailsOpen(true)}>
              <Eye aria-hidden="true" />
              Learn More
            </Button>
            <RequestPickupButton size="sm" label="Request Pickup" />
          </div>
        </div>
      </div>

      <CategoryDetailsDialog
        category={category}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />
    </>
  );
}
