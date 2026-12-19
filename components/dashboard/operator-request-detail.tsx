"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  Clock3,
  CreditCard,
  Info,
  Loader2,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  Recycle,
  RefreshCw,
  Scale,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ImageUpload } from "@/components/ui/image-upload";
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
import { TIME_SLOTS } from "@/lib/constants";
import type { CollectionRequest, RequestCategoryItem } from "@/lib/customer-api";
import {
  formatCurrency,
  formatDateOnly,
  formatWeight,
  getTodayDateInput,
} from "@/lib/format";
import {
  collectOperatorRequest,
  confirmOperatorFinalFee,
  fetchOperatorRequest,
  scheduleOperatorRequest,
} from "@/lib/operator-api";
import { cn } from "@/lib/utils";

const SELECT_CLASS =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30";

function toDateInput(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function useRequestInvalidation(requestId: string) {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["operator-request", requestId] }),
      queryClient.invalidateQueries({ queryKey: ["operator-requests"] }),
      queryClient.invalidateQueries({ queryKey: ["operator-dashboard"] }),
      queryClient.invalidateQueries({ queryKey: ["operator-recycling"] }),
    ]);
  };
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

function StatCard({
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
    <div className="min-w-0 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 truncate font-heading text-2xl font-semibold tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function ScheduleForm({
  request,
  rescheduling = false,
  onSaved,
  onCancel,
}: {
  request: CollectionRequest;
  rescheduling?: boolean;
  onSaved?: () => void;
  onCancel?: () => void;
}) {
  const invalidate = useRequestInvalidation(request.id);
  const [date, setDate] = useState(
    toDateInput(request.schedule?.date ?? request.pickup.preferredDate),
  );
  const [timeSlot, setTimeSlot] = useState(request.schedule?.timeSlot ?? request.pickup.timeSlot);
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () => scheduleOperatorRequest(request.id, { date, timeSlot }),
    onSuccess: async () => {
      await invalidate();
      toast.success(rescheduling ? "Pickup schedule updated" : "Pickup schedule confirmed");
      onSaved?.();
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to save the pickup schedule.";
      setError(message);
      toast.error(message);
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!date) {
      setError("Select a confirmed pickup date.");
      return;
    }
    if (date < getTodayDateInput()) {
      setError("Pickup date cannot be in the past.");
      return;
    }
    if (!timeSlot) {
      setError("Select a pickup time slot.");
      return;
    }
    setError(null);
    mutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="schedule-date">
            Confirmed pickup date <span className="text-destructive">*</span>
          </Label>
          <Input
            id="schedule-date"
            type="date"
            min={getTodayDateInput()}
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setError(null);
            }}
            disabled={mutation.isPending}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="schedule-time-slot">
            Pickup time slot <span className="text-destructive">*</span>
          </Label>
          <select
            id="schedule-time-slot"
            className={SELECT_CLASS}
            value={timeSlot}
            onChange={(event) => {
              setTimeSlot(event.target.value);
              setError(null);
            }}
            disabled={mutation.isPending}
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot.value} value={slot.value}>
                {slot.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
        Customer preferred: {formatDateOnly(request.pickup.preferredDate)} ·{" "}
        {request.pickup.timeSlot}. Saving the confirmed schedule moves the request to Scheduled and
        notifies the customer.
      </p>
      {error ? (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      ) : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel} disabled={mutation.isPending}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <CalendarClock aria-hidden="true" />
          )}
          {rescheduling ? "Update Pickup Schedule" : "Save & Confirm Schedule"}
        </Button>
      </div>
    </form>
  );
}

function CollectionForm({ request }: { request: CollectionRequest }) {
  const invalidate = useRequestInvalidation(request.id);
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [collectionDate, setCollectionDate] = useState(getTodayDateInput());
  const [proofImage, setProofImage] = useState("");
  const [notes, setNotes] = useState("");
  const [imageUploading, setImageUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (input: Parameters<typeof collectOperatorRequest>[1]) =>
      collectOperatorRequest(request.id, input),
    onSuccess: async () => {
      await invalidate();
      toast.success("Waste collection recorded and final fee calculated");
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to record waste collection.";
      setError(message);
      toast.error(message);
    },
  });

  const parsedWeights = request.categories.map((category) => ({
    category,
    weight: Number(weights[category.categoryId] ?? ""),
  }));
  const previewTotal = parsedWeights.reduce((sum, item) => {
    if (!Number.isFinite(item.weight) || item.weight <= 0) return sum;
    return sum + item.weight * item.category.unitPrice;
  }, 0);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    for (const category of request.categories) {
      const weight = Number(weights[category.categoryId] ?? "");
      if (!Number.isFinite(weight) || weight <= 0) {
        setError(`Enter the actual collected weight for ${category.name}.`);
        return;
      }
    }
    if (!collectionDate) {
      setError("Select the collection date.");
      return;
    }
    if (collectionDate > getTodayDateInput()) {
      setError("Collection date cannot be in the future.");
      return;
    }

    setError(null);
    mutation.mutate({
      categories: request.categories.map((category) => ({
        categoryId: category.categoryId,
        actualWeight: Number(weights[category.categoryId]),
      })),
      collectionDate,
      ...(proofImage ? { proofImage } : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="space-y-3">
        {request.categories.map((category) => (
          <div
            key={category.categoryId}
            className="grid gap-3 rounded-lg border border-border/70 bg-background p-3 sm:grid-cols-[1fr_180px] sm:items-end"
          >
            <div className="min-w-0">
              <p className="font-medium">{category.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Estimated {formatWeight(category.estimatedWeight)} · Saved rate{" "}
                {formatCurrency(category.unitPrice)} / kg
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`actual-weight-${category.categoryId}`}>
                Actual weight (kg) <span className="text-destructive">*</span>
              </Label>
              <Input
                id={`actual-weight-${category.categoryId}`}
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                placeholder="e.g. 2.5"
                value={weights[category.categoryId] ?? ""}
                onChange={(event) => {
                  setWeights((current) => ({
                    ...current,
                    [category.categoryId]: event.target.value,
                  }));
                  setError(null);
                }}
                disabled={mutation.isPending}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="collection-date">
            Collection date <span className="text-destructive">*</span>
          </Label>
          <Input
            id="collection-date"
            type="date"
            max={getTodayDateInput()}
            value={collectionDate}
            onChange={(event) => {
              setCollectionDate(event.target.value);
              setError(null);
            }}
            disabled={mutation.isPending}
          />
        </div>
        <div className="rounded-lg bg-secondary/40 px-3 py-2">
          <p className="text-xs text-muted-foreground">Final fee preview (backend recalculates)</p>
          <p className="mt-0.5 font-heading text-lg font-semibold tabular-nums">
            {previewTotal > 0 ? formatCurrency(previewTotal) : "—"}
          </p>
        </div>
      </div>

      <ImageUpload
        purpose="proof"
        value={proofImage}
        onChange={setProofImage}
        onUploadingChange={setImageUploading}
        label="Collection proof image (optional)"
        description="JPEG, PNG, or WebP up to 5MB."
        disabled={mutation.isPending}
      />

      <div className="space-y-1.5">
        <Label htmlFor="collection-notes">
          Collection notes <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="collection-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Add notes about the pickup, access, or collected waste."
          rows={3}
          maxLength={500}
          disabled={mutation.isPending}
        />
      </div>

      {error ? (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      ) : null}

      <div className="flex justify-end">
        <Button type="submit" disabled={mutation.isPending || imageUploading}>
          {mutation.isPending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <PackageCheck aria-hidden="true" />
          )}
          Save Collection Record
        </Button>
      </div>
    </form>
  );
}

function FeeBreakdown({ categories }: { categories: RequestCategoryItem[] }) {
  return (
    <div className="divide-y divide-border/60 rounded-lg border border-border/70">
      {categories.map((category) => {
        const weight = category.actualWeight ?? 0;
        return (
          <div key={category.categoryId} className="flex items-start justify-between gap-3 px-3 py-2.5 text-sm">
            <div className="min-w-0">
              <p className="font-medium">{category.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                {formatWeight(weight)} × {formatCurrency(category.unitPrice)} / kg
              </p>
            </div>
            <p className="shrink-0 font-medium tabular-nums">
              {formatCurrency(Math.round((weight * category.unitPrice + Number.EPSILON) * 100) / 100)}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function ConfirmFeeDialog({
  request,
  onClose,
}: {
  request: CollectionRequest;
  onClose: () => void;
}) {
  const invalidate = useRequestInvalidation(request.id);
  const mutation = useMutation({
    mutationFn: () => confirmOperatorFinalFee(request.id),
    onSuccess: async () => {
      await invalidate();
      toast.success("Final fee confirmed — awaiting customer payment");
      onClose();
    },
    onError: (mutationError) => {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to confirm the final fee.",
      );
    },
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Confirm final collection fee</DialogTitle>
          <DialogDescription>
            Confirm the final amount for request {request.requestNumber}. The customer will be
            notified and the request will move to Awaiting Payment.
          </DialogDescription>
        </DialogHeader>
        <FeeBreakdown categories={request.categories} />
        <div className="flex items-center justify-between gap-3 rounded-lg bg-secondary/50 px-3 py-2.5">
          <span className="text-sm font-medium">Final fee (calculated by backend)</span>
          <span className="font-heading text-lg font-semibold tabular-nums">
            {request.finalFee !== null ? formatCurrency(request.finalFee) : "—"}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          This amount uses the saved unit price for each category and the actual collected weight.
          It cannot be edited manually.
        </p>
        <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button type="button" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
            {mutation.isPending ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <CheckCircle2 aria-hidden="true" />
            )}
            Confirm Final Amount
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading assigned request">
      <Skeleton className="h-4 w-28" />
      <div className="space-y-2 border-b border-border/60 pb-6">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-80 w-full rounded-xl" />
    </div>
  );
}

function RequestDetailContent({ request }: { request: CollectionRequest }) {
  const [showReschedule, setShowReschedule] = useState(false);
  const [confirmFeeOpen, setConfirmFeeOpen] = useState(false);

  const customer = request.customer;
  const totalEstimatedWeight = request.categories.reduce(
    (sum, category) => sum + category.estimatedWeight,
    0,
  );
  const totalActualWeight = request.categories.reduce(
    (sum, category) => sum + (category.actualWeight ?? 0),
    0,
  );
  const totalRecycledWeight = request.categories.reduce(
    (sum, category) => sum + (category.recyclableWeight ?? 0),
    0,
  );
  const processedCount = request.categories.filter(
    (category) => category.processingStatus === "PROCESSED",
  ).length;

  const status = request.status;
  const showRecyclingAction = status === "PAID" || status === "COMPLETED";

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
        <Link href="/operator/requests">
          <ArrowLeft aria-hidden="true" />
          Back to assigned requests
        </Link>
      </Button>

      <DashboardPageHeader
        eyebrow="Assigned request"
        title={request.requestNumber}
        description={`${customer?.name ?? "Customer"} · Preferred pickup ${formatDateOnly(request.pickup.preferredDate)} (${request.pickup.timeSlot})`}
        actions={
          showRecyclingAction ? (
            <Button asChild variant={status === "PAID" ? "default" : "outline"}>
              <Link href={`/operator/recycling/${request.id}`}>
                <Recycle aria-hidden="true" />
                {status === "PAID" ? "Record Recycling" : "View Recycling"}
              </Link>
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <RequestStatusBadge status={status} />
        <PaymentStatusBadge status={request.paymentStatus} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Estimated Weight"
          value={formatWeight(totalEstimatedWeight)}
          hint={`${request.categories.length} selected ${request.categories.length === 1 ? "category" : "categories"}`}
          icon={Scale}
        />
        <StatCard
          label="Actual Collected Weight"
          value={request.collection ? formatWeight(totalActualWeight) : "—"}
          hint={request.collection ? "Recorded after pickup" : "Pending collection"}
          icon={PackageCheck}
        />
        <StatCard
          label="Final Fee"
          value={request.finalFee !== null ? formatCurrency(request.finalFee) : "—"}
          hint={request.finalFee !== null ? "Calculated from actual weight" : `Estimated ${formatCurrency(request.estimatedFee)}`}
          icon={CreditCard}
        />
        <StatCard
          label="Recycling Progress"
          value={`${processedCount} / ${request.categories.length}`}
          hint={
            totalRecycledWeight > 0
              ? `${formatWeight(totalRecycledWeight)} recycled`
              : "Waste categories processed"
          }
          icon={Recycle}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Customer Information" description="Contact details for this pickup.">
          <dl className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5">
              <UserRound className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Customer name</dt>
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

        <SectionCard title="Pickup Information" description="Address, preferred time, and instructions.">
          <dl className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Pickup address</dt>
                <dd className="break-words font-medium">{request.pickup.address}</dd>
                <dd className="mt-0.5 text-xs text-muted-foreground">
                  {request.pickup.area.name}, {request.pickup.area.city}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <CalendarClock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Preferred pickup</dt>
                <dd className="font-medium">
                  {formatDateOnly(request.pickup.preferredDate)} · {request.pickup.timeSlot}
                </dd>
                {request.schedule ? (
                  <dd className="mt-1 rounded-lg bg-secondary/50 px-2.5 py-1.5 text-xs">
                    Confirmed: {formatDateOnly(request.schedule.date)} · {request.schedule.timeSlot}
                  </dd>
                ) : null}
              </div>
            </div>
            <div className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
              <p className="font-medium text-foreground">Customer instructions</p>
              <p className="mt-1 break-words">
                {request.pickup.instructions ?? "No additional instructions provided."}
              </p>
            </div>
            {request.collection ? (
              <div className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                <p className="font-medium text-foreground">Collection record</p>
                <p className="mt-1">Collected on {formatDateOnly(request.collection.actualDate)}</p>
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

        <SectionCard title="Waste Categories" description="Estimated and actual weights with saved rates.">
          <div className="divide-y divide-border/60">
            {request.categories.map((category) => (
              <div key={category.categoryId} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary/10 bg-cover bg-center text-primary ring-1 ring-border/60"
                      style={
                        category.image
                          ? { backgroundImage: `url(${JSON.stringify(category.image)})` }
                          : undefined
                      }
                    >
                      {category.image ? null : <Recycle className="size-4" aria-hidden="true" />}
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium">{category.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Est. {formatWeight(category.estimatedWeight)} ·{" "}
                        {formatCurrency(category.unitPrice)} / kg
                      </p>
                      {category.actualWeight !== null ? (
                        <p className="text-xs font-medium">Actual: {formatWeight(category.actualWeight)}</p>
                      ) : null}
                    </div>
                  </div>
                  {category.actualWeight !== null ? (
                    <ProcessingBadge status={category.processingStatus} />
                  ) : null}
                </div>
                {category.description ? (
                  <p className="mt-2 break-words text-xs text-muted-foreground">
                    {category.description}
                  </p>
                ) : null}
                {category.wasteImage ? (
                  <div
                    role="img"
                    aria-label={`${category.name} customer photo`}
                    className="mt-2 h-20 w-full max-w-xs rounded-lg bg-muted bg-cover bg-center ring-1 ring-border/60"
                    style={{ backgroundImage: `url(${JSON.stringify(category.wasteImage)})` }}
                  />
                ) : null}
                {category.recyclableWeight !== null || category.nonRecyclableWeight !== null ? (
                  <div className="mt-2 space-y-1 rounded-lg bg-muted/40 px-2.5 py-2 text-xs text-muted-foreground">
                    <p>
                      Recyclable {formatWeight(category.recyclableWeight ?? 0)} · Non-recyclable{" "}
                      {formatWeight(category.nonRecyclableWeight ?? 0)}
                    </p>
                    {category.recyclingCenter ? <p>Center: {category.recyclingCenter.name}</p> : null}
                    {category.processingNotes ? (
                      <p className="break-words">Notes: {category.processingNotes}</p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {status === "APPROVED" ? (
        <SectionCard
          title="Step 2: Confirm Pickup Schedule"
          description="Select the confirmed pickup date and time slot. This moves the request to Scheduled and notifies the customer."
        >
          <ScheduleForm request={request} />
        </SectionCard>
      ) : null}

      {status === "SCHEDULED" ? (
        <>
          <SectionCard
            title="Confirmed Pickup Schedule"
            description="The pickup is scheduled. You can reschedule before recording collection."
          >
            {showReschedule ? (
              <ScheduleForm
                request={request}
                rescheduling
                onSaved={() => setShowReschedule(false)}
                onCancel={() => setShowReschedule(false)}
              />
            ) : (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <CalendarClock className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-medium">
                      {request.schedule
                        ? `${formatDateOnly(request.schedule.date)} · ${request.schedule.timeSlot}`
                        : `${formatDateOnly(request.pickup.preferredDate)} · ${request.pickup.timeSlot}`}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Pickup at {request.pickup.address}
                    </p>
                  </div>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => setShowReschedule(true)}>
                  Reschedule Pickup
                </Button>
              </div>
            )}
          </SectionCard>

          <SectionCard
            title="Step 3: Record Waste Collection"
            description="After collecting the waste, record the actual weight for each selected category. The backend calculates and saves the final fee from actual weights and saved unit prices."
          >
            <CollectionForm request={request} />
          </SectionCard>
        </>
      ) : null}

      {status === "COLLECTED" ? (
        <SectionCard
          title="Step 4: Confirm Final Collection Fee"
          description="Review the backend-calculated final fee. Confirming it moves the request to Awaiting Payment and notifies the customer."
        >
          <div className="space-y-4">
            <FeeBreakdown categories={request.categories} />
            <div className="flex flex-col gap-3 rounded-lg bg-secondary/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">Final fee</p>
                <p className="text-xs text-muted-foreground">
                  Actual collected weight × saved price per kg
                </p>
              </div>
              <p className="font-heading text-2xl font-semibold tabular-nums">
                {request.finalFee !== null ? formatCurrency(request.finalFee) : "—"}
              </p>
            </div>
            <div className="flex justify-end">
              <Button type="button" onClick={() => setConfirmFeeOpen(true)}>
                <CheckCircle2 aria-hidden="true" />
                Confirm Final Amount &amp; Request Payment
              </Button>
            </div>
          </div>
        </SectionCard>
      ) : null}

      {status === "AWAITING_PAYMENT" ? (
        <SectionCard title="Awaiting Customer Payment">
          <div className="flex items-start gap-3 rounded-lg bg-secondary/40 px-4 py-3 text-sm">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <p className="font-medium">Final fee: {request.finalFee !== null ? formatCurrency(request.finalFee) : "—"}</p>
              <p className="mt-1 text-muted-foreground">
                The customer has been notified and can complete payment from their dashboard. Recycling
                can be recorded after payment is confirmed.
              </p>
            </div>
          </div>
        </SectionCard>
      ) : null}

      {status === "PAID" ? (
        <SectionCard title="Payment Confirmed">
          <div className="space-y-4">
            <p className="rounded-lg bg-secondary/40 px-4 py-3 text-sm text-muted-foreground">
              The customer has paid{" "}
              <span className="font-medium text-foreground">
                {request.finalFee !== null ? formatCurrency(request.finalFee) : "the final fee"}
              </span>
              . Record recycling for each waste category and mark the request completed when all
              categories are processed.
            </p>
            <div className="flex justify-end">
              <Button asChild>
                <Link href={`/operator/recycling/${request.id}`}>
                  <Recycle aria-hidden="true" />
                  Record Recycling
                </Link>
              </Button>
            </div>
          </div>
        </SectionCard>
      ) : null}

      {status === "COMPLETED" ? (
        <SectionCard title="Collection Completed">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="font-medium">This collection request is complete</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  All {request.categories.length} waste categories were processed and the customer
                  has been notified. Recycling records are available to the customer and admin.
                </p>
              </div>
            </div>
            <Button asChild variant="outline">
              <Link href={`/operator/recycling/${request.id}`}>
                <Recycle aria-hidden="true" />
                View Recycling
              </Link>
            </Button>
          </div>
        </SectionCard>
      ) : null}

      {!["APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"].includes(
        status,
      ) ? (
        <SectionCard title="No Operator Actions Available">
          <p className="flex items-start gap-2 rounded-lg bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
            <Clock3 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            This request is currently {status.toLowerCase()} and cannot be scheduled, collected, or
            recycled.
          </p>
        </SectionCard>
      ) : null}

      {confirmFeeOpen ? (
        <ConfirmFeeDialog request={request} onClose={() => setConfirmFeeOpen(false)} />
      ) : null}
    </div>
  );
}

export function OperatorRequestDetail({ requestId }: { requestId: string }) {
  const requestQuery = useQuery({
    queryKey: ["operator-request", requestId],
    queryFn: () => fetchOperatorRequest(requestId),
  });

  if (requestQuery.isPending) {
    return <DetailSkeleton />;
  }

  if (requestQuery.isError) {
    const statusCode =
      requestQuery.error && typeof requestQuery.error === "object" && "status" in requestQuery.error
        ? (requestQuery.error as { status?: number }).status
        : undefined;
    return (
      <div className="space-y-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
          <Link href="/operator/requests">
            <ArrowLeft aria-hidden="true" />
            Back to assigned requests
          </Link>
        </Button>
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">
              {statusCode === 404 ? "Request not available" : "Unable to load request details"}
            </p>
            <p className="max-w-md text-sm text-muted-foreground">
              {statusCode === 404
                ? "This collection request does not exist or is not assigned to your operator account."
                : requestQuery.error instanceof Error
                  ? requestQuery.error.message
                  : "Something went wrong while fetching this assigned request."}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {statusCode !== 404 ? (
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
                <Link href="/operator/requests">Back to assigned requests</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const request = requestQuery.data;
  if (!request) return null;

  return <RequestDetailContent request={request} />;
}
