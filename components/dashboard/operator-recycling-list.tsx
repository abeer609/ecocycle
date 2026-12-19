"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Eye,
  Recycle,
  RefreshCw,
  RotateCcw,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaymentStatusBadge, RequestStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateOnly, formatWeight } from "@/lib/format";
import { fetchOperatorRecycling, type OperatorRecyclingParams } from "@/lib/operator-api";

const PAGE_LIMIT = 8;
type StatusFilter = "ALL" | "PAID" | "COMPLETED";

const SELECT_CLASS =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30";

export function OperatorRecyclingList() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);

  const params: OperatorRecyclingParams = {
    search: appliedSearch || undefined,
    status: statusFilter,
    page,
    limit: PAGE_LIMIT,
  };

  const recyclingQuery = useQuery({
    queryKey: ["operator-recycling", params],
    queryFn: () => fetchOperatorRecycling(params),
  });

  const hasActiveFilters = appliedSearch !== "" || statusFilter !== "ALL";

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  }

  function resetFilters() {
    setSearchInput("");
    setAppliedSearch("");
    setStatusFilter("ALL");
    setPage(1);
  }

  const data = recyclingQuery.data;
  const requests = data?.requests ?? [];
  const pagination = data?.pagination;
  const showInitialSkeleton = recyclingQuery.isPending;
  const showRefetching = recyclingQuery.isFetching && !recyclingQuery.isPending;
  const startItem = pagination ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const endItem = pagination ? Math.min(pagination.page * pagination.limit, pagination.total) : 0;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Recycling processing"
        title="Recycling Processing"
        description="After a customer's payment is confirmed, record recyclable and non-recyclable weights, select a recycling center, and mark each category processed. Complete the request when every category is processed."
      />

      <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-4 md:flex-row md:items-end"
        >
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="recycling-search">Search paid requests</Label>
            <div className="flex gap-2">
              <Input
                id="recycling-search"
                placeholder="Request number or customer name"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                className="h-9"
              />
              <Button type="submit" variant="secondary" className="shrink-0">
                <Search aria-hidden="true" />
                Search
              </Button>
            </div>
          </div>

          <div className="space-y-1.5 md:w-56">
            <Label htmlFor="recycling-status">Processing state</Label>
            <select
              id="recycling-status"
              className={SELECT_CLASS}
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as StatusFilter);
                setPage(1);
              }}
            >
              <option value="ALL">All paid requests</option>
              <option value="PAID">Awaiting recycling</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>

          {hasActiveFilters ? (
            <Button type="button" variant="ghost" className="w-fit shrink-0" onClick={resetFilters}>
              <RotateCcw aria-hidden="true" />
              Reset
            </Button>
          ) : null}
        </form>
      </div>

      {showInitialSkeleton ? <RecyclingTableSkeleton /> : null}

      {recyclingQuery.isError ? (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">Unable to load recycling requests</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {recyclingQuery.error instanceof Error
                ? recyclingQuery.error.message
                : "Something went wrong while fetching paid requests."}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void recyclingQuery.refetch();
              }}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </div>
        </div>
      ) : null}

      {!showInitialSkeleton && !recyclingQuery.isError && requests.length === 0 ? (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Recycle className="size-5" aria-hidden="true" />
            </span>
            <p className="font-heading text-lg font-semibold">
              {hasActiveFilters ? "No paid requests match your filters" : "No paid requests ready for recycling"}
            </p>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {hasActiveFilters
                ? "Try a different request number or customer name, change the processing state filter, or reset the filters."
                : "Once a customer completes payment for a request assigned to you, it will appear here so you can record recycling details and finish the request."}
            </p>
            {hasActiveFilters ? (
              <Button type="button" variant="outline" onClick={resetFilters}>
                <RotateCcw aria-hidden="true" />
                Clear filters
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {!showInitialSkeleton && !recyclingQuery.isError && requests.length > 0 && pagination ? (
        <div className="min-w-0 overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Request</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Pickup date</th>
                  <th className="px-4 py-3 font-medium">Recycling progress</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((request) => {
                  const processedCount = request.categories.filter(
                    (category) => category.processingStatus === "PROCESSED",
                  ).length;
                  const totalCount = request.categories.length;
                  const percent = totalCount === 0 ? 0 : Math.round((processedCount / totalCount) * 100);
                  const recycledWeight = request.categories.reduce(
                    (sum, category) => sum + (category.recyclableWeight ?? 0),
                    0,
                  );
                  return (
                    <tr
                      key={request.id}
                      className="border-b border-border/60 last:border-0 hover:bg-muted/20"
                    >
                      <td className="px-4 py-3.5 align-top">
                        <Link
                          href={`/operator/recycling/${request.id}`}
                          className="font-medium text-primary underline-offset-4 hover:underline"
                        >
                          {request.requestNumber}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {request.categories.map((category) => category.name).join(", ")}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-medium">{request.customer?.name ?? "Customer"}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {request.customer?.email ?? "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-medium">{formatDateOnly(request.pickup.preferredDate)}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {request.pickup.area.name}, {request.pickup.area.city}
                        </p>
                      </td>
                      <td className="min-w-[190px] px-4 py-3.5 align-top">
                        <p className="text-xs font-medium tabular-nums">
                          {processedCount} / {totalCount} categories processed
                        </p>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {recycledWeight > 0 ? `${formatWeight(recycledWeight)} recyclable` : "No recycling weights yet"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <RequestStatusBadge status={request.status} />
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <PaymentStatusBadge status={request.paymentStatus} />
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex justify-end">
                          {request.status === "PAID" ? (
                            <Button asChild size="sm">
                              <Link href={`/operator/recycling/${request.id}`}>
                                <Recycle aria-hidden="true" />
                                Record Recycling
                              </Link>
                            </Button>
                          ) : (
                            <Button asChild variant="ghost" size="sm">
                              <Link href={`/operator/recycling/${request.id}`}>
                                <Eye aria-hidden="true" />
                                View
                              </Link>
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col items-start justify-between gap-3 border-t border-border/60 px-4 py-3 text-sm sm:flex-row sm:items-center">
            <p className="text-muted-foreground">
              Showing{" "}
              <span className="font-medium text-foreground">
                {startItem}–{endItem}
              </span>{" "}
              of <span className="font-medium text-foreground">{pagination.total}</span>{" "}
              {pagination.total === 1 ? "paid request" : "paid requests"}
              {showRefetching ? " · Refreshing..." : ""}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!pagination.hasPreviousPage || showRefetching}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                <ChevronLeft aria-hidden="true" />
                Previous
              </Button>
              <span className="min-w-24 text-center text-xs text-muted-foreground">
                Page {pagination.page} of {Math.max(1, pagination.totalPages)}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!pagination.hasNextPage || showRefetching}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function RecyclingTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10" aria-busy="true">
      <div className="border-b border-border bg-muted/30 px-4 py-4">
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="space-y-4 p-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-44" />
            </div>
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-8 w-32 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
