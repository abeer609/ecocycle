import { Mail, MapPin, Phone } from "lucide-react";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { Brand } from "@/components/layout/brand";
import { SocialLinks } from "@/components/layout/social-links";
import { Skeleton } from "@/components/ui/skeleton";
import { APP_NAME } from "@/lib/constants";
import { getActiveCategories } from "@/lib/public-api";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Waste Categories" },
] as const;

async function FooterCategoryLinks() {
  const { categories, error } = await getActiveCategories();

  if (error || categories.length === 0) {
    return (
      <p className="text-sm leading-relaxed text-muted-foreground">
        Visit our{" "}
        <Link href="/waste-categories" className="font-medium text-primary underline-offset-4 hover:underline">
          waste categories
        </Link>{" "}
        page for the latest collection list.
      </p>
    );
  }

  return (
    <ul className="space-y-2.5">
      {categories.map((category) => (
        <li key={category.id}>
          <Link
            href={`/waste-categories#category-${category.id}`}
            className="text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            {category.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function FooterCategorySkeleton() {
  return (
    <ul className="space-y-2.5" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, index) => (
        <li key={index}>
          <Skeleton className="h-4 w-32" />
        </li>
      ))}
    </ul>
  );
}

async function getCopyrightYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await getCopyrightYear();

  return (
    <footer className="border-t border-border/70 bg-secondary/35">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-12 lg:py-16">
        <div className="space-y-4 sm:col-span-2 lg:col-span-4">
          <Brand showTagline />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Smart waste collection and recycling for households and businesses. Request a pickup,
            track every step, pay securely, and keep valuable materials out of landfill.
          </p>
          <SocialLinks />
        </div>

        <div className="space-y-4 lg:col-span-2">
          <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-foreground">
            Quick Links
          </h2>
          <ul className="space-y-2.5">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4 lg:col-span-3">
          <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-foreground">
            Waste Categories
          </h2>
          <Suspense fallback={<FooterCategorySkeleton />}>
            <FooterCategoryLinks />
          </Suspense>
        </div>

        <div className="space-y-4 lg:col-span-3">
          <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-foreground">
            Contact
          </h2>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li>
              <a
                href="mailto:hello@ecocycle.com"
                className="flex items-start gap-2 transition-colors hover:text-primary"
              >
                <Mail className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>hello@ecocycle.com</span>
              </a>
            </li>
            <li>
              <a
                href="tel:+8801700001000"
                className="flex items-start gap-2 transition-colors hover:text-primary"
              >
                <Phone className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>+880 1700 001000</span>
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Dhaka, Bangladesh</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-6">
          <p>
            © {year} {APP_NAME}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="transition-colors hover:text-primary">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-primary">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
