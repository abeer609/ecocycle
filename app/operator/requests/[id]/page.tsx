import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { OperatorRequestDetail } from "@/components/dashboard/operator-request-detail";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Assigned Request Details",
};

async function RequestDetailRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OperatorRequestDetail requestId={id} />;
}

export default function OperatorRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <AuthGuard role="operator">
      <Suspense fallback={<OperatorDetailFallback />}>
        <RequestDetailRoute params={params} />
      </Suspense>
    </AuthGuard>
  );
}

function OperatorDetailFallback() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading request details">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-4 w-72" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-80 w-full rounded-xl" />
    </div>
  );
}
