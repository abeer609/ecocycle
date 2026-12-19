import type { Metadata } from "next";
import { Scale, Sparkles } from "lucide-react";
import { Suspense } from "react";
import { CategoryCollection } from "@/components/categories/category-collection";
import { CategoryGridSkeleton } from "@/components/categories/category-grid-skeleton";
import { CtaSection } from "@/components/public/cta-section";
import { RequestPickupButton } from "@/components/public/request-pickup-button";
import { SectionHeading } from "@/components/public/section-heading";
import { Badge } from "@/components/ui/badge";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Waste Categories",
  description:
    "Browse all active waste categories accepted by EcoCycle, including accepted examples and collection prices per kilogram.",
};

export default function WasteCategoriesPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-br from-secondary/60 via-background to-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 bottom-0 size-72 rounded-full bg-primary/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-3xl space-y-4">
            <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-xs">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Waste categories
            </Badge>
            <h1 className="font-heading text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              See exactly what we collect—and what it costs.
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              Browse every active waste category accepted by {APP_NAME}. Each card shows accepted
              examples, a short description, and the current price per kilogram from our live
              catalogue.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <RequestPickupButton size="lg" />
              <span className="text-xs text-muted-foreground">
                Only active categories are shown.
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <SectionHeading
          eyebrow="Live catalogue"
          title="Active waste categories"
          description="Categories are managed by our admin team and fetched live from the platform API. Open Learn More for full details, accepted examples, and pickup options."
        />

        <div className="mt-10">
          <Suspense fallback={<CategoryGridSkeleton />}>
            <CategoryCollection variant="detailed" />
          </Suspense>
        </div>

        <div className="mt-10 flex items-start gap-3 rounded-2xl border border-primary/15 bg-secondary/50 p-5 text-sm leading-relaxed text-muted-foreground">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Scale className="size-4" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="font-medium text-foreground">How category pricing works</p>
            <p>
              The estimated fee for a request is the sum of each category&apos;s estimated weight
              multiplied by its saved price per kilogram. After collection, the final fee is
              recalculated using the actual weight recorded by the operator and the same saved unit
              prices.
            </p>
          </div>
        </div>
      </section>

      <CtaSection
        title="Found the category you need?"
        description="Request a doorstep pickup and our team will review it, assign an operator, and keep you updated from collection through recycling."
      />
    </>
  );
}
