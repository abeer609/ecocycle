"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Eye,
  ListChecks,
  ReceiptText,
  RefreshCw,
  UserRound,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { AccountStatusBadge } from "@/components/dashboard/account-status-badge";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaymentStatusBadge, RequestStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchAdminCustomer, type AdminCustomer } from "@/lib/admin-api";
import { formatCurrency, formatDateOnly, formatDateTime } from "@/lib/format";

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function CustomerProfileCard({ customer }: { customer: AdminCustomer }) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle className="text-base">Customer account</CardTitle>
        <CardDescription>Profile details and current account status.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 bg-cover bg-center text-sm font-semibold text-primary"
            style={
              customer.image ? { backgroundImage: `url(${JSON.stringify(customer.image)})` } : undefined
            }
          >
            {customer.image ? null : getInitials(customer.name) || <UserRound className="size-5" />}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium">{customer.name}</p>
            <p className="truncate text-xs text-muted-foreground">{customer.email}</p>
          </div>
          <AccountStatusBadge active={customer.active} />
        </div>

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground">Phone number</dt>
            <dd className="mt-0.5 font-medium">{customer.phone ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Account created</dt>
            <dd className="mt-0.5 font-medium">{formatDateOnly(customer.createdAt)}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-muted-foreground">Customer ID</dt>
            <dd className="mt-0.5 break-all font-mono text-xs font-medium">{customer.id}</dd>
          </div>
        </dl>

        {!customer.active ? (
          <p className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            This account is inactive{customer.banReason ? `: ${customer.banReason}` : "."} It cannot
            sign in until it is reactivated.
          </p>
        ) : null}

        <p className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          Customer accounts are self-registered through the website. Their collection requests and
          payments are shown alongside this profile for review.
        </p>
      </CardContent>
    </Card>
  );
}

function CustomerDetailSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading customer details">
      <div className="space-y-2 border-b border-border/60 pb-6">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.1fr_1.9fr]">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

export function AdminCustomerDetail({ customerId }: { customerId: string }) {
  const detailQuery = useQuery({
    queryKey: ["admin-customer", customerId],
    queryFn: () => fetchAdminCustomer(customerId),
  });

  if (detailQuery.isPending) {
    return <CustomerDetailSkeleton />;
  }

  if (detailQuery.isError) {
    return (
      <div className="space-y-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
          <Link href="/admin/customers">
            <ArrowLeft aria-hidden="true" />
            Back to customers
          </Link>
        </Button>
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">Unable to load customer details</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {detailQuery.error instanceof Error
                ? detailQuery.error.message
                : "Something went wrong while fetching this customer."}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  void detailQuery.refetch();
                }}
              >
                <RefreshCw aria-hidden="true" />
                Try again
              </Button>
              <Button asChild variant="outline">
                <Link href="/admin/customers">Back to customers</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const data = detailQuery.data;
  if (!data) return null;
  const { customer, requests, payments } = data;

  const cards = [
    {
      label: "Total Requests",
      value: customer.stats.totalRequests,
      hint: "All collection requests submitted",
      icon: ListChecks,
    },
    {
      label: "Active Requests",
      value: customer.stats.activeRequests,
      hint: "Not completed, rejected, or cancelled",
      icon: Clock3,
    },
    {
      label: "Completed Requests",
      value: customer.stats.completedRequests,
      hint: "Fully processed requests",
      icon: CheckCircle2,
    },
    {
      label: "Total Paid",
      value: formatCurrency(customer.stats.totalPaid),
      hint: "Verified payments received",
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
        <Link href="/admin/customers">
          <ArrowLeft aria-hidden="true" />
          Back to customers
        </Link>
      </Button>

      <DashboardPageHeader
        eyebrow="Customer details"
        title={customer.name}
        description={`${customer.email}${customer.phone ? ` · ${customer.phone}` : ""}`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="min-w-0 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2 truncate font-heading text-2xl font-semibold tabular-nums">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{card.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_1.9fr]">
        <CustomerProfileCard customer={customer} />

        <div className="min-w-0 rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="border-b border-border/60 px-4 py-4 sm:px-5">
            <h2 className="font-heading text-base font-semibold">Collection Requests</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Every collection request submitted by this customer, newest first.
            </p>
          </div>

          {requests.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
              <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <CalendarDays className="size-5" aria-hidden="true" />
              </span>
              <p className="font-heading text-base font-semibold">No collection requests yet</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Requests submitted by this customer will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Request</th>
                    <th className="px-4 py-3 font-medium">Pickup date</th>
                    <th className="px-4 py-3 font-medium">Operator</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Payment</th>
                    <th className="px-4 py-3 text-right font-medium">View</th>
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
                          {formatCurrency(request.finalFee ?? request.estimatedFee)} ·{" "}
                          {request.finalFee !== null ? "final fee" : "estimated fee"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p>{formatDateOnly(request.pickup.preferredDate)}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {request.pickup.area.name}, {request.pickup.area.city}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        {request.assignedOperator ? (
                          <>
                            <Link
                              href={`/admin/operators/${request.assignedOperator.id}`}
                              className="font-medium text-primary underline-offset-4 hover:underline"
                            >
                              {request.assignedOperator.name}
                            </Link>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {request.assignedOperator.email}
                            </p>
                          </>
                        ) : (
                          <span className="text-muted-foreground">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <RequestStatusBadge status={request.status} />
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <PaymentStatusBadge status={request.paymentStatus} />
                      </td>
                      <td className="px-4 py-3.5 align-top text-right">
                        <Button asChild variant="ghost" size="icon-sm">
                          <Link
                            href={`/admin/requests/${request.id}`}
                            aria-label={`View request ${request.requestNumber}`}
                            title="View request"
                          >
                            <Eye aria-hidden="true" />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="min-w-0 overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
        <div className="border-b border-border/60 px-4 py-4 sm:px-5">
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold">
            <ReceiptText className="size-4 text-primary" aria-hidden="true" />
            Payment History
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Every payment attempt recorded for this customer, including failed or pending attempts.
          </p>
        </div>

        {payments.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Wallet className="size-5" aria-hidden="true" />
            </span>
            <p className="font-heading text-base font-semibold">No payments yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Payment attempts for collection requests submitted by this customer will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Transaction ID</th>
                  <th className="px-4 py-3 font-medium">Request</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Method</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">View</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="border-b border-border/60 last:border-0 hover:bg-muted/20"
                  >
                    <td className="max-w-[240px] break-all px-4 py-3.5 align-top font-mono text-xs text-muted-foreground">
                      {payment.transactionId}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      {payment.requestNumber ? (
                        <Link
                          href={`/admin/requests/${payment.requestId}`}
                          className="font-medium text-primary underline-offset-4 hover:underline"
                        >
                          {payment.requestNumber}
                        </Link>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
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
                    <td className="px-4 py-3.5 align-top text-right">
                      <Button asChild variant="ghost" size="icon-sm">
                        <Link
                          href={`/admin/requests/${payment.requestId}`}
                          aria-label={`View request ${payment.requestNumber ?? payment.requestId}`}
                          title="View request"
                        >
                          <Eye aria-hidden="true" />
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
