import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { CustomerPaymentDetail } from "@/components/dashboard/customer-payment-detail";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Payment Details",
};

async function PaymentDetailRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerPaymentDetail paymentId={id} />;
}

export default function CustomerPaymentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <AuthGuard role="customer">
      <Suspense fallback={<PaymentDetailFallback />}>
        <PaymentDetailRoute params={params} />
      </Suspense>
    </AuthGuard>
  );
}

function PaymentDetailFallback() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading payment details">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-9 w-52" />
      <Skeleton className="h-4 w-72" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-72 w-full rounded-xl" />
    </div>
  );
}
