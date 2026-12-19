import type { Metadata } from "next";
import { CheckCircle2, Clock, PackageCheck, Recycle, Sparkles, Truck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CategoryCollection } from "@/components/categories/category-collection";
import { CategoryGridSkeleton } from "@/components/categories/category-grid-skeleton";
import { CtaSection } from "@/components/public/cta-section";
import { RequestPickupButton } from "@/components/public/request-pickup-button";
import { SectionHeading } from "@/components/public/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Our Services",
  description:
    "Explore EcoCycle waste collection services by category, including doorstep pickup, actual-weight pricing, and tracked recycling.",
};

const included = [
  {
    title: "Doorstep collection",
    description: "Our operator arrives within your confirmed pickup window and collects everything at your address.",
    icon: Truck,
  },
  {
    title: "Actual-weight final fee",
    description: "Every category is weighed after collection, and your final fee uses the unit prices saved with your request.",
    icon: PackageCheck,
  },
  {
    title: "Sorted and recycled",
    description: "Recyclable and non-recyclable shares are recorded for each category and routed to active recycling centers.",
    icon: Recycle,
  },
  {
    title: "Updates along the way",
    description: "Follow your request from admin approval and scheduling through collection, payment, and completion.",
    icon: Clock,
  },
] as const;

const flow = [
  "Request a pickup and choose the waste categories you want collected.",
  "Our admin team approves the request and assigns an available operator.",
  "The operator confirms the schedule, collects the waste, and records actual weights.",
  "Pay the final fee online, after which the waste is sorted, processed, and marked complete.",
] as const;

export default function ServicesPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-br from-secondary/60 via-background to-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-0 size-72 rounded-full bg-primary/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-3xl space-y-4">
            <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-xs">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Our services
            </Badge>
            <h1 className="font-heading text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Waste collection services shaped around what you throw away.
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              Every service below is powered by the live waste categories managed by our team, so
              descriptions and per-kilogram prices always match what {APP_NAME} currently accepts.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <RequestPickupButton size="lg" />
              <Button asChild variant="outline" size="lg">
                <Link href="/waste-categories">View Category Details</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <SectionHeading
          eyebrow="Live service catalogue"
          title="Collection services by waste category"
          description="Pick any active category for doorstep collection. The catalogue updates automatically whenever our team changes categories or prices."
        />
        <div className="mt-10">
          <Suspense fallback={<CategoryGridSkeleton />}>
            <CategoryCollection variant="service" />
          </Suspense>
        </div>
      </section>

      <section className="border-y border-border/60 bg-secondary/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeading
            align="center"
            eyebrow="What every pickup includes"
            title="One simple service, from doorstep to recycling center"
            description="No separate service menus to decode. Every category request runs through the same accountable flow."
          />

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {included.map((item) => (
              <Card key={item.title} className="h-full">
                <CardHeader>
                  <span className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <item.icon className="size-5" aria-hidden="true" />
                  </span>
                  <CardTitle className="font-heading text-lg font-semibold">{item.title}</CardTitle>
                  <CardDescription className="leading-relaxed">{item.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="rounded-3xl border border-border/70 bg-card p-6 text-card-foreground shadow-sm sm:p-10">
          <div className="grid gap-8 md:grid-cols-2 md:items-start">
            <SectionHeading
              eyebrow="How a service request flows"
              title="Built for busy households and businesses"
              description="From the moment you submit a request to the final recycling record, every step is tracked and visible in your dashboard."
            />
            <ul className="space-y-4">
              {flow.map((item, index) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {index + 1}
                  </span>
                  <span className="pt-0.5 text-sm leading-relaxed text-muted-foreground">{item}</span>
                </li>
              ))}
              <li className="flex items-start gap-2.5 rounded-lg border border-primary/15 bg-secondary/50 px-3 py-3 text-sm text-muted-foreground">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                Operators cannot change unit prices or final fees, so your bill always follows the
                platform&apos;s calculation.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <CtaSection
        title="Need a pickup for a specific waste category?"
        description="Open the live category list to compare accepted examples and per-kilogram prices, then request a pickup when you are ready."
      />
    </>
  );
}
