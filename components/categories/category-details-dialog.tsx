"use client";

import { CheckCircle2, Scale } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RequestPickupButton } from "@/components/public/request-pickup-button";
import { formatCurrency } from "@/lib/format";
import type { WasteCategory } from "@/lib/public-api";

export function CategoryDetailsDialog({
  category,
  open,
  onOpenChange,
}: {
  category: WasteCategory;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
        <div className="relative h-44 overflow-hidden rounded-lg bg-muted sm:h-52">
          <Image
            src={category.image}
            alt={category.name}
            fill
            sizes="(max-width: 640px) 100vw, 576px"
            className="object-cover"
          />
        </div>

        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <DialogTitle className="font-heading text-xl font-semibold">
              {category.name}
            </DialogTitle>
            <Badge variant="secondary" className="ml-auto">
              {formatCurrency(category.pricePerKg)} / kg
            </Badge>
          </div>
          <DialogDescription className="leading-relaxed">{category.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <CheckCircle2 className="size-3.5 text-primary" aria-hidden="true" />
            Accepted examples
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {category.acceptedExamples.map((example) => (
              <li
                key={example}
                className="flex items-start gap-2 rounded-md bg-muted/60 px-2.5 py-2 text-sm text-foreground"
              >
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                <span>{example}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="flex items-start gap-2 rounded-lg border border-primary/15 bg-secondary/50 p-3 text-xs leading-relaxed text-muted-foreground">
          <Scale className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
          Estimates use your selected weight × {formatCurrency(category.pricePerKg)}/kg. Your final
          fee is calculated from the actual weight recorded at collection.
        </p>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <RequestPickupButton size="sm" label="Request Pickup" />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
