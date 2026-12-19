import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { RequestPickupButton } from "@/components/public/request-pickup-button";
import { Button } from "@/components/ui/button";

export function CtaSection({
  title = "Ready to clear the clutter responsibly?",
  description = "Book a doorstep pickup in a few clicks. We will collect your waste, weigh it on site, and route every recyclable material to a verified recycling partner.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20">
      <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-12 text-primary-foreground sm:px-10 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-primary-foreground/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 size-60 rounded-full bg-primary-foreground/10 blur-2xl"
        />
        <div className="relative max-w-2xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground/75">
            Pickup in minutes
          </p>
          <h2 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
          <p className="text-base leading-relaxed text-primary-foreground/85">{description}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <RequestPickupButton
              variant="secondary"
              className="bg-background text-foreground hover:bg-background/90"
            />
            <Button
              asChild
              variant="outline"
              className="border-primary-foreground/35 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <Link href="/services">
                Explore Services
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
