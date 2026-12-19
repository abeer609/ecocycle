"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  CircleAlert,
  Clock3,
  CreditCard,
  RefreshCw,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PayNowButton } from "@/components/dashboard/pay-now-button";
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
import { fetchMyPayment } from "@/lib/customer-api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

type ResultState = "success" | "pending" | "failed" | "cancelled";

const RESULT_STYLES: Record<
  ResultState,
  {
    icon: LucideIcon;
    iconClass: string;
    containerClass: string;
    title: string;
  }
> = {
  success: {
    icon: CheckCircle2,
    iconClass: "bg-primary/10 text-primary",
    containerClass: "border-primary/25 bg-primary/5",
    title: "Payment successful",
  },
  pending: {
    icon: Clock3,
    iconClass: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    containerClass: "border-amber-500/30 bg-amber-500/5",
    title: "Payment verification pending",
  },
  failed: {
    icon: CircleAlert,
    iconClass: "bg-destructive/10 text-destructive",
    containerClass: "border-destructive/30 bg-destructive/5",
    title: "Payment failed",
  },
  cancelled: {
    icon: Ban,
    iconClass: "bg-muted text-muted-foreground",
    containerClass: "border-border bg-muted/30",
    title: "Payment cancelled",
  },
};

function PaymentResultSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading payment result">
      <div className="space-y-2 border-b border-border/60 pb-6">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton className="h-44 w-full rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="sm:max-w-[65%] sm:text-right">{children}</dd>
    </div>
  );
}

export function CustomerPaymentResult() {
  const searchParams = useSearchParams();
  const paymentId = searchParams.get("paymentId")?.trim() ?? "";
  const outcome = searchParams.get("outcome")?.toLowerCase() ?? "";

  const paymentQuery = useQuery({
    queryKey: ["my-payment", paymentId],
    queryFn: () => fetchMyPayment(paymentId),
    enabled: Boolean(paymentId),
    retry: false,
  });

  if (!paymentId) {
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          eyebrow="Payment result"
          title="Payment Result"
          description="We couldn't identify which payment transaction to display."
          actions={
            <Button asChild variant="outline">
              <Link href="/dashboard/payments">
                <ArrowLeft aria-hidden="true" />
                Payment history
              </Link>
            </Button>
          }
        />
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <CreditCard className="size-5" aria-hidden="true" />
            </span>
            <p className="font-heading text-lg font-semibold">Payment result unavailable</p>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Open your payment history to review recent transactions and their verified statuses.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild>
                <Link href="/dashboard/payments">View payment history</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/requests">View collection requests</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (paymentQuery.isPending) {
    return <PaymentResultSkeleton />;
  }

  if (paymentQuery.isError || !paymentQuery.data) {
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          eyebrow="Payment result"
          title="Unable to load payment result"
          description="Something went wrong while checking the verified status of this transaction."
          actions={
            <Button asChild variant="outline">
              <Link href="/dashboard/payments">
                <ArrowLeft aria-hidden="true" />
                Payment history
              </Link>
            </Button>
          }
        />
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <CircleAlert className="size-5" aria-hidden="true" />
            </span>
            <p className="font-heading text-lg font-semibold">We could not load this payment</p>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {paymentQuery.error instanceof Error
                ? paymentQuery.error.message
                : "Please try again in a moment."}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  void paymentQuery.refetch();
                }}
              >
                <RefreshCw aria-hidden="true" />
                Try again
              </Button>
              <Button asChild>
                <Link href="/dashboard/payments">Back to payment history</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { payment, request } = paymentQuery.data;
  const resultState: ResultState =
    payment.status === "PAID"
      ? "success"
      : payment.status === "PENDING"
        ? "pending"
        : outcome === "cancelled"
          ? "cancelled"
          : "failed";
  const style = RESULT_STYLES[resultState];
  const ResultIcon = style.icon;
  const canRetry =
    resultState !== "success" &&
    request !== null &&
    request.status === "AWAITING_PAYMENT" &&
    request.paymentStatus !== "PAID";

  const message =
    resultState === "success"
      ? `Your payment of ${formatCurrency(payment.amount)}${request ? ` for request ${request.requestNumber}` : ""} was verified with the payment gateway.${request ? " The collection request is now marked Paid and ready for recycling." : ""}`
      : resultState === "pending"
        ? "We haven't received a verified confirmation from the payment gateway yet. Refresh this page in a moment. Your request will only be marked paid after server-side verification succeeds."
        : resultState === "cancelled"
          ? "The payment was cancelled before completion. No payment was recorded and your collection request was not marked paid. You can safely try again."
          : "The payment did not complete, so your collection request was not marked paid. You can retry the payment securely.";

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Payment result"
        title={style.title}
        description={`Transaction ${payment.transactionId}`}
        actions={
          <Button asChild variant="outline">
            <Link href="/dashboard/payments">
              <ArrowLeft aria-hidden="true" />
              Payment history
            </Link>
          </Button>
        }
      />

      <div className={cn("rounded-xl border p-5 sm:p-6", style.containerClass)}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span
            className={cn(
              "flex size-12 shrink-0 items-center justify-center rounded-full",
              style.iconClass,
            )}
          >
            <ResultIcon className="size-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-heading text-xl font-semibold">{style.title}</h2>
            <p className="mt-1 break-words text-sm leading-relaxed text-muted-foreground">
              {message}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {resultState === "pending" ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    void paymentQuery.refetch();
                  }}
                >
                  <RefreshCw aria-hidden="true" />
                  Refresh status
                </Button>
              ) : null}
              {canRetry && request ? (
                <PayNowButton
                  requestId={request.id}
                  label={resultState === "cancelled" ? "Try Payment Again" : "Retry Payment"}
                  size="default"
                />
              ) : null}
              {request ? (
                <Button asChild variant={resultState === "success" ? "default" : "outline"}>
                  <Link href={`/dashboard/requests/${request.id}`}>
                    {resultState === "success" ? "View Collection Request" : "View Request"}
                  </Link>
                </Button>
              ) : null}
              <Button asChild variant="outline">
                <Link href={`/dashboard/payments/${payment.id}`}>View Payment Details</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="h-full">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Amount
              </p>
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CreditCard className="size-4" aria-hidden="true" />
              </span>
            </div>
            <p className="font-heading text-2xl font-semibold tabular-nums">
              {formatCurrency(payment.amount)}
            </p>
          </CardHeader>
        </Card>
        <Card className="h-full">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Payment status
              </p>
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ShieldCheck className="size-4" aria-hidden="true" />
              </span>
            </div>
            <div>
              <PaymentStatusBadge status={payment.status} />
            </div>
          </CardHeader>
        </Card>
        <Card className="h-full">
          <CardHeader>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Payment method
            </p>
            <p className="font-heading text-lg font-semibold">{payment.method ?? "Not provided"}</p>
          </CardHeader>
        </Card>
        <Card className="h-full">
          <CardHeader>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Payment date
            </p>
            <p className="font-heading text-lg font-semibold">
              {formatDateTime(payment.paidAt ?? payment.createdAt)}
            </p>
            {!payment.paidAt ? (
              <p className="text-xs text-muted-foreground">Transaction initiated</p>
            ) : null}
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-lg font-semibold">
            Verified transaction record
          </CardTitle>
          <CardDescription>
            This page shows the status stored by our backend after gateway verification.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="divide-y divide-border/60 text-sm">
            <InfoRow label="Transaction ID">
              <span className="break-all font-mono text-xs">{payment.transactionId}</span>
            </InfoRow>
            <InfoRow label="Payment record ID">
              <span className="break-all font-mono text-xs">{payment.id}</span>
            </InfoRow>
            {request ? (
              <>
                <InfoRow label="Collection request">
                  <Link
                    href={`/dashboard/requests/${request.id}`}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {request.requestNumber}
                  </Link>
                </InfoRow>
                <InfoRow label="Request status">
                  <RequestStatusBadge status={request.status} />
                </InfoRow>
                <InfoRow label="Request payment status">
                  <PaymentStatusBadge status={request.paymentStatus} />
                </InfoRow>
                <InfoRow label="Final fee">
                  <span className="font-medium tabular-nums">
                    {request.finalFee !== null ? formatCurrency(request.finalFee) : "Pending"}
                  </span>
                </InfoRow>
              </>
            ) : null}
            <InfoRow label="Initiated">{formatDateTime(payment.createdAt)}</InfoRow>
            <InfoRow label="Paid at">
              {payment.paidAt ? formatDateTime(payment.paidAt) : "Not paid yet"}
            </InfoRow>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
