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
  Pencil,
  Power,
  PowerOff,
  RefreshCw,
  Scale,
  Trash2,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  OperatorDeleteDialog,
  OperatorFormDialog,
  OperatorStatusBadge,
  OperatorToggleDialog,
} from "@/components/dashboard/admin-operator-actions";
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
import { fetchAdminOperator, type AdminOperator } from "@/lib/admin-api";
import { formatCurrency, formatDateOnly, formatWeight } from "@/lib/format";

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function OperatorProfileCard({ operator }: { operator: AdminOperator }) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle className="text-base">Operator account</CardTitle>
        <CardDescription>Account details and current access status.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 bg-cover bg-center text-sm font-semibold text-primary"
            style={
              operator.image ? { backgroundImage: `url(${JSON.stringify(operator.image)})` } : undefined
            }
          >
            {operator.image ? null : getInitials(operator.name) || <UserRound className="size-5" />}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium">{operator.name}</p>
            <p className="truncate text-xs text-muted-foreground">{operator.email}</p>
          </div>
          <OperatorStatusBadge active={operator.active} />
        </div>

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground">Phone number</dt>
            <dd className="mt-0.5 font-medium">{operator.phone ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Account created</dt>
            <dd className="mt-0.5 font-medium">{formatDateOnly(operator.createdAt)}</dd>
          </div>
        </dl>

        {!operator.active ? (
          <p className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            This account is deactivated{operator.banReason ? `: ${operator.banReason}` : "."} It
            cannot sign in or receive new assignments until reactivated.
          </p>
        ) : null}

        <p className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          {operator.canDelete
            ? "This operator has no assigned collection records, so the account can be deleted."
            : "This operator has assigned collection records. Deactivate the account instead of deleting it to preserve collection history."}
        </p>
      </CardContent>
    </Card>
  );
}

function OperatorDetailSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading operator details">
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
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    </div>
  );
}

export function AdminOperatorDetail({ operatorId }: { operatorId: string }) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [toggleOpen, setToggleOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const detailQuery = useQuery({
    queryKey: ["admin-operator", operatorId],
    queryFn: () => fetchAdminOperator(operatorId),
  });

  if (detailQuery.isPending) {
    return <OperatorDetailSkeleton />;
  }

  if (detailQuery.isError) {
    return (
      <div className="space-y-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
          <Link href="/admin/operators">
            <ArrowLeft aria-hidden="true" />
            Back to operators
          </Link>
        </Button>
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">Unable to load operator details</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {detailQuery.error instanceof Error
                ? detailQuery.error.message
                : "Something went wrong while fetching this operator."}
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
                <Link href="/admin/operators">Back to operators</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const data = detailQuery.data;
  if (!data) return null;
  const { operator, assignedRequests } = data;

  const cards = [
    {
      label: "Assigned Requests",
      value: operator.stats.assignedRequests,
      hint: "Total requests assigned",
      icon: ListChecks,
    },
    {
      label: "Active Requests",
      value: operator.stats.activeRequests,
      hint: "Approved or scheduled",
      icon: Clock3,
    },
    {
      label: "Completed Requests",
      value: operator.stats.completedRequests,
      hint: "Fully processed requests",
      icon: CheckCircle2,
    },
    {
      label: "Total Collected",
      value: formatWeight(operator.stats.totalCollectedWeight),
      hint: "Actual weight collected",
      icon: Scale,
    },
  ];

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
        <Link href="/admin/operators">
          <ArrowLeft aria-hidden="true" />
          Back to operators
        </Link>
      </Button>

      <DashboardPageHeader
        eyebrow="Operator details"
        title={operator.name}
        description={`${operator.email}${operator.phone ? ` · ${operator.phone}` : ""}`}
        actions={
          <>
            <Button type="button" variant="outline" onClick={() => setFormOpen(true)}>
              <Pencil aria-hidden="true" />
              Edit operator
            </Button>
            <Button type="button" variant="outline" onClick={() => setToggleOpen(true)}>
              {operator.active ? (
                <PowerOff aria-hidden="true" />
              ) : (
                <Power aria-hidden="true" />
              )}
              {operator.active ? "Deactivate" : "Activate"}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={!operator.canDelete}
              title={
                operator.canDelete
                  ? "Delete operator account"
                  : "Has assigned requests — deactivate instead"
              }
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 aria-hidden="true" />
              Delete
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="min-w-0 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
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
        <OperatorProfileCard operator={operator} />

        <div className="min-w-0 rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="border-b border-border/60 px-4 py-4 sm:px-5">
            <h2 className="font-heading text-base font-semibold">Assigned Collection Requests</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Every collection request currently or previously assigned to this operator.
            </p>
          </div>

          {assignedRequests.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
              <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <CalendarDays className="size-5" aria-hidden="true" />
              </span>
              <p className="font-heading text-base font-semibold">No assigned requests yet</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Requests approved and assigned to this operator will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Request</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Pickup date</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Payment</th>
                    <th className="px-4 py-3 text-right font-medium">View</th>
                  </tr>
                </thead>
                <tbody>
                  {assignedRequests.map((request) => (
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
                        <p className="font-medium">{request.customer?.name ?? "Customer"}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {request.pickup.area.name}, {request.pickup.area.city}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p>{formatDateOnly(request.pickup.preferredDate)}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {request.pickup.timeSlot}
                        </p>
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

      {formOpen ? (
        <OperatorFormDialog operator={operator} onClose={() => setFormOpen(false)} />
      ) : null}
      {toggleOpen ? (
        <OperatorToggleDialog operator={operator} onClose={() => setToggleOpen(false)} />
      ) : null}
      {deleteOpen ? (
        <OperatorDeleteDialog
          operator={operator}
          onClose={() => setDeleteOpen(false)}
          onDeleted={() => router.push("/admin/operators")}
        />
      ) : null}
    </div>
  );
}
