import { Suspense, type ReactNode } from "react";
import { Brand } from "@/components/layout/brand";
import { CustomerNavigation } from "@/components/dashboard/customer-navigation";
import { Skeleton } from "@/components/ui/skeleton";

export default function CustomerDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-1 flex-col bg-muted/20">
      <Suspense fallback={<CustomerNavigationFallback />}>
        <CustomerNavigation />
      </Suspense>
      <div className="flex min-h-svh flex-1 flex-col lg:pl-72">
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </div>
    </div>
  );
}

function CustomerNavigationFallback() {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-border/70 bg-card lg:flex">
        <div className="flex h-16 shrink-0 items-center border-b border-border/70 px-5">
          <Brand />
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4" aria-hidden="true">
          <Skeleton className="mx-3 mb-2 h-3 w-28" />
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-full rounded-xl" />
          ))}
          <div className="mt-auto space-y-2 pt-4">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-9 w-full rounded-lg" />
            <Skeleton className="h-9 w-full rounded-lg" />
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/70 bg-background/90 px-4 backdrop-blur lg:hidden">
        <Brand />
        <div className="flex items-center gap-2" aria-hidden="true">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="size-8 rounded-lg" />
        </div>
      </header>
    </>
  );
}
