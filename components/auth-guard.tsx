"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import type { UserRole } from "@/lib/constants";

export function AuthGuard({ role, children }: { role: UserRole; children: ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const userRole = (session?.user as { role?: string } | undefined)?.role;

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login");
      return;
    }
    if (userRole !== role) {
      router.replace("/access-denied");
    }
  }, [isPending, session, userRole, role, router]);

  if (isPending || !session?.user || userRole !== role) {
    return (
      <div
        className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-10"
        aria-busy="true"
        aria-label="Loading your dashboard"
      >
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-7 w-48" />
          </div>
        </div>
        <Skeleton className="h-36 w-full rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
