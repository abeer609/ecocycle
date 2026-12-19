"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Inbox,
  PlusCircle,
  RefreshCw,
  Scale,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaymentStatusBadge, RequestStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { REQUEST_STATUSES } from "@/lib/constants";
import { fetchCustomerOverview } from "@/lib/customer-api";
import { formatCurrency, formatDateOnly, formatWeight } from "@/lib/format";
import { cn } from "@/lib/utils";

const summaryCards = [
  {
    key: "totalRequests",
    label: "Total Requests",
    description: "All requests you have submitted",
    icon: ClipboardList,
  },
  {
    key: "pendingRequests",
    label: "Pending Requests",
    description: "Awaiting approval or scheduling",
    icon: Clock,
  },
  {
    key: "scheduledPickups",
    label: "Scheduled Pickups",
    description: "Pickups confirmed by an operator",
    icon: CalendarClock,
  },
  {
    key: "completedCollections",
    label: "Completed Collections",
    description: "Requests fully processed",
    icon: CheckCircle2,
  },
  {
    key: "totalWasteCollected",
    label: "Total Waste Collected",
    description: "Actual recorded weight",
    icon: Scale,
  },
  {
    key: "totalAmountPaid",
    label: "Total Amount Paid",
    description: "Verified payments",
    icon: Wallet,
  },
] as const;

export function CustomerOverview() {
  const { data: session } = authClient.useSession();
  const user = session?.user as { name?: string | null } | undefined;
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  const overviewQuery = useQuery({
    queryKey: ["customer-overview"],
    queryFn: fetchCustomerOverview,
  });

  if (overviewQuery.isPending) {
    return <OverviewSkeleton />;
  }

  if (overviewQuery.isError) {
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          eyebrow="Customer dashboard"
          title={`Welcome back, ${firstName}`}
          description="Track your pickups, check request progress, and manage payments from one place."
        />
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="font-heading text-lg font-semibold">Unable to load your dashboard</p>
            <p className="max-w-md text-sm text-muted-foreground">
              Something went wrong while fetching your collection records. Please try again.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void overviewQuery.refetch();
              }}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { summary, statusCounts, recentRequests } = overviewQuery.data;
  const totalRequests = summary.totalRequests;

  const formattedSummary: Record<(typeof summaryCards)[number]["key"], string> = {
    totalRequests: String(summary.totalRequests),
    pendingRequests: String(summary.pendingRequests),
    scheduledPickups: String(summary.scheduledPickups),
    completedCollections: String(summary.completedCollections),
    totalWasteCollected: formatWeight(summary.totalWasteCollected),
    totalAmountPaid: formatCurrency(summary.totalAmountPaid),
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Customer dashboard"
        title={`Welcome back, ${firstName}`}
        description="Track your pickups, check request progress, and manage payments from one place."
        actions={
          <Button asChild>
            <Link href="/dashboard/request-pickup">
              <PlusCircle aria-hidden="true" />
              Request Pickup
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.key} className="h-full">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardDescription className="text-xs font-medium uppercase tracking-wide">
                      {card.label}
                    </CardDescription>
                    <p className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                      {formattedSummary[card.key]}
                    </p>
                  </div>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{card.description}</p>
              </CardHeader>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <Card className="h-full min-w-0">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle className="font-heading text-lg font-semibold">
                  Recent collection requests
                </CardTitle>
                <CardDescription>
                  Your latest {recentRequests.length === 1 ? "request" : "requests"} and where each
                  one stands.
                </CardDescription>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/requests">
                  View all
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border px-6 py-10 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Inbox className="size-5" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <p className="font-heading text-base font-semibold">No requests yet</p>
                  <p className="max-w-sm text-sm text-muted-foreground">
                    Start by scheduling your first doorstep pickup. You will be able to track every
                    step here.
                  </p>
                </div>
                <Button asChild size="sm">
                  <Link href="/dashboard/request-pickup">
                    <PlusCircle aria-hidden="true" />
                    Request Pickup
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                      <th className="py-2.5 pr-4 font-medium">Request</th>
                      <th className="py-2.5 pr-4 font-medium">Pickup date</th>
                      <th className="py-2.5 pr-4 font-medium">Categories</th>
                      <th className="py-2.5 pr-4 font-medium">Status</th>
                      <th className="py-2.5 pr-4 font-medium">Fee</th>
                      <th className="py-2.5 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRequests.map((request) => (
                      <tr key={request.id} className="border-b border-border/60 last:border-0">
                        <td className="py-3 pr-4 align-top">
                          <Link
                            href={`/dashboard/requests/${request.id}`}
                            className="font-medium text-primary underline-offset-4 hover:underline"
                          >
                            {request.requestNumber}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Submitted {formatDateOnly(request.createdAt)}
                          </p>
                        </td>
                        <td className="py-3 pr-4 align-top">
                          <p className="font-medium">
                            {formatDateOnly(request.pickup.preferredDate)}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {request.pickup.timeSlot}
                          </p>
                        </td>
                        <td className="max-w-[220px] py-3 pr-4 align-top">
                          <p className="line-clamp-2 text-muted-foreground">
                            {request.categories.map((category) => category.name).join(", ")}
                          </p>
                        </td>
                        <td className="py-3 pr-4 align-top">
                          <div className="flex flex-col items-start gap-1">
                            <RequestStatusBadge status={request.status} />
                            <PaymentStatusBadge status={request.paymentStatus} />
                          </div>
                        </td>
                        <td className="py-3 pr-4 align-top font-medium tabular-nums">
                          {formatCurrency(request.finalFee ?? request.estimatedFee)}
                          <p className="mt-0.5 text-xs font-normal text-muted-foreground">
                            {request.finalFee !== null ? "Final fee" : "Estimated"}
                          </p>
                        </td>
                        <td className="py-3 align-top text-right">
                          <Button asChild variant="ghost" size="sm">
                            <Link href={`/dashboard/requests/${request.id}`}>View</Link>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-lg font-semibold">
                Request status overview
              </CardTitle>
              <CardDescription>
                A quick breakdown of all {totalRequests === 1 ? "request" : "requests"} on your
                account.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {totalRequests === 0 ? (
                <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                  Status insights will appear once you submit your first request.
                </p>
              ) : (
                <div className="space-y-4">
                  {REQUEST_STATUSES.filter((status) => statusCounts[status] > 0).map((status) => {
                    const count = statusCounts[status];
                    const percentage = Math.round((count / totalRequests) * 100);
                    return (
                      <div key={status} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <RequestStatusBadge status={status} />
                            <span className="text-xs tabular-nums text-muted-foreground">
                              {percentage}%
                            </span>
                          </div>
                          <span className="text-sm font-semibold tabular-nums">{count}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${Math.max(percentage, 2)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="flex-1 border-primary/20 bg-secondary/40">
            <CardHeader>
              <span className="mb-1 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <PlusCircle className="size-5" aria-hidden="true" />
              </span>
              <CardTitle className="font-heading text-lg font-semibold">
                Ready for another pickup?
              </CardTitle>
              <CardDescription className="leading-relaxed">
                Choose your waste categories, tell us an estimated weight, and pick a convenient
                pickup window.
              </CardDescription>
              <Button asChild variant="outline" className="mt-2 w-fit">
                <Link href="/dashboard/request-pickup">Start a request</Link>
              </Button>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Loading customer dashboard"
    >
      <div className="space-y-2 border-b border-border/60 pb-6">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index}>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div className="w-full space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-8 w-20" />
                </div>
                <Skeleton className="size-10 rounded-xl" />
              </div>
              <Skeleton className="h-3 w-36" />
            </CardHeader>
          </Card>
        ))}
      </div>
      <div className={cn("grid gap-6 xl:grid-cols-[1.55fr_1fr]")}>
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-52" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-4 w-52" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-8 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
