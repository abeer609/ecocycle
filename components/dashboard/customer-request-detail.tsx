"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Ban,
  CalendarDays,
  CircleAlert,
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
  Truck,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PayNowButton } from "@/components/dashboard/pay-now-button";
import { PaymentStatusBadge, RequestStatusBadge } from "@/components/dashboard/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api";
import { CANCELLABLE_REQUEST_STATUSES, type RequestStatus } from "@/lib/constants";
import {
  cancelCollectionRequest,
  fetchMyRequest,
  type CollectionRequest,
  type RequestCategoryItem,
} from "@/lib/customer-api";
import { formatCurrency, formatDateOnly, formatDateTime, formatWeight } from "@/lib/format";
import { cn } from "@/lib/utils";

function roundAmount(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function CustomerRequestDetail({ requestId }: { requestId: string }) {
  const queryClient = useQueryClient();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState<string | null>(null);

  const requestQuery = useQuery({
    queryKey: ["my-request", requestId],
    queryFn: () => fetchMyRequest(requestId),
    retry: false,
  });

  const cancelMutation = useMutation({
    mutationFn: (reason?: string) => cancelCollectionRequest(requestId, reason),
    onSuccess: (updated) => {
      queryClient.setQueryData(["my-request", requestId], updated);
      void queryClient.invalidateQueries({ queryKey: ["my-request", requestId] });
      void queryClient.invalidateQueries({ queryKey: ["my-requests"] });
      void queryClient.invalidateQueries({ queryKey: ["customer-overview"] });
      setCancelOpen(false);
      setCancelReason("");
      setCancelError(null);
      toast.success("Request cancelled successfully.");
    },
    onError: (error) => {
      const message =
        error instanceof ApiError
          ? error.message
          : "Unable to cancel this request. Please try again.";
      setCancelError(message);
      toast.error(message);
    },
  });

  if (requestQuery.isPending) {
    return <RequestDetailSkeleton />;
  }

  if (requestQuery.isError || !requestQuery.data) {
    const notFound =
      requestQuery.error instanceof ApiError && requestQuery.error.status === 404;
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          eyebrow="Request details"
          title={notFound ? "Request not found" : "Unable to load request"}
          description={
            notFound
              ? "This request does not exist or is not associated with your account."
              : "Something went wrong while loading this collection request."
          }
          actions={
            <Button asChild variant="outline">
              <Link href="/dashboard/requests">
                <ArrowLeft aria-hidden="true" />
                All requests
              </Link>
            </Button>
          }
        />
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <CircleAlert className="size-5" aria-hidden="true" />
            </span>
            <p className="font-heading text-lg font-semibold">
              {notFound ? "We couldn't find that request" : "Unable to load this request"}
            </p>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {notFound
                ? "Check the link or return to your requests list. You can only view requests that belong to your account."
                : requestQuery.error instanceof Error
                  ? requestQuery.error.message
                  : "Please try again in a moment."}
            </p>
            {notFound ? (
              <Button asChild>
                <Link href="/dashboard/requests">Back to my requests</Link>
              </Button>
            ) : (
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
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const request: CollectionRequest = requestQuery.data;
  const canCancel = (CANCELLABLE_REQUEST_STATUSES as readonly RequestStatus[]).includes(
    request.status,
  );
  const totalEstimatedWeight = roundAmount(
    request.categories.reduce((sum, category) => sum + category.estimatedWeight, 0),
  );
  const totalActualWeight = roundAmount(
    request.categories.reduce((sum, category) => sum + (category.actualWeight ?? 0), 0),
  );
  const totalRecyclable = roundAmount(
    request.categories.reduce((sum, category) => sum + (category.recyclableWeight ?? 0), 0),
  );
  const totalNonRecyclable = roundAmount(
    request.categories.reduce((sum, category) => sum + (category.nonRecyclableWeight ?? 0), 0),
  );
  const processedCount = request.categories.filter(
    (category) => category.processingStatus === "PROCESSED",
  ).length;
  const hasActualWeight = request.categories.some((category) => category.actualWeight !== null);

  function openCancelDialog() {
    setCancelError(null);
    setCancelOpen(true);
  }

  function handleCancelOpenChange(nextOpen: boolean) {
    if (cancelMutation.isPending) return;
    setCancelOpen(nextOpen);
    if (!nextOpen) {
      setCancelReason("");
      setCancelError(null);
    }
  }

  return (
    <>
      <div className="space-y-6">
        <DashboardPageHeader
          eyebrow="Request details"
          title={request.requestNumber}
          description={`Submitted ${formatDateTime(request.createdAt)} · ${
            request.categories.length
          } ${request.categories.length === 1 ? "category" : "categories"}`}
          actions={
            <>
              <Button asChild variant="outline">
                <Link href="/dashboard/requests">
                  <ArrowLeft aria-hidden="true" />
                  All requests
                </Link>
              </Button>
              {canCancel ? (
                <Button type="button" variant="destructive" onClick={openCancelDialog}>
                  <Ban aria-hidden="true" />
                  Cancel Request
                </Button>
              ) : null}
            </>
          }
        />

        {request.status === "REJECTED" ? (
          <StatusAlert
            title="This request was rejected"
            description={request.rejectionReason ?? "The admin team did not provide a reason."}
          />
        ) : null}

        {request.status === "CANCELLED" && request.cancellation ? (
          <StatusAlert
            title={`Cancelled on ${formatDateTime(request.cancellation.cancelledAt)}`}
            description={
              request.cancellation.reason
                ? `Reason: ${request.cancellation.reason}`
                : `Cancelled by ${
                    request.cancellation.cancelledByRole
                      ? capitalize(request.cancellation.cancelledByRole)
                      : "the platform"
                  }.`
            }
          />
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DetailStat
            label="Collection status"
            icon={<PackageCheck className="size-4" aria-hidden="true" />}
            value={<RequestStatusBadge status={request.status} />}
            hint="Current stage in the pickup workflow"
          />
          <DetailStat
            label="Payment status"
            icon={<CreditCard className="size-4" aria-hidden="true" />}
            value={<PaymentStatusBadge status={request.paymentStatus} />}
            hint="Separate from collection status"
          />
          <DetailStat
            label="Estimated fee"
            icon={<Scale className="size-4" aria-hidden="true" />}
            value={
              <span className="font-heading text-2xl font-semibold tabular-nums">
                {formatCurrency(request.estimatedFee)}
              </span>
            }
            hint={`${formatWeight(totalEstimatedWeight)} estimated weight`}
          />
          <DetailStat
            label="Final fee"
            icon={<CreditCard className="size-4" aria-hidden="true" />}
            value={
              <span className="font-heading text-2xl font-semibold tabular-nums">
                {request.finalFee !== null ? formatCurrency(request.finalFee) : "Pending"}
              </span>
            }
            hint={
              request.finalFee !== null
                ? `${formatWeight(totalActualWeight)} actual collected weight`
                : "Calculated after collection using actual weight"
            }
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
          <div className="min-w-0 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg font-semibold">
                  Waste categories
                </CardTitle>
                <CardDescription>
                  The category snapshot saved with your request, including estimated and actual
                  collected weights.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                        <th className="py-2.5 pr-4 font-medium">Category</th>
                        <th className="py-2.5 pr-4 font-medium">Unit price</th>
                        <th className="py-2.5 pr-4 font-medium">Estimated weight</th>
                        <th className="py-2.5 pr-4 font-medium">Actual weight</th>
                        <th className="py-2.5 font-medium">Processing</th>
                      </tr>
                    </thead>
                    <tbody>
                      {request.categories.map((category) => (
                        <tr
                          key={category.categoryId}
                          className="border-b border-border/60 align-top last:border-0"
                        >
                          <td className="py-3.5 pr-4">
                            <div className="flex items-start gap-3">
                              <Image
                                src={category.image}
                                alt={category.name}
                                width={48}
                                height={48}
                                className="size-12 shrink-0 rounded-lg object-cover"
                              />
                              <div className="min-w-0 space-y-1">
                                <p className="font-medium">{category.name}</p>
                                {category.description ? (
                                  <p className="text-xs leading-relaxed text-muted-foreground">
                                    {category.description}
                                  </p>
                                ) : null}
                                {category.wasteImage ? (
                                  <a
                                    href={category.wasteImage}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-block text-xs font-medium text-primary underline-offset-4 hover:underline"
                                  >
                                    View waste photo
                                  </a>
                                ) : null}
                              </div>
                            </div>
                          </td>
                          <td className="whitespace-nowrap py-3.5 pr-4 tabular-nums">
                            {formatCurrency(category.unitPrice)}
                            <span className="block text-xs text-muted-foreground">per kg</span>
                          </td>
                          <td className="whitespace-nowrap py-3.5 pr-4 tabular-nums">
                            {formatWeight(category.estimatedWeight)}
                          </td>
                          <td className="whitespace-nowrap py-3.5 pr-4 tabular-nums">
                            {category.actualWeight !== null ? (
                              formatWeight(category.actualWeight)
                            ) : (
                              <span className="text-xs text-muted-foreground">Not recorded yet</span>
                            )}
                          </td>
                          <td className="py-3.5">
                            <CategoryProcessingCell category={category} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg font-semibold">
                  Recycling summary
                </CardTitle>
                <CardDescription>
                  Recyclable and non-recyclable shares recorded during processing.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <MiniStat
                    label="Actual collected"
                    value={formatWeight(totalActualWeight)}
                    icon={<Scale className="size-4" aria-hidden="true" />}
                  />
                  <MiniStat
                    label="Recyclable"
                    value={formatWeight(totalRecyclable)}
                    icon={<Recycle className="size-4" aria-hidden="true" />}
                  />
                  <MiniStat
                    label="Non-recyclable"
                    value={formatWeight(totalNonRecyclable)}
                    icon={<Truck className="size-4" aria-hidden="true" />}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/20 px-3 py-2.5 text-sm">
                  <span className="text-muted-foreground">Processed categories</span>
                  <span className="font-medium">
                    {processedCount} of {request.categories.length}
                  </span>
                </div>
                {!hasActualWeight ? (
                  <InfoNote>
                    Recycling records will appear here after the operator collects your waste.
                  </InfoNote>
                ) : totalRecyclable + totalNonRecyclable === 0 ? (
                  <InfoNote>
                    Your waste has been collected and weighed. Recycling details appear after
                    payment and processing.
                  </InfoNote>
                ) : (
                  <InfoNote>
                    The recyclable and non-recyclable shares for each category are recorded by the
                    operator and confirmed against the actual collected weight.
                  </InfoNote>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg font-semibold">
                  Request timeline
                </CardTitle>
                <CardDescription>
                  Every status update for this request, from submission onward.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {request.statusHistory.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No status history recorded yet.</p>
                ) : (
                  <ol className="ml-2 border-l border-border pl-5">
                    {request.statusHistory.map((entry, index) => {
                      const isLatest = index === request.statusHistory.length - 1;
                      return (
                        <li key={`${entry.status}-${entry.at}-${index}`} className="relative pb-6 last:pb-0">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "absolute -left-7 top-0.5 flex size-4 items-center justify-center rounded-full border-2 bg-background",
                              isLatest ? "border-primary" : "border-border",
                            )}
                          >
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                isLatest ? "bg-primary" : "bg-muted-foreground/50",
                              )}
                            />
                          </span>
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <RequestStatusBadge status={entry.status} />
                              <span className="text-xs text-muted-foreground">
                                {formatDateTime(entry.at)}
                              </span>
                            </div>
                            {entry.byRole ? (
                              <p className="text-xs text-muted-foreground">
                                Updated by {capitalize(entry.byRole)}
                              </p>
                            ) : null}
                            {entry.note ? (
                              <p className="text-sm leading-relaxed text-muted-foreground">
                                {entry.note}
                              </p>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="min-w-0 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-heading text-lg font-semibold">
                  <MapPin className="size-4 text-primary" aria-hidden="true" />
                  Pickup information
                </CardTitle>
                <CardDescription>Where and when the collection is planned.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Pickup address
                  </p>
                  <p className="mt-1 whitespace-pre-line leading-relaxed">
                    {request.pickup.address}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <InlineInfo
                    label="Service area"
                    value={`${request.pickup.area.name}, ${request.pickup.area.city}`}
                  />
                  <InlineInfo
                    label="Preferred date"
                    value={formatDateOnly(request.pickup.preferredDate)}
                  />
                  <InlineInfo label="Preferred time slot" value={request.pickup.timeSlot} />
                  <InlineInfo
                    label="Pickup instructions"
                    value={request.pickup.instructions ?? "No additional instructions"}
                  />
                </div>

                {request.schedule ? (
                  <div className="rounded-xl border border-violet-500/25 bg-violet-500/5 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-300">
                      <CalendarDays className="size-3.5" aria-hidden="true" />
                      Confirmed schedule
                    </p>
                    <p className="mt-1 font-medium">
                      {formatDateOnly(request.schedule.date)} · {request.schedule.timeSlot}
                    </p>
                  </div>
                ) : (
                  <p className="rounded-lg border border-dashed border-border px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
                    A confirmed pickup date and time slot will appear here once an operator
                    schedules your collection.
                  </p>
                )}

                {request.collection ? (
                  <div className="space-y-2.5 rounded-xl border border-border/70 bg-muted/20 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Collection record
                    </p>
                    <InlineInfo
                      label="Collected on"
                      value={formatDateOnly(request.collection.actualDate)}
                    />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Collection notes
                      </p>
                      <p className="mt-0.5 leading-relaxed text-muted-foreground">
                        {request.collection.notes ?? "No collection notes were recorded."}
                      </p>
                    </div>
                    {request.collection.proofImage ? (
                      <a
                        href={request.collection.proofImage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-xs font-medium text-primary underline-offset-4 hover:underline"
                      >
                        View collection proof image
                      </a>
                    ) : null}
                  </div>
                ) : (
                  <p className="rounded-lg border border-dashed border-border px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
                    Collection date and notes will appear here after the operator completes pickup.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-heading text-lg font-semibold">
                  <Truck className="size-4 text-primary" aria-hidden="true" />
                  Assigned operator
                </CardTitle>
                <CardDescription>The collection partner handling your pickup.</CardDescription>
              </CardHeader>
              <CardContent>
                {request.assignedOperator ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <OperatorAvatar operator={request.assignedOperator} />
                      <div>
                        <p className="font-medium">{request.assignedOperator.name}</p>
                        <p className="text-xs text-muted-foreground">Collection operator</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      {request.assignedOperator.email ? (
                        <a
                          href={`mailto:${request.assignedOperator.email}`}
                          className="flex items-center gap-2 text-muted-foreground transition-colors hover:text-primary"
                        >
                          <Mail className="size-4 shrink-0 text-primary" aria-hidden="true" />
                          {request.assignedOperator.email}
                        </a>
                      ) : null}
                      {request.assignedOperator.phone ? (
                        <a
                          href={`tel:${request.assignedOperator.phone}`}
                          className="flex items-center gap-2 text-muted-foreground transition-colors hover:text-primary"
                        >
                          <Phone className="size-4 shrink-0 text-primary" aria-hidden="true" />
                          {request.assignedOperator.phone}
                        </a>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-6 text-center">
                    <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <UserRound className="size-5" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-medium">No operator assigned yet</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Once an admin approves your request, your assigned operator will appear here.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-heading text-lg font-semibold">
                  <CreditCard className="size-4 text-primary" aria-hidden="true" />
                  Fees and payment
                </CardTitle>
                <CardDescription>Estimated and final amounts for this request.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <dl className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Estimated fee</dt>
                    <dd className="font-medium tabular-nums">
                      {formatCurrency(request.estimatedFee)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Final fee</dt>
                    <dd className="font-medium tabular-nums">
                      {request.finalFee !== null ? formatCurrency(request.finalFee) : "Pending"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Payment status</dt>
                    <dd>
                      <PaymentStatusBadge status={request.paymentStatus} />
                    </dd>
                  </div>
                </dl>

                {request.status === "AWAITING_PAYMENT" ? (
                  <div className="space-y-3 rounded-xl border border-primary/20 bg-secondary/40 p-4">
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {request.paymentStatus === "FAILED"
                        ? "Your last payment attempt did not complete. You can retry securely — your request stays payable until a payment is verified."
                        : "Your final fee is ready. Complete payment to let the operator record recycling and finish your request."}
                    </p>
                    <PayNowButton
                      requestId={request.id}
                      label={request.paymentStatus === "FAILED" ? "Retry Payment" : "Pay Now"}
                      className="w-full"
                    />
                  </div>
                ) : null}

                {request.paymentStatus === "PAID" ? (
                  <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 px-3 py-2.5 text-sm text-emerald-700 dark:text-emerald-300">
                    Payment verified. Your request is now in the recycling stage.
                  </div>
                ) : null}

                {(request.status === "CANCELLED" || request.status === "REJECTED") && (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    No payment is due for this{" "}
                    {request.status === "CANCELLED" ? "cancelled" : "rejected"} request.
                  </p>
                )}

                <Button asChild variant="outline" size="sm" className="w-full">
                  <Link href="/dashboard/payments">View payment history</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={cancelOpen} onOpenChange={handleCancelOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-semibold">
              Cancel this collection request?
            </DialogTitle>
            <DialogDescription>
              Request {request.requestNumber} will be marked Cancelled. This cannot be undone.
              Requests can only be cancelled while they are Requested, Approved, or Scheduled.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="cancel-reason">
              Reason <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="cancel-reason"
              placeholder="Let us know why you are cancelling, if you would like"
              maxLength={300}
              value={cancelReason}
              onChange={(event) => {
                setCancelReason(event.target.value);
                setCancelError(null);
              }}
              disabled={cancelMutation.isPending}
            />
          </div>

          {cancelError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{cancelError}</span>
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleCancelOpenChange(false)}
              disabled={cancelMutation.isPending}
            >
              Keep request
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={cancelMutation.isPending}
              onClick={() => {
                cancelMutation.mutate(cancelReason);
              }}
            >
              {cancelMutation.isPending ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Ban aria-hidden="true" />
              )}
              {cancelMutation.isPending ? "Cancelling..." : "Confirm cancellation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function CategoryProcessingCell({ category }: { category: RequestCategoryItem }) {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <Badge variant={category.processingStatus === "PROCESSED" ? "secondary" : "outline"}>
        {category.processingStatus === "PROCESSED" ? "Processed" : "Pending processing"}
      </Badge>
      {category.recyclableWeight !== null || category.nonRecyclableWeight !== null ? (
        <p className="text-xs leading-relaxed text-muted-foreground">
          Recyclable {formatWeight(category.recyclableWeight ?? 0)} · Non-recyclable{" "}
          {formatWeight(category.nonRecyclableWeight ?? 0)}
        </p>
      ) : null}
      {category.recyclingCenter ? (
        <p className="text-xs text-muted-foreground">Center: {category.recyclingCenter.name}</p>
      ) : null}
      {category.processingNotes ? (
        <p className="text-xs leading-relaxed text-muted-foreground">
          Notes: {category.processingNotes}
        </p>
      ) : null}
    </div>
  );
}

function DetailStat({
  label,
  icon,
  value,
  hint,
}: {
  label: string;
  icon: ReactNode;
  value: ReactNode;
  hint: string;
}) {
  return (
    <Card className="h-full">
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {label}
          </p>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {icon}
          </span>
        </div>
        <div>{value}</div>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardHeader>
    </Card>
  );
}

function MiniStat({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <div className="rounded-xl border border-border/70 bg-background p-3.5">
      <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        <span className="text-primary">{icon}</span>
        {label}
      </p>
      <p className="mt-1.5 font-heading text-lg font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function InlineInfo({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-0.5 whitespace-pre-line leading-relaxed">{value}</p>
    </div>
  );
}

function InfoNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-lg border border-primary/15 bg-secondary/40 p-3 text-xs leading-relaxed text-muted-foreground">
      <Info className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function StatusAlert({ title, description }: { title: string; description: string }) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3.5"
    >
      <CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
      <div className="space-y-0.5">
        <p className="font-medium text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function OperatorAvatar({
  operator,
}: {
  operator: NonNullable<CollectionRequest["assignedOperator"]>;
}) {
  const initials = operator.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <span
      aria-hidden="true"
      className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 bg-cover bg-center text-sm font-semibold text-primary"
      style={
        operator.image ? { backgroundImage: `url(${JSON.stringify(operator.image)})` } : undefined
      }
    >
      {operator.image ? null : initials || <UserRound className="size-5" />}
    </span>
  );
}

function RequestDetailSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading request details">
      <div className="space-y-2 border-b border-border/60 pb-6">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardHeader className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-28" />
              <Skeleton className="h-3 w-36" />
            </CardHeader>
          </Card>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-64" />
            </CardHeader>
            <CardContent className="space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-16 w-full" />
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-44" />
            </CardHeader>
            <CardContent className="space-y-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index}>
              <CardHeader>
                <Skeleton className="h-5 w-40" />
              </CardHeader>
              <CardContent className="space-y-3">
                {Array.from({ length: 3 }).map((_, inner) => (
                  <Skeleton key={inner} className="h-10 w-full" />
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
