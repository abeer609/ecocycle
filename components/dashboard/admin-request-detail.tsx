"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Ban,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  CircleX,
  Clock3,
  CreditCard,
  Loader2,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  Recycle,
  RefreshCw,
  Scale,
  Truck,
  UserCog,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaymentStatusBadge, RequestStatusBadge } from "@/components/dashboard/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  approveAdminRequest,
  cancelAdminRequest,
  fetchAdminOperators,
  fetchAdminRequest,
  reassignAdminRequest,
  rejectAdminRequest,
} from "@/lib/admin-api";
import { CANCELLABLE_REQUEST_STATUSES } from "@/lib/constants";
import type { CollectionRequest } from "@/lib/customer-api";
import { formatCurrency, formatDateOnly, formatDateTime, formatWeight } from "@/lib/format";
import { cn } from "@/lib/utils";

const SELECT_CLASS =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30";

function formatRole(role: string | null): string | null {
  if (!role) return null;
  return role.charAt(0).toUpperCase() + role.slice(1);
}

function useRequestInvalidation(requestId: string) {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-request", requestId] }),
      queryClient.invalidateQueries({ queryKey: ["admin-requests"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-operators"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-operator"] }),
    ]);
  };
}

function useActiveOperators() {
  return useQuery({
    queryKey: ["admin-active-operators"],
    queryFn: () =>
      fetchAdminOperators({
        status: "active",
        sortBy: "name",
        sortOrder: "asc",
        limit: 100,
        page: 1,
      }),
    staleTime: 15_000,
  });
}

function OperatorSelectionField({
  id,
  label,
  value,
  onChange,
  excludeId,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  excludeId?: string;
  disabled?: boolean;
}) {
  const operatorsQuery = useActiveOperators();
  const operators = (operatorsQuery.data?.operators ?? []).filter(
    (operator) => operator.id !== excludeId,
  );

  if (operatorsQuery.isPending) {
    return (
      <div className="space-y-1.5">
        <Label htmlFor={id}>{label}</Label>
        <Skeleton className="h-9 w-full rounded-lg" />
      </div>
    );
  }

  if (operatorsQuery.isError) {
    return (
      <div className="space-y-2 rounded-lg bg-destructive/10 px-3 py-2.5 text-xs text-destructive">
        <p>
          {operatorsQuery.error instanceof Error
            ? operatorsQuery.error.message
            : "Unable to load active operators."}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void operatorsQuery.refetch();
          }}
        >
          <RefreshCw aria-hidden="true" />
          Retry
        </Button>
      </div>
    );
  }

  if (operators.length === 0) {
    return (
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-sm text-amber-800 dark:text-amber-200">
        {excludeId
          ? "No other active operators are available. Create or activate another operator before reassigning this request."
          : "No active operators are available. Create or activate an operator before approving this request."}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label} <span className="text-destructive">*</span>
      </Label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={SELECT_CLASS}
        disabled={disabled}
      >
        <option value="">Select an active operator</option>
        {operators.map((operator) => (
          <option key={operator.id} value={operator.id}>
            {operator.name} ({operator.email})
          </option>
        ))}
      </select>
      <p className="text-xs text-muted-foreground">
        Only active operators can be assigned to collection requests.
      </p>
    </div>
  );
}

function ApproveDialog({
  request,
  onClose,
}: {
  request: CollectionRequest;
  onClose: () => void;
}) {
  const [operatorId, setOperatorId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const invalidate = useRequestInvalidation(request.id);
  const mutation = useMutation({
    mutationFn: () => approveAdminRequest(request.id, operatorId),
    onSuccess: async () => {
      await invalidate();
      toast.success("Request approved and operator assigned");
      onClose();
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof Error ? mutationError.message : "Unable to approve the request.";
      setError(message);
      toast.error(message);
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!operatorId) {
      setError("Select an active operator to assign.");
      return;
    }
    setError(null);
    mutation.mutate();
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Approve and assign operator</DialogTitle>
          <DialogDescription>
            Approve request {request.requestNumber} from {request.customer?.name ?? "the customer"}{" "}
            and assign an active operator. The customer and operator will be notified.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <OperatorSelectionField
            id="approve-operator"
            label="Active operator"
            value={operatorId}
            onChange={(value) => {
              setOperatorId(value);
              setError(null);
            }}
            disabled={mutation.isPending}
          />
          {error ? (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          ) : null}
          <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 aria-hidden="true" />
              )}
              Approve &amp; Assign
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ReassignDialog({
  request,
  onClose,
}: {
  request: CollectionRequest;
  onClose: () => void;
}) {
  const [operatorId, setOperatorId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const invalidate = useRequestInvalidation(request.id);
  const mutation = useMutation({
    mutationFn: () => reassignAdminRequest(request.id, operatorId),
    onSuccess: async () => {
      await invalidate();
      toast.success("Operator reassigned");
      onClose();
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof Error ? mutationError.message : "Unable to reassign the request.";
      setError(message);
      toast.error(message);
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!operatorId) {
      setError("Select a new active operator to assign.");
      return;
    }
    setError(null);
    mutation.mutate();
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reassign operator</DialogTitle>
          <DialogDescription>
            Choose a new active operator for request {request.requestNumber}. Operators can only be
            reassigned before collection starts.
          </DialogDescription>
        </DialogHeader>
        <p className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          Currently assigned to{" "}
          <span className="font-medium text-foreground">
            {request.assignedOperator?.name ?? "no operator"}
          </span>
          . The previous operator, the new operator, and the customer will be notified.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <OperatorSelectionField
            id="reassign-operator"
            label="New operator"
            value={operatorId}
            onChange={(value) => {
              setOperatorId(value);
              setError(null);
            }}
            excludeId={request.assignedOperator?.id}
            disabled={mutation.isPending}
          />
          {error ? (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          ) : null}
          <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <UserCog aria-hidden="true" />
              )}
              Reassign operator
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RejectDialog({
  request,
  onClose,
}: {
  request: CollectionRequest;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const invalidate = useRequestInvalidation(request.id);
  const mutation = useMutation({
    mutationFn: () => rejectAdminRequest(request.id, reason.trim()),
    onSuccess: async () => {
      await invalidate();
      toast.success("Request rejected");
      onClose();
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof Error ? mutationError.message : "Unable to reject the request.";
      setError(message);
      toast.error(message);
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = reason.trim();
    if (trimmed.length < 3) {
      setError("Enter a rejection reason with at least 3 characters.");
      return;
    }
    setError(null);
    mutation.mutate();
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reject request</DialogTitle>
          <DialogDescription>
            Reject request {request.requestNumber} from {request.customer?.name ?? "the customer"}.
            The reason is saved on the request and the customer will be notified.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="reject-reason">
              Rejection reason <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="reject-reason"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setError(null);
              }}
              placeholder="Explain why this request cannot be accepted."
              rows={4}
              maxLength={500}
              disabled={mutation.isPending}
            />
          </div>
          {error ? (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          ) : null}
          <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <CircleX aria-hidden="true" />
              )}
              Reject request
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CancelDialog({
  request,
  onClose,
}: {
  request: CollectionRequest;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const invalidate = useRequestInvalidation(request.id);
  const mutation = useMutation({
    mutationFn: () => cancelAdminRequest(request.id, reason.trim() || undefined),
    onSuccess: async () => {
      await invalidate();
      toast.success("Request cancelled");
      onClose();
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof Error ? mutationError.message : "Unable to cancel the request.";
      setError(message);
      toast.error(message);
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    mutation.mutate();
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Cancel request</DialogTitle>
          <DialogDescription>
            Cancel request {request.requestNumber} for {request.customer?.name ?? "the customer"}?
            The customer and any assigned operator will be notified.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="cancel-reason">
              Cancellation reason <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="cancel-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Add a short note for the customer and operator."
              rows={3}
              maxLength={300}
              disabled={mutation.isPending}
            />
          </div>
          {error ? (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          ) : null}
          <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>
              Keep request
            </Button>
            <Button type="submit" variant="destructive" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Ban aria-hidden="true" />
              )}
              Cancel request
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading request details">
      <Skeleton className="h-4 w-28" />
      <div className="space-y-2 border-b border-border/60 pb-6">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.8fr_1fr]">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  );
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
      <h2 className="font-heading text-base font-semibold">{title}</h2>
      {description ? <p className="mt-0.5 text-sm text-muted-foreground">{description}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ProcessingBadge({ processed }: { processed: boolean }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium",
        processed
          ? "border-primary/30 bg-primary/10 text-primary"
          : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
      )}
    >
      {processed ? "Processed" : "Pending"}
    </Badge>
  );
}

function RequestDetailContent({
  request,
  onApprove,
  onReassign,
  onReject,
  onCancel,
}: {
  request: CollectionRequest;
  onApprove: () => void;
  onReassign: () => void;
  onReject: () => void;
  onCancel: () => void;
}) {
  const canApprove = request.status === "REQUESTED";
  const canReject = request.status === "REQUESTED";
  const canReassign = request.status === "APPROVED" || request.status === "SCHEDULED";
  const canCancel = CANCELLABLE_REQUEST_STATUSES.includes(request.status);
  const customer = request.customer;
  const operator = request.assignedOperator;
  const history = request.statusHistory;

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
        <Link href="/admin/requests">
          <ArrowLeft aria-hidden="true" />
          Back to requests
        </Link>
      </Button>

      <DashboardPageHeader
        eyebrow="Collection request"
        title={request.requestNumber}
        description={`Submitted by ${customer?.name ?? "Customer"} on ${formatDateTime(request.createdAt)}`}
        actions={
          <>
            {canApprove ? (
              <Button type="button" onClick={onApprove}>
                <CheckCircle2 aria-hidden="true" />
                Approve &amp; Assign
              </Button>
            ) : null}
            {canReject ? (
              <Button
                type="button"
                variant="outline"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={onReject}
              >
                <CircleX aria-hidden="true" />
                Reject
              </Button>
            ) : null}
            {canReassign ? (
              <Button type="button" variant="outline" onClick={onReassign}>
                <UserCog aria-hidden="true" />
                Reassign Operator
              </Button>
            ) : null}
            {canCancel ? (
              <Button type="button" variant="destructive" onClick={onCancel}>
                <Ban aria-hidden="true" />
                Cancel Request
              </Button>
            ) : null}
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <RequestStatusBadge status={request.status} />
        <PaymentStatusBadge status={request.paymentStatus} />
        {!canApprove && !canReassign && !canCancel ? (
          <span className="text-xs text-muted-foreground">
            No admin actions are available in this status.
          </span>
        ) : null}
      </div>

      {request.status === "REJECTED" ? (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <CircleX className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-medium text-destructive">Request rejected</p>
            <p className="mt-0.5 break-words text-muted-foreground">
              {request.rejectionReason ?? "No rejection reason was recorded."}
            </p>
          </div>
        </div>
      ) : null}

      {request.status === "CANCELLED" ? (
        <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/30 p-4 text-sm">
          <Ban className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-medium">Request cancelled</p>
            <p className="mt-0.5 break-words text-muted-foreground">
              {request.cancellation?.reason
                ? request.cancellation.reason
                : `Cancelled by ${formatRole(request.cancellation?.cancelledByRole ?? null)?.toLowerCase() ?? "the customer"}.`}
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Customer" description="The customer who submitted this request.">
          <dl className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5">
              <UserRound className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Name</dt>
                <dd className="break-words font-medium">{customer?.name ?? "Customer"}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Email</dt>
                <dd className="break-all font-medium">{customer?.email || "—"}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Phone</dt>
                <dd className="break-words font-medium">{customer?.phone ?? "—"}</dd>
              </div>
            </div>
          </dl>
        </SectionCard>

        <SectionCard title="Pickup Details" description="Where and when the customer wants collection.">
          <dl className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5">
              <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Preferred pickup</dt>
                <dd className="font-medium">
                  {formatDateOnly(request.pickup.preferredDate)} · {request.pickup.timeSlot}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Service area</dt>
                <dd className="font-medium">
                  {request.pickup.area.name}, {request.pickup.area.city}
                </dd>
                <dd className="mt-0.5 break-words text-muted-foreground">{request.pickup.address}</dd>
              </div>
            </div>
            {request.pickup.instructions ? (
              <div className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                <p className="font-medium text-foreground">Instructions</p>
                <p className="mt-1 break-words">{request.pickup.instructions}</p>
              </div>
            ) : null}
            {request.schedule ? (
              <div className="rounded-lg bg-secondary/50 px-3 py-2 text-xs">
                <p className="font-medium">Scheduled pickup</p>
                <p className="mt-1 text-muted-foreground">
                  {formatDateOnly(request.schedule.date)} · {request.schedule.timeSlot}
                </p>
              </div>
            ) : null}
            {request.collection ? (
              <div className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                <p className="font-medium text-foreground">Collection recorded</p>
                <p className="mt-1">{formatDateTime(request.collection.actualDate)}</p>
                {request.collection.notes ? (
                  <p className="mt-1 break-words">{request.collection.notes}</p>
                ) : null}
                {request.collection.proofImage ? (
                  <a
                    href={request.collection.proofImage}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block font-medium text-primary underline underline-offset-4"
                  >
                    View collection proof
                  </a>
                ) : null}
              </div>
            ) : null}
          </dl>
        </SectionCard>

        <SectionCard title="Assigned Operator" description="The operator responsible for this pickup.">
          {operator ? (
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 bg-cover bg-center text-sm font-semibold text-primary"
                  style={
                    operator.image
                      ? { backgroundImage: `url(${JSON.stringify(operator.image)})` }
                      : undefined
                  }
                >
                  {operator.image ? null : (
                    <Truck className="size-5" aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="break-words font-medium">{operator.name}</p>
                  <p className="break-all text-xs text-muted-foreground">{operator.email}</p>
                  <p className="text-xs text-muted-foreground">{operator.phone ?? "No phone"}</p>
                </div>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href={`/admin/operators/${operator.id}`}>
                  <UserCog aria-hidden="true" />
                  View operator details
                </Link>
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center rounded-lg border border-dashed border-border px-4 py-6 text-center">
              <PackageCheck className="size-5 text-muted-foreground" aria-hidden="true" />
              <p className="mt-2 font-medium">No operator assigned yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Approve this request to assign an active operator.
              </p>
            </div>
          )}
        </SectionCard>
      </div>

      <div className="grid min-w-0 gap-4 lg:grid-cols-[1.8fr_1fr]">
        <SectionCard
          title="Waste Categories & Processing"
          description={`${request.categories.length} ${request.categories.length === 1 ? "category" : "categories"} in this collection request.`}
        >
          <div className="divide-y divide-border/60">
            {request.categories.map((category) => {
              const processed = category.processingStatus === "PROCESSED";
              return (
                <div key={category.categoryId} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary/10 bg-cover bg-center text-primary ring-1 ring-border/60"
                        style={
                          category.image
                            ? { backgroundImage: `url(${JSON.stringify(category.image)})` }
                            : undefined
                        }
                      >
                        {category.image ? null : <Recycle className="size-5" aria-hidden="true" />}
                      </span>
                      <div className="min-w-0">
                        <p className="break-words font-medium">{category.name}</p>
                        {category.description ? (
                          <p className="mt-0.5 break-words text-xs text-muted-foreground">
                            {category.description}
                          </p>
                        ) : null}
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Scale className="size-3.5" aria-hidden="true" />
                            Estimated: {formatWeight(category.estimatedWeight)}
                          </span>
                          <span>Rate: {formatCurrency(category.unitPrice)} / kg</span>
                          {category.actualWeight !== null ? (
                            <span>Actual: {formatWeight(category.actualWeight)}</span>
                          ) : null}
                          {category.recyclableWeight !== null ? (
                            <span>Recycled: {formatWeight(category.recyclableWeight)}</span>
                          ) : null}
                          {category.nonRecyclableWeight !== null ? (
                            <span>Non-recycled: {formatWeight(category.nonRecyclableWeight)}</span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                      <ProcessingBadge processed={processed} />
                      {category.recyclingCenter ? (
                        <Badge variant="secondary" className="font-medium whitespace-normal text-left">
                          {category.recyclingCenter.name}
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                  {category.processingNotes ? (
                    <p className="mt-2 break-words rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">Processing notes:</span>{" "}
                      {category.processingNotes}
                    </p>
                  ) : null}
                  {category.wasteImage ? (
                    <div
                      role="img"
                      aria-label={`${category.name} waste photo`}
                      className="mt-3 h-28 w-full max-w-sm rounded-lg bg-muted bg-cover bg-center ring-1 ring-border/60"
                      style={{ backgroundImage: `url(${JSON.stringify(category.wasteImage)})` }}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        </SectionCard>

        <div className="min-w-0 space-y-4">
          <SectionCard title="Fees & Payment">
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Estimated fee</dt>
                <dd className="font-medium tabular-nums">{formatCurrency(request.estimatedFee)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Final fee</dt>
                <dd className="font-medium tabular-nums">
                  {request.finalFee !== null ? formatCurrency(request.finalFee) : "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Payment status</dt>
                <dd>
                  <PaymentStatusBadge status={request.paymentStatus} />
                </dd>
              </div>
            </dl>
            <p className="mt-4 flex items-start gap-2 rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
              <CreditCard className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Payments are completed by the customer from their dashboard. Collection requests
              with payment or collection records are never deleted.
            </p>
          </SectionCard>

          <SectionCard title="Status Timeline">
            {history.length === 0 ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock3 className="size-4" aria-hidden="true" />
                No status history recorded yet.
              </p>
            ) : (
              <ol className="space-y-4">
                {history.map((entry, index) => (
                  <li key={`${entry.status}-${entry.at}-${index}`} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-1.5 size-2.5 shrink-0 rounded-full",
                        index === history.length - 1
                          ? "bg-primary ring-4 ring-primary/15"
                          : "bg-border ring-4 ring-muted",
                      )}
                    />
                    <div className="min-w-0">
                      <RequestStatusBadge status={entry.status} />
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDateTime(entry.at)}
                        {entry.byRole ? ` · ${formatRole(entry.byRole)}` : ""}
                      </p>
                      {entry.note ? (
                        <p className="mt-1 break-words text-xs text-muted-foreground">
                          {entry.note}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

export function AdminRequestDetail({ requestId }: { requestId: string }) {
  const [approveOpen, setApproveOpen] = useState(false);
  const [reassignOpen, setReassignOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const requestQuery = useQuery({
    queryKey: ["admin-request", requestId],
    queryFn: () => fetchAdminRequest(requestId),
  });

  if (requestQuery.isPending) {
    return <DetailSkeleton />;
  }

  if (requestQuery.isError) {
    return (
      <div className="space-y-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
          <Link href="/admin/requests">
            <ArrowLeft aria-hidden="true" />
            Back to requests
          </Link>
        </Button>
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">Unable to load request details</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {requestQuery.error instanceof Error
                ? requestQuery.error.message
                : "Something went wrong while fetching this collection request."}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  void requestQuery.refetch();
                }}
              >
                <RefreshCw aria-hidden="true" />
                Try again
              </Button>
              <Button asChild variant="outline">
                <Link href="/admin/requests">Back to requests</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const request = requestQuery.data;
  if (!request) return null;

  return (
    <>
      <RequestDetailContent
        request={request}
        onApprove={() => setApproveOpen(true)}
        onReassign={() => setReassignOpen(true)}
        onReject={() => setRejectOpen(true)}
        onCancel={() => setCancelOpen(true)}
      />
      {approveOpen ? (
        <ApproveDialog request={request} onClose={() => setApproveOpen(false)} />
      ) : null}
      {reassignOpen ? (
        <ReassignDialog request={request} onClose={() => setReassignOpen(false)} />
      ) : null}
      {rejectOpen ? <RejectDialog request={request} onClose={() => setRejectOpen(false)} /> : null}
      {cancelOpen ? <CancelDialog request={request} onClose={() => setCancelOpen(false)} /> : null}
    </>
  );
}
