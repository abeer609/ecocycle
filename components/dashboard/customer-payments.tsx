"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Eye,
  ReceiptText,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PAYMENT_STATUSES,
  PAYMENT_STATUS_LABELS,
  type PaymentStatus,
} from "@/lib/constants";
import { fetchMyPayments } from "@/lib/customer-api";
import { formatCurrency, formatDateTime } from "@/lib/format";

const PAGE_LIMIT = 8;

const SELECT_CLASS =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30";

export function CustomerPayments() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "ALL">("ALL");

  const params = { page, limit: PAGE_LIMIT, status: statusFilter };
  const paymentsQuery = useQuery({
    queryKey: ["my-payments", params],
    queryFn: () => fetchMyPayments(params),
  });

  const data = paymentsQuery.data;
  const payments = data?.payments ?? [];
  const pagination = data?.pagination;
  const showInitialSkeleton = paymentsQuery.isPending;
  const showRefetching = paymentsQuery.isFetching && !paymentsQuery.isPending;
  const hasFilter = statusFilter !== "ALL";
  const startItem = pagination ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const endItem = pagination ? Math.min(pagination.page * pagination.limit, pagination.total) : 0;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Billing history"
        title="Payment History"
        description="View every payment recorded for your collection requests, including transaction references, amounts, methods, and statuses."
        actions={
          <Button asChild variant="outline">
            <Link href="/dashboard/requests">View collection requests</Link>
          </Button>
        }
      />

      <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full max-w-xs space-y-1.5">
            <Label htmlFor="payments-status">Payment status</Label>
            <select
              id="payments-status"
              className={SELECT_CLASS}
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as PaymentStatus | "ALL");
                setPage(1);
              }}
            >
              <option value="ALL">All statuses</option>
              {PAYMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {PAYMENT_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>
          {hasFilter ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-fit"
              onClick={() => {
                setStatusFilter("ALL");
                setPage(1);
              }}
            >
              <RotateCcw aria-hidden="true" />
              Reset
            </Button>
          ) : null}
        </div>
      </div>

      {showInitialSkeleton ? <PaymentsTableSkeleton /> : null}

      {paymentsQuery.isError ? (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">Unable to load your payments</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {paymentsQuery.error instanceof Error
                ? paymentsQuery.error.message
                : "Something went wrong while fetching your payment history."}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void paymentsQuery.refetch();
              }}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </div>
        </div>
      ) : null}

      {!showInitialSkeleton && !paymentsQuery.isError && payments.length === 0 ? (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ReceiptText className="size-5" aria-hidden="true" />
            </span>
            <p className="font-heading text-lg font-semibold">
              {hasFilter ? "No payments match this status" : "No payments yet"}
            </p>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {hasFilter
                ? "Try clearing the status filter to see your complete payment history."
                : "Payments appear here after you pay the final collection fee for a collected request."}
            </p>
            {hasFilter ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setStatusFilter("ALL");
                  setPage(1);
                }}
              >
                <RotateCcw aria-hidden="true" />
                Clear filter
              </Button>
            ) : (
              <Button asChild variant="outline">
                <Link href="/dashboard/requests">View my requests</Link>
              </Button>
            )}
          </div>
        </div>
      ) : null}

      {!showInitialSkeleton && !paymentsQuery.isError && payments.length > 0 && pagination ? (
        <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Request</th>
                  <th className="px-4 py-3 font-medium">Transaction ID</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Method</th>
                  <th className="px-4 py-3 font-medium">Payment date</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="border-b border-border/60 last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-4 py-3.5 align-top">
                      <Link
                        href={`/dashboard/requests/${payment.requestId}`}
                        className="font-medium text-primary underline-offset-4 hover:underline"
                      >
                        {payment.requestNumber ?? "View request"}
                      </Link>
                    </td>
                    <td className="max-w-[220px] break-all px-4 py-3.5 align-top font-mono text-xs text-muted-foreground">
                      {payment.transactionId}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 align-top font-medium tabular-nums">
                      {formatCurrency(payment.amount)}
                    </td>
                    <td className="px-4 py-3.5 align-top text-muted-foreground">
                      {payment.method ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 align-top">
                      {formatDateTime(payment.paidAt ?? payment.createdAt)}
                      {!payment.paidAt && payment.createdAt ? (
                        <span className="block text-xs text-muted-foreground">Initiated</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <PaymentStatusBadge status={payment.status} />
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex justify-end">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/dashboard/payments/${payment.id}`}>
                            <Eye aria-hidden="true" />
                            View Details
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
              {pagination.total === 1 ? "payment" : "payments"}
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

function PaymentsTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10" aria-busy="true">
      <div className="border-b border-border bg-muted/30 px-4 py-4">
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="space-y-4 p-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="grid grid-cols-[1.2fr_1.2fr_0.7fr_0.7fr_1fr_0.8fr_90px] items-center gap-4"
          >
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-8 w-24 justify-self-end rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
