import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { CustomerPaymentResult } from "@/components/dashboard/customer-payment-result";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Payment Result",
};

export default function CustomerPaymentResultPage() {
  return (
    <AuthGuard role="customer">
      <Suspense fallback={<PaymentResultFallback />}>
        <CustomerPaymentResult />
      </Suspense>
    </AuthGuard>
  );
}

function PaymentResultFallback() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading payment result">
      <div className="space-y-2 border-b border-border/60 pb-6">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton className="h-44 w-full rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
