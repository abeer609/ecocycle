"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  Eye,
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
import {
  fetchAdminRequests,
  type AdminRequestsParams,
} from "@/lib/admin-api";
import {
  PAYMENT_STATUSES,
  PAYMENT_STATUS_LABELS,
  REQUEST_STATUSES,
  REQUEST_STATUS_LABELS,
  type PaymentStatus,
  type RequestStatus,
} from "@/lib/constants";
import { formatCurrency, formatDateOnly } from "@/lib/format";

const PAGE_LIMIT = 8;

const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest request first" },
  { value: "createdAt:asc", label: "Oldest request first" },
  { value: "preferredDate:asc", label: "Pickup date: soonest" },
  { value: "preferredDate:desc", label: "Pickup date: latest" },
  { value: "estimatedFee:desc", label: "Highest estimated fee" },
  { value: "finalFee:desc", label: "Highest final fee" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];

const SELECT_CLASS =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30";

function parseSort(value: SortValue): {
  sortBy: AdminRequestsParams["sortBy"];
  sortOrder: AdminRequestsParams["sortOrder"];
} {
  const [sortBy, sortOrder] = value.split(":") as [
    NonNullable<AdminRequestsParams["sortBy"]>,
    NonNullable<AdminRequestsParams["sortOrder"]>,
  ];
  return { sortBy, sortOrder };
}

export function AdminRequestsList() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<RequestStatus | "ALL">("ALL");
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatus | "ALL">("ALL");
  const [sortValue, setSortValue] = useState<SortValue>("createdAt:desc");
  const [page, setPage] = useState(1);

  const { sortBy, sortOrder } = parseSort(sortValue);
  const params: AdminRequestsParams = {
    search: appliedSearch || undefined,
    status: statusFilter,
    paymentStatus: paymentFilter,
    sortBy,
    sortOrder,
    page,
    limit: PAGE_LIMIT,
  };

  const requestsQuery = useQuery({
    queryKey: ["admin-requests", params],
    queryFn: () => fetchAdminRequests(params),
  });

  const hasActiveFilters =
    appliedSearch !== "" ||
    statusFilter !== "ALL" ||
    paymentFilter !== "ALL" ||
    sortValue !== "createdAt:desc";

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  }

  function resetFilters() {
    setSearchInput("");
    setAppliedSearch("");
    setStatusFilter("ALL");
    setPaymentFilter("ALL");
    setSortValue("createdAt:desc");
    setPage(1);
  }

  const data = requestsQuery.data;
  const requests = data?.requests ?? [];
  const pagination = data?.pagination;
  const showInitialSkeleton = requestsQuery.isPending;
  const showRefetching = requestsQuery.isFetching && !requestsQuery.isPending;
  const startItem = pagination ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const endItem = pagination ? Math.min(pagination.page * pagination.limit, pagination.total) : 0;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Collection requests"
        title="Manage Collection Requests"
        description="Search by request number or customer name, filter by request and payment status, and open any request to approve, assign, reassign, reject, or cancel it."
      />

      <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-4 xl:flex-row xl:items-end"
        >
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="admin-requests-search">Search requests</Label>
            <div className="flex gap-2">
              <Input
                id="admin-requests-search"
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

          <div className="grid gap-3 sm:grid-cols-2 xl:w-[560px] xl:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="admin-requests-status">Request status</Label>
              <select
                id="admin-requests-status"
                className={SELECT_CLASS}
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value as RequestStatus | "ALL");
                  setPage(1);
                }}
              >
                <option value="ALL">All statuses</option>
                {REQUEST_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {REQUEST_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-requests-payment">Payment status</Label>
              <select
                id="admin-requests-payment"
                className={SELECT_CLASS}
                value={paymentFilter}
                onChange={(event) => {
                  setPaymentFilter(event.target.value as PaymentStatus | "ALL");
                  setPage(1);
                }}
              >
                <option value="ALL">All payments</option>
                {PAYMENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {PAYMENT_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2 xl:col-span-1">
              <Label htmlFor="admin-requests-sort">Sort by</Label>
              <select
                id="admin-requests-sort"
                className={SELECT_CLASS}
                value={sortValue}
                onChange={(event) => {
                  setSortValue(event.target.value as SortValue);
                  setPage(1);
                }}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {hasActiveFilters ? (
            <Button type="button" variant="ghost" className="w-fit shrink-0" onClick={resetFilters}>
              <RotateCcw aria-hidden="true" />
              Reset
            </Button>
          ) : null}
        </form>
      </div>

      {showInitialSkeleton ? <RequestsTableSkeleton /> : null}

      {requestsQuery.isError ? (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">Unable to load collection requests</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {requestsQuery.error instanceof Error
                ? requestsQuery.error.message
                : "Something went wrong while fetching collection requests."}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void requestsQuery.refetch();
              }}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </div>
        </div>
      ) : null}

      {!showInitialSkeleton && !requestsQuery.isError && requests.length === 0 ? (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ClipboardList className="size-5" aria-hidden="true" />
            </span>
            <p className="font-heading text-lg font-semibold">
              {hasActiveFilters ? "No requests match your filters" : "No collection requests yet"}
            </p>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {hasActiveFilters
                ? "Try a different request number or customer name, change the filters, or reset them."
                : "Once customers submit pickup requests, they will appear here for review and assignment."}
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

      {!showInitialSkeleton && !requestsQuery.isError && requests.length > 0 && pagination ? (
        <div className="min-w-0 overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Request</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Pickup</th>
                  <th className="px-4 py-3 font-medium">Categories</th>
                  <th className="px-4 py-3 font-medium">Fee</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((request) => (
                  <tr
                    key={request.id}
                    className="border-b border-border/60 last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-4 py-3.5 align-top">
                      <Link
                        href={`/admin/requests/${request.id}`}
                        className="font-medium text-primary underline-offset-4 hover:underline"
                      >
                        {request.requestNumber}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Submitted {formatDateOnly(request.createdAt)}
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
                        {request.pickup.timeSlot} · {request.pickup.area.name}
                      </p>
                    </td>
                    <td className="max-w-[220px] px-4 py-3.5 align-top">
                      <p className="line-clamp-2 text-muted-foreground">
                        {request.categories.map((category) => category.name).join(", ")}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top font-medium tabular-nums">
                      {formatCurrency(request.finalFee ?? request.estimatedFee)}
                      <p className="mt-0.5 text-xs font-normal text-muted-foreground">
                        {request.finalFee !== null ? "Final fee" : "Estimated"}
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
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/admin/requests/${request.id}`}>
                            <Eye aria-hidden="true" />
                            View
                          </Link>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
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
              {pagination.total === 1 ? "request" : "requests"}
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

function RequestsTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10" aria-busy="true">
      <div className="border-b border-border bg-muted/30 px-4 py-4">
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="space-y-4 p-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-28" />
            </div>
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-8 w-16 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
