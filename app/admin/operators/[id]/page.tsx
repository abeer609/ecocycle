import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { AdminOperatorDetail } from "@/components/dashboard/admin-operator-detail";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Operator Details",
};

async function OperatorDetailRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminOperatorDetail operatorId={id} />;
}

export default function AdminOperatorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <AuthGuard role="admin">
      <Suspense fallback={<OperatorDetailFallback />}>
        <OperatorDetailRoute params={params} />
      </Suspense>
    </AuthGuard>
  );
}

function OperatorDetailFallback() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading operator details">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-9 w-64" />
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
