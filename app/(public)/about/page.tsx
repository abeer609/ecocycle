import type { Metadata } from "next";
import {
  FileText,
  Globe,
  Leaf,
  Recycle,
  ShieldCheck,
  Sparkles,
  Target,
  Truck,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CtaSection } from "@/components/public/cta-section";
import { RequestPickupButton } from "@/components/public/request-pickup-button";
import { SectionHeading } from "@/components/public/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about EcoCycle's mission to make waste collection simple, transparent, and accountable from doorstep pickup to recycling.",
};

const ABOUT_IMAGE =
  "https://images.unsplash.com/photo-1604187351574-c75ca79f5807?auto=format&fit=crop&w=1200&q=80";

const values = [
  {
    title: "Sustainability first",
    description:
      "We design every part of the service to keep useful materials in circulation and reduce what reaches landfill.",
    icon: Leaf,
  },
  {
    title: "Radical transparency",
    description:
      "Category prices, actual collected weights, and recycling outcomes are recorded and visible to the people involved.",
    icon: ShieldCheck,
  },
  {
    title: "Community focused",
    description:
      "Cleaner neighbourhoods start with everyday habits. We make responsible disposal practical for households and businesses.",
    icon: Users,
  },
  {
    title: "Practical innovation",
    description:
      "Simple digital workflows connect customers, operators, and admins without adding unnecessary complexity.",
    icon: Sparkles,
  },
] as const;

const pillars = [
  {
    title: "Request in minutes",
    description:
      "Customers pick active waste categories, enter estimated weights and pickup details, and see an estimated fee before submitting.",
    icon: FileText,
  },
  {
    title: "Collect and weigh",
    description:
      "An assigned operator confirms the schedule, collects the waste, and records actual weights for every selected category.",
    icon: Truck,
  },
  {
    title: "Sort and recycle",
    description:
      "After payment, recyclable and non-recyclable shares are recorded per category and linked to active recycling centers.",
    icon: Recycle,
  },
] as const;

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-br from-secondary/60 via-background to-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-10 size-72 rounded-full bg-primary/10 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="space-y-5">
            <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-xs">
              <Leaf className="size-3.5" aria-hidden="true" />
              About {APP_NAME}
            </Badge>
            <h1 className="font-heading text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Making waste collection simpler, cleaner, and more accountable.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {APP_NAME} connects households and businesses with a managed waste collection team.
              From the first pickup request to the final recycling record, our goal is to make
              responsible disposal easy to understand and easy to trust.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <RequestPickupButton size="lg" />
              <Button asChild variant="outline" size="lg">
                <Link href="/services">Explore Services</Link>
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/70 bg-muted shadow-xl">
              <Image
                src={ABOUT_IMAGE}
                alt="Blue recycling bin marked with the recycling symbol"
                fill
                sizes="(max-width: 1024px) 100vw, 540px"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-5 right-4 hidden max-w-xs rounded-2xl border border-border/70 bg-background/95 p-4 shadow-lg backdrop-blur sm:block">
              <p className="text-sm font-semibold">Cleaner communities start here</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Transparent pricing, tracked pickups, and real recycling outcomes.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-5 md:grid-cols-2">
          <Card className="h-full">
            <CardHeader>
              <span className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Target className="size-5" aria-hidden="true" />
              </span>
              <CardTitle className="font-heading text-xl font-semibold">Our mission</CardTitle>
              <CardDescription className="leading-relaxed text-base">
                To make requesting waste collection as familiar as ordering everyday essentials,
                while giving every customer a transparent view of pricing, pickup progress, and how
                their waste is processed.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="h-full">
            <CardHeader>
              <span className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Globe className="size-5" aria-hidden="true" />
              </span>
              <CardTitle className="font-heading text-xl font-semibold">Our vision</CardTitle>
              <CardDescription className="leading-relaxed text-base">
                Cleaner neighbourhoods where recyclable materials return to productive use, organic
                waste becomes compost, and electronics are handled safely instead of being discarded
                with household rubbish.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      <section className="border-y border-border/60 bg-secondary/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeading
            align="center"
            eyebrow="What guides us"
            title="Values built into every pickup"
            description="The platform is designed around practical improvements that make recycling easier for everyone involved."
          />

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <Card key={value.title} className="h-full">
                <CardHeader>
                  <span className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <value.icon className="size-5" aria-hidden="true" />
                  </span>
                  <CardTitle className="font-heading text-lg font-semibold">{value.title}</CardTitle>
                  <CardDescription className="leading-relaxed">{value.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <SectionHeading
          align="center"
          eyebrow="What we do"
          title="A connected workflow for three roles"
          description="Customers request pickups, operators manage collection and processing, and admins keep categories, areas, and assignments running smoothly."
        />

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {pillars.map((pillar, index) => (
            <Card key={pillar.title} className="h-full">
              <CardHeader>
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <pillar.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-heading text-3xl font-semibold text-border">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <CardTitle className="font-heading text-lg font-semibold">{pillar.title}</CardTitle>
                <CardDescription className="leading-relaxed">{pillar.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <CtaSection
        title="Join the cleaner way to manage waste"
        description="Whether you are clearing out a home or managing waste for a business, start with a pickup request and follow every step from collection to recycling."
      />
    </>
  );
}
