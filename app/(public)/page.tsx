import type { Metadata } from "next";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  CreditCard,
  FileText,
  PackageCheck,
  Recycle,
  Scale,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
} from "lucide-react";
import Image from "next/image";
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
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

export const metadata: Metadata = {
  title: { absolute: `${APP_NAME} — ${APP_TAGLINE}` },
  description:
    "Request a doorstep waste pickup, see transparent per-kilogram pricing, pay securely after collection, and track your recyclables through responsible processing.",
};

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1600&q=80";
const AWARENESS_IMAGE =
  "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=1200&q=80";

const benefits = [
  {
    title: "Doorstep pickup",
    description:
      "Choose the categories you want collected and a pickup window that works for you. We handle the heavy lifting.",
    icon: Truck,
  },
  {
    title: "Transparent per-kg pricing",
    description:
      "Every category shows its price per kilogram up front, and your request saves those prices for a fair final bill.",
    icon: Scale,
  },
  {
    title: "Accountable recycling",
    description:
      "Collected waste is weighed, sorted, and routed to active recycling centers, with processing results recorded for every batch.",
    icon: ShieldCheck,
  },
  {
    title: "Clear status tracking",
    description:
      "Follow each request from admin approval and scheduling through collection, payment, and final recycling.",
    icon: Clock,
  },
] as const;

const steps = [
  {
    title: "Submit a collection request",
    description:
      "Pick your waste categories, share estimated weights, and choose a pickup address and time slot.",
    icon: FileText,
  },
  {
    title: "Admin approves the request",
    description:
      "Our team reviews the request and assigns an available collection operator to your pickup.",
    icon: ClipboardCheck,
  },
  {
    title: "Operator collects the waste",
    description:
      "The operator confirms your schedule, collects the waste, and records the actual weight for each category.",
    icon: Truck,
  },
  {
    title: "Customer pays the collection fee",
    description:
      "Your final fee is calculated from actual weight using saved unit prices, then you pay securely online.",
    icon: CreditCard,
  },
  {
    title: "Waste is sorted and recycled",
    description:
      "After payment, each category is sorted into recyclable and non-recyclable shares and sent to a recycling center.",
    icon: Recycle,
  },
] as const;

const awarenessTips = [
  "Keep recyclables clean and dry so they stay valuable.",
  "Separate plastic, paper, glass, and metal into different containers where possible.",
  "Compost food scraps and garden trimmings instead of bagging them with general waste.",
  "Keep batteries and small electronics out of regular rubbish—book an e-waste pickup instead.",
] as const;

const pricingPoints = [
  {
    title: "Saved unit prices",
    description: "The price per kg shown when you request a pickup is locked into that request.",
    icon: Scale,
  },
  {
    title: "Actual collected weight",
    description: "Operators record real weights per category, so you pay for what is collected.",
    icon: PackageCheck,
  },
  {
    title: "No hidden charges",
    description: "The backend calculates your final fee from the saved prices and recorded weights.",
    icon: CreditCard,
  },
] as const;

const faqs = [
  {
    question: "How is my collection fee calculated?",
    answer:
      "Your estimated fee is the sum of each category’s estimated weight multiplied by its saved price per kilogram. After collection, the final fee is recalculated from the actual weight recorded by the operator using those same saved prices.",
  },
  {
    question: "When do I pay for a pickup?",
    answer:
      "You pay after the waste has been collected and weighed. The request moves to awaiting payment with the final amount, and you pay securely through the online payment gateway.",
  },
  {
    question: "What happens to my waste after pickup?",
    answer:
      "The operator records recyclable and non-recyclable weights for each category and assigns an active recycling center where applicable. Once every category is processed, the request is marked completed.",
  },
  {
    question: "Can I cancel a request?",
    answer:
      "Yes, while the request is in requested, approved, or scheduled status. Once the operator has started collection, requests can no longer be cancelled.",
  },
  {
    question: "Which waste categories can I request?",
    answer:
      "Our team publishes and maintains the available waste categories, accepted examples, and per-kilogram prices. The live list is shown on this page and on the waste categories page.",
  },
] as const;

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-br from-secondary/70 via-background to-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-16 size-72 rounded-full bg-primary/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 bottom-0 size-80 rounded-full bg-chart-2/10 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:py-24">
          <div className="space-y-6">
            <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-xs">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Smart waste collection &amp; recycling
            </Badge>

            <div className="space-y-4">
              <h1 className="font-heading text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Waste collected. <span className="text-primary">Value recovered.</span> Communities
                cleaner.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                From everyday recyclables to bulky e-waste, {APP_NAME} makes it easy to schedule a
                pickup, know your price up front, and see exactly how your waste is processed.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <RequestPickupButton size="lg" />
              <Button asChild variant="outline" size="lg">
                <Link href="/services">
                  Explore Services
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              {["Doorstep pickup", "Transparent per-kg pricing", "Tracked through recycling"].map(
                (item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-primary" aria-hidden="true" />
                    {item}
                  </li>
                ),
              )}
            </ul>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/70 bg-muted shadow-xl">
              <Image
                src={HERO_IMAGE}
                alt="Colorful recycling bins lined up for collection"
                fill
                preload
                sizes="(max-width: 1024px) 100vw, 560px"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-foreground/55 via-transparent to-transparent"
              />
              <div className="absolute inset-x-4 bottom-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur">
                  Doorstep collection
                </span>
                <span className="rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur">
                  Weigh &amp; recycle
                </span>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-3 hidden rounded-2xl border border-border/70 bg-background/95 p-4 shadow-lg backdrop-blur sm:block lg:-left-8">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Scale className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Pay for what is collected</p>
                  <p className="text-xs text-muted-foreground">
                    Final fee uses actual recorded weight
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="What we collect"
            title="Waste categories we collect"
            description="From everyday recyclables to organic scraps and e-waste, choose a category, share an estimated weight, and we handle the rest."
          />
          <Button asChild variant="link" className="w-fit px-0">
            <Link href="/waste-categories">
              Browse all categories
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="mt-10">
          <Suspense fallback={<CategoryGridSkeleton />}>
            <CategoryCollection variant="default" />
          </Suspense>
        </div>
      </section>

      <section className="border-y border-border/60 bg-secondary/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeading
            align="center"
            eyebrow="Why choose EcoCycle"
            title="Collection that feels effortless and accountable"
            description="Every pickup is designed to be simple for you and responsible for the materials you hand over."
          />

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => (
              <Card key={benefit.title} className="h-full">
                <CardHeader>
                  <span className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <benefit.icon className="size-5" aria-hidden="true" />
                  </span>
                  <CardTitle className="font-heading text-lg font-semibold">
                    {benefit.title}
                  </CardTitle>
                  <CardDescription className="leading-relaxed">
                    {benefit.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <SectionHeading
          align="center"
          eyebrow="How it works"
          title="From request to recycled in five clear steps"
          description="Every request moves through a tracked workflow, so you always know what happens next."
        />

        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="flex h-full flex-col gap-3 rounded-2xl border border-border/70 bg-card p-5 text-card-foreground shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <step.icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-heading text-3xl font-semibold text-border">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="font-heading text-base font-semibold leading-snug">{step.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-border/60 bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2">
          <div className="relative h-72 overflow-hidden rounded-3xl border border-primary-foreground/20 bg-primary-foreground/10 shadow-lg sm:h-96">
            <Image
              src={AWARENESS_IMAGE}
              alt="Separated compost, waste, and recycling bins"
              fill
              sizes="(max-width: 1024px) 100vw, 560px"
              className="object-cover"
            />
          </div>

          <div className="space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground/75">
              Recycling awareness
            </p>
            <h2 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              Small sorting habits create cleaner neighbourhoods.
            </h2>
            <p className="text-base leading-relaxed text-primary-foreground/85">
              Recycling works best when materials arrive clean, separated, and free from
              contamination. A few simple habits at home make a big difference before the truck ever
              arrives.
            </p>
            <ul className="space-y-3">
              {awarenessTips.map((tip) => (
                <li key={tip} className="flex items-start gap-2.5 text-sm leading-relaxed">
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-primary-foreground/90"
                    aria-hidden="true"
                  />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
            <Button
              asChild
              variant="secondary"
              className="bg-background text-foreground hover:bg-background/90"
            >
              <Link href="/waste-categories">
                See what we accept
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid items-start gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <SectionHeading
            eyebrow="Straightforward pricing"
            title="You pay for what is actually collected"
            description="Estimates help you plan your pickup. Once our operator weighs the waste, the backend calculates the final fee from the exact unit prices saved with your request."
          />
          <div className="grid gap-4 sm:grid-cols-3">
            {pricingPoints.map((point) => (
              <Card key={point.title} className="h-full">
                <CardHeader>
                  <span className="mb-2 flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <point.icon className="size-4" aria-hidden="true" />
                  </span>
                  <CardTitle className="font-heading text-base font-semibold">
                    {point.title}
                  </CardTitle>
                  <CardDescription className="leading-relaxed">{point.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border/60 bg-secondary/30">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeading
            align="center"
            eyebrow="Good to know"
            title="Questions before your first pickup"
            description="A few quick answers about requesting, paying, and recycling with EcoCycle."
          />

          <div className="mt-8 space-y-3">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-xl border border-border/70 bg-background px-5 py-4 open:shadow-sm"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-base">
                  {faq.question}
                  <ChevronDown
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
              </details>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Users className="size-4 text-primary" aria-hidden="true" />
            Built for households, businesses, and recycling teams across Bangladesh.
          </div>
        </div>
      </section>

      <CtaSection />
    </>
  );
}
