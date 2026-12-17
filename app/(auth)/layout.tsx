import { Leaf, Recycle, Truck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <div className="absolute -right-24 -top-24 size-80 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-32 -left-20 size-96 rounded-full bg-black/10 blur-3xl" />

        <Link href="/" className="relative flex items-center gap-2 font-heading text-xl font-semibold">
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/15">
            <Leaf className="size-5" />
          </span>
          {APP_NAME}
        </Link>

        <div className="relative space-y-6">
          <h2 className="max-w-md font-heading text-4xl font-semibold leading-tight tracking-tight">
            Smarter waste collection for a cleaner tomorrow.
          </h2>
          <p className="max-w-md text-base text-primary-foreground/80">
            Request pickups, track collections, and see how your waste gets sorted and recycled.
          </p>
          <div className="flex gap-6 text-sm text-primary-foreground/80">
            <span className="flex items-center gap-2">
              <Truck className="size-4" /> Doorstep pickup
            </span>
            <span className="flex items-center gap-2">
              <Recycle className="size-4" /> Verified recycling
            </span>
          </div>
        </div>

        <p className="relative text-xs text-primary-foreground/70">{APP_TAGLINE}</p>
      </aside>

      <main className="flex items-center justify-center px-6 py-12 sm:px-10">{children}</main>
    </div>
  );
}
