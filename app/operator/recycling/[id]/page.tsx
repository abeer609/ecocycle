import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { OperatorRecyclingDetail } from "@/components/dashboard/operator-recycling-detail";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Record Recycling",
};

async function RecyclingDetailRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OperatorRecyclingDetail requestId={id} />;
}

export default function OperatorRecyclingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <AuthGuard role="operator">
      <Suspense fallback={<RecyclingDetailFallback />}>
        <RecyclingDetailRoute params={params} />
      </Suspense>
    </AuthGuard>
  );
}

function RecyclingDetailFallback() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading recycling details">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-4 w-72" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  );
}
