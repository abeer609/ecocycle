"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  Info,
  Loader2,
  PackageCheck,
  Recycle,
  RefreshCw,
  Scale,
  type LucideIcon,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api";
import type { RequestCategoryItem } from "@/lib/customer-api";
import { formatDateOnly, formatWeight } from "@/lib/format";
import {
  completeOperatorRequest,
  fetchOperatorRecyclingCenters,
  fetchOperatorRequest,
  updateOperatorRecycling,
  type OperatorRecyclingCenter,
} from "@/lib/operator-api";
import { cn } from "@/lib/utils";

const WEIGHT_TOLERANCE = 0.001;

const SELECT_CLASS =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30";

function useRecyclingInvalidation(requestId: string) {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["operator-request", requestId] }),
      queryClient.invalidateQueries({ queryKey: ["operator-requests"] }),
      queryClient.invalidateQueries({ queryKey: ["operator-recycling"] }),
      queryClient.invalidateQueries({ queryKey: ["operator-dashboard"] }),
    ]);
  };
}

function ProcessingBadge({ status }: { status: "PENDING" | "PROCESSED" }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium",
        status === "PROCESSED"
          ? "border-primary/30 bg-primary/10 text-primary"
          : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
      )}
    >
      {status === "PROCESSED" ? "Processed" : "Pending processing"}
    </Badge>
  );
}

function SummaryTile({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
}) {
  return (
    <div className="min-w-0 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 font-heading text-xl font-semibold tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function RecyclingCategoryCard({
  requestId,
  category,
  centers,
  readOnly,
}: {
  requestId: string;
  category: RequestCategoryItem;
  centers: OperatorRecyclingCenter[];
  readOnly: boolean;
}) {
  const invalidate = useRecyclingInvalidation(requestId);
  const [recyclableWeight, setRecyclableWeight] = useState(
    category.recyclableWeight !== null ? String(category.recyclableWeight) : "",
  );
  const [nonRecyclableWeight, setNonRecyclableWeight] = useState(
    category.nonRecyclableWeight !== null ? String(category.nonRecyclableWeight) : "",
  );
  const [centerId, setCenterId] = useState(category.recyclingCenter?.id ?? "");
  const [notes, setNotes] = useState(category.processingNotes ?? "");
  const [clientError, setClientError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (input: {
      recyclableWeight: number;
      nonRecyclableWeight: number;
      recyclingCenterId: string | null;
      processingNotes?: string;
    }) =>
      updateOperatorRecycling(requestId, {
        categoryId: category.categoryId,
        ...input,
      }),
    onSuccess: async () => {
      await invalidate();
      toast.success(`Recycling recorded for ${category.name}`);
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to save recycling details.";
      setClientError(message);
      toast.error(message);
    },
  });

  const actualWeight = category.actualWeight;
  const recyclableValue = Number(recyclableWeight);
  const nonRecyclableValue = Number(nonRecyclableWeight);
  const bothEntered = recyclableWeight.trim() !== "" && nonRecyclableWeight.trim() !== "";
  const finiteValues =
    Number.isFinite(recyclableValue) &&
    Number.isFinite(nonRecyclableValue) &&
    recyclableValue >= 0 &&
    nonRecyclableValue >= 0;
  const sum = finiteValues ? recyclableValue + nonRecyclableValue : 0;
  const matchesActual =
    actualWeight !== null &&
    bothEntered &&
    finiteValues &&
    Math.abs(sum - actualWeight) <= WEIGHT_TOLERANCE;
  const canSave = actualWeight !== null && matchesActual && !readOnly;

  const validationMessage = !bothEntered
    ? "Enter both recyclable and non-recyclable weights."
    : !finiteValues
      ? "Weights must be non-negative numbers."
      : actualWeight === null
        ? "Actual collected weight is missing for this category."
        : !matchesActual
          ? `Recyclable + non-recyclable must equal the actual collected weight of ${formatWeight(actualWeight)}.`
          : null;

  const centerOptions = [...centers];
  if (
    category.recyclingCenter &&
    !centerOptions.some((center) => center.id === category.recyclingCenter?.id)
  ) {
    centerOptions.unshift({
      id: category.recyclingCenter.id,
      name: `${category.recyclingCenter.name} (current)`,
      description: null,
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSave) return;
    setClientError(null);
    mutation.mutate({
      recyclableWeight: recyclableValue,
      nonRecyclableWeight: nonRecyclableValue,
      recyclingCenterId: centerId || null,
      ...(notes.trim() ? { processingNotes: notes.trim() } : {}),
    });
  }

  return (
    <section className="min-w-0 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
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
            <h2 className="font-heading text-base font-semibold">{category.name}</h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
              <Scale className="size-3.5 shrink-0" aria-hidden="true" />
              Actual collected weight:{" "}
              <span className="font-medium text-foreground">
                {actualWeight !== null ? formatWeight(actualWeight) : "Not recorded"}
              </span>
            </p>
          </div>
        </div>
        <ProcessingBadge status={category.processingStatus} />
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor={`recyclable-${category.categoryId}`}>
              Recyclable weight (kg) <span className="text-destructive">*</span>
            </Label>
            <Input
              id={`recyclable-${category.categoryId}`}
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              placeholder="e.g. 15"
              value={recyclableWeight}
              onChange={(event) => {
                setRecyclableWeight(event.target.value);
                setClientError(null);
              }}
              disabled={readOnly || mutation.isPending}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`non-recyclable-${category.categoryId}`}>
              Non-recyclable weight (kg) <span className="text-destructive">*</span>
            </Label>
            <Input
              id={`non-recyclable-${category.categoryId}`}
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              placeholder="e.g. 5"
              value={nonRecyclableWeight}
              onChange={(event) => {
                setNonRecyclableWeight(event.target.value);
                setClientError(null);
              }}
              disabled={readOnly || mutation.isPending}
            />
          </div>
        </div>

        {actualWeight !== null ? (
          <div
            className={cn(
              "rounded-lg px-3 py-2 text-xs",
              matchesActual && bothEntered
                ? "bg-primary/10 text-primary"
                : "bg-muted/40 text-muted-foreground",
            )}
          >
            <p className="font-medium tabular-nums">
              Recyclable + non-recyclable: {bothEntered && finiteValues ? formatWeight(sum) : "—"}{" "}
              / {formatWeight(actualWeight)}
            </p>
            <p className="mt-0.5">
              {matchesActual
                ? "Matches the actual collected weight."
                : bothEntered && finiteValues
                  ? `Difference: ${formatWeight(Math.abs(actualWeight - sum))}`
                  : "Enter both weights to validate the split."}
            </p>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor={`center-${category.categoryId}`}>
              Recycling center <span className="text-muted-foreground">(optional)</span>
            </Label>
            <select
              id={`center-${category.categoryId}`}
              className={SELECT_CLASS}
              value={centerId}
              onChange={(event) => setCenterId(event.target.value)}
              disabled={readOnly || mutation.isPending}
            >
              <option value="">No recycling center</option>
              {centerOptions.map((center) => (
                <option key={center.id} value={center.id}>
                  {center.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`notes-${category.categoryId}`}>
              Processing notes <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id={`notes-${category.categoryId}`}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="e.g. Sorted and baled for recovery"
              rows={2}
              maxLength={500}
              disabled={readOnly || mutation.isPending}
              className="min-h-9"
            />
          </div>
        </div>

        {!readOnly && validationMessage && (bothEntered || mutation.isSuccess) ? (
          <p className="text-xs text-muted-foreground">{validationMessage}</p>
        ) : null}
        {clientError ? (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {clientError}
          </p>
        ) : null}

        {!readOnly ? (
          <div className="flex flex-col gap-3 border-t border-border/60 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Saving valid weights marks this category{" "}
              <span className="font-medium text-primary">PROCESSED</span>.
            </p>
            <Button type="submit" disabled={!canSave || mutation.isPending} className="shrink-0">
              {mutation.isPending ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 aria-hidden="true" />
              )}
              {category.processingStatus === "PROCESSED"
                ? "Update Recycling"
                : "Save Recycling & Mark Processed"}
            </Button>
          </div>
        ) : null}
      </form>
    </section>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading recycling details">
      <Skeleton className="h-4 w-28" />
      <div className="space-y-2 border-b border-border/60 pb-6">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-4 w-80" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  );
}

export function OperatorRecyclingDetail({ requestId }: { requestId: string }) {
  const [completeOpen, setCompleteOpen] = useState(false);
  const [completeError, setCompleteError] = useState<string | null>(null);

  const requestQuery = useQuery({
    queryKey: ["operator-request", requestId],
    queryFn: () => fetchOperatorRequest(requestId),
  });
  const centersQuery = useQuery({
    queryKey: ["operator-recycling-centers"],
    queryFn: fetchOperatorRecyclingCenters,
    staleTime: 60_000,
  });
  const invalidate = useRecyclingInvalidation(requestId);

  const completeMutation = useMutation({
    mutationFn: () => completeOperatorRequest(requestId),
    onSuccess: async () => {
      await invalidate();
      toast.success("Collection request marked completed");
      setCompleteOpen(false);
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to complete the collection request.";
      setCompleteError(message);
      toast.error(message);
    },
  });

  if (requestQuery.isPending || centersQuery.isPending) {
    return <DetailSkeleton />;
  }

  if (requestQuery.isError) {
    const notFound =
      requestQuery.error instanceof ApiError && requestQuery.error.status === 404;
    return (
      <div className="space-y-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
          <Link href="/operator/recycling">
            <ArrowLeft aria-hidden="true" />
            Back to recycling
          </Link>
        </Button>
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">
              {notFound ? "Request not available" : "Unable to load recycling details"}
            </p>
            <p className="max-w-md text-sm text-muted-foreground">
              {notFound
                ? "This collection request does not exist or is not assigned to your operator account."
                : requestQuery.error instanceof Error
                  ? requestQuery.error.message
                  : "Something went wrong while fetching this request."}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {!notFound ? (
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
              ) : null}
              <Button asChild variant="outline">
                <Link href="/operator/recycling">Back to recycling</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (centersQuery.isError) {
    return (
      <div className="space-y-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
          <Link href={`/operator/recycling`}>
            <ArrowLeft aria-hidden="true" />
            Back to recycling
          </Link>
        </Button>
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">Unable to load recycling centers</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {centersQuery.error instanceof Error
                ? centersQuery.error.message
                : "Something went wrong while fetching active recycling centers."}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void centersQuery.refetch();
              }}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const request = requestQuery.data;
  if (!request) return null;
  const centers = centersQuery.data ?? [];
  const status = request.status;

  if (request.paymentStatus !== "PAID" || (status !== "PAID" && status !== "COMPLETED")) {
    return (
      <div className="space-y-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
          <Link href="/operator/recycling">
            <ArrowLeft aria-hidden="true" />
            Back to recycling
          </Link>
        </Button>
        <DashboardPageHeader
          eyebrow="Recycling processing"
          title={`Recycling for ${request.requestNumber}`}
          description={`${request.customer?.name ?? "Customer"} · Actual weight ${formatWeight(request.categories.reduce((sum, category) => sum + (category.actualWeight ?? 0), 0))}`}
        />
        <div className="rounded-xl bg-card p-6 ring-1 ring-foreground/10">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-heading text-lg font-semibold">Recycling is not available yet</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Recycling can only be recorded after the customer&apos;s payment is confirmed. This
                request is currently {status.toLowerCase().replace(/_/g, " ")} with payment{" "}
                {request.paymentStatus.toLowerCase()}.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild variant="outline">
                  <Link href={`/operator/requests/${request.id}`}>View request details</Link>
                </Button>
                <Button asChild variant="ghost">
                  <Link href="/operator/recycling">Back to recycling list</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const categories = request.categories;
  const processedCount = categories.filter(
    (category) => category.processingStatus === "PROCESSED",
  ).length;
  const allProcessed = categories.length > 0 && processedCount === categories.length;
  const readOnly = status === "COMPLETED";
  const totalActual = categories.reduce((sum, category) => sum + (category.actualWeight ?? 0), 0);
  const totalRecyclable = categories.reduce(
    (sum, category) => sum + (category.recyclableWeight ?? 0),
    0,
  );
  const totalNonRecyclable = categories.reduce(
    (sum, category) => sum + (category.nonRecyclableWeight ?? 0),
    0,
  );

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
        <Link href="/operator/recycling">
          <ArrowLeft aria-hidden="true" />
          Back to recycling
        </Link>
      </Button>

      <DashboardPageHeader
        eyebrow="Recycling processing"
        title={`Recycling for ${request.requestNumber}`}
        description={`${request.customer?.name ?? "Customer"} · Pickup ${formatDateOnly(request.pickup.preferredDate)} · ${request.pickup.area.name}, ${request.pickup.area.city}`}
        actions={
          <Button asChild variant="outline">
            <Link href={`/operator/requests/${request.id}`}>View Request</Link>
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <RequestStatusBadge status={status} />
        <PaymentStatusBadge status={request.paymentStatus} />
      </div>

      {readOnly ? (
        <div className="flex items-start gap-3 rounded-xl border border-primary/25 bg-primary/5 p-4 text-sm">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <p className="font-medium text-primary">Collection request completed</p>
            <p className="mt-0.5 text-muted-foreground">
              All categories are processed and recycling records are now read-only. The customer and
              admin can view these details.
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryTile
          label="Total Actual Weight"
          value={formatWeight(totalActual)}
          hint="Collected weight across categories"
          icon={Scale}
        />
        <SummaryTile
          label="Recyclable Weight"
          value={formatWeight(totalRecyclable)}
          hint="Recorded recyclable weight"
          icon={Recycle}
        />
        <SummaryTile
          label="Non-Recyclable Weight"
          value={formatWeight(totalNonRecyclable)}
          hint="Recorded non-recyclable weight"
          icon={PackageCheck}
        />
      </div>

      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        {categories.map((category) => (
          <RecyclingCategoryCard
            key={category.categoryId}
            requestId={request.id}
            category={category}
            centers={centers}
            readOnly={readOnly}
          />
        ))}
      </div>

      {!readOnly ? (
        <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 className="font-heading text-base font-semibold">Complete Collection Request</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {processedCount} of {categories.length}{" "}
                {categories.length === 1 ? "category" : "categories"} processed. When every category
                is processed, you can mark this request completed and notify the customer.
              </p>
            </div>
            <Button
              type="button"
              disabled={!allProcessed}
              onClick={() => {
                setCompleteError(null);
                setCompleteOpen(true);
              }}
              className="shrink-0"
            >
              <CheckCircle2 aria-hidden="true" />
              Mark Request Completed
            </Button>
          </div>
          {!allProcessed ? (
            <p className="mt-3 rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
              Record valid recyclable and non-recyclable weights for every category to enable
              completion.
            </p>
          ) : null}
        </div>
      ) : null}

      {completeOpen ? (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !completeMutation.isPending) setCompleteOpen(false);
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Mark request completed</DialogTitle>
              <DialogDescription>
                Mark request {request.requestNumber} as completed? All {categories.length} waste
                categories are processed. The customer will be notified and recycling records will
                become read-only.
              </DialogDescription>
            </DialogHeader>
            {completeError ? (
              <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {completeError}
              </p>
            ) : null}
            <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCompleteOpen(false)}
                disabled={completeMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={() => completeMutation.mutate()}
                disabled={completeMutation.isPending}
              >
                {completeMutation.isPending ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCircle2 aria-hidden="true" />
                )}
                Mark Completed
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}
