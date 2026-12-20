"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  CircleAlert,
  CreditCard,
  RefreshCw,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { DownloadReceiptButton } from "@/components/dashboard/download-receipt-button";
import { PayNowButton } from "@/components/dashboard/pay-now-button";
import { PaymentStatusBadge, RequestStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api";
import { fetchMyPayment } from "@/lib/customer-api";
import { formatCurrency, formatDateTime } from "@/lib/format";

export function CustomerPaymentDetail({ paymentId }: { paymentId: string }) {
  const paymentQuery = useQuery({
    queryKey: ["my-payment", paymentId],
    queryFn: () => fetchMyPayment(paymentId),
    retry: false,
  });

  if (paymentQuery.isPending) {
    return <PaymentDetailSkeleton />;
  }

  if (paymentQuery.isError || !paymentQuery.data) {
    const notFound = paymentQuery.error instanceof ApiError && paymentQuery.error.status === 404;
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          eyebrow="Payment history"
          title={notFound ? "Payment not found" : "Unable to load payment"}
          description={
            notFound
              ? "This payment record does not exist or is not associated with your account."
              : "Something went wrong while loading this transaction."
          }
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
            <p className="font-heading text-lg font-semibold">
              {notFound ? "We couldn't find that payment" : "Unable to load this payment"}
            </p>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {notFound
                ? "You can only view payment records that belong to your account."
                : paymentQuery.error instanceof Error
                  ? paymentQuery.error.message
                  : "Please try again in a moment."}
            </p>
            {notFound ? (
              <Button asChild>
                <Link href="/dashboard/payments">Back to payment history</Link>
              </Button>
            ) : (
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
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const { payment, request } = paymentQuery.data;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Payment history"
        title="Payment details"
        description={`Transaction ${payment.transactionId}`}
        actions={
          <>
            {payment.status === "PAID" ? (
              <DownloadReceiptButton detail={paymentQuery.data} />
            ) : null}
            <Button asChild variant="outline">
              <Link href="/dashboard/payments">
                <ArrowLeft aria-hidden="true" />
                Payment history
              </Link>
            </Button>
          </>
        }
      />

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

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading text-lg font-semibold">
              <ReceiptText className="size-4 text-primary" aria-hidden="true" />
              Transaction information
            </CardTitle>
            <CardDescription>
              The verified payment record stored for this collection request.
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
              <InfoRow label="Collection request">
                <Link
                  href={`/dashboard/requests/${payment.requestId}`}
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  {payment.requestNumber ?? "View request"}
                </Link>
              </InfoRow>
              <InfoRow label="Created">{formatDateTime(payment.createdAt)}</InfoRow>
              <InfoRow label="Last updated">{formatDateTime(payment.updatedAt)}</InfoRow>
              <InfoRow label="Paid at">
                {payment.paidAt ? formatDateTime(payment.paidAt) : "Not paid yet"}
              </InfoRow>
            </dl>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-lg font-semibold">
                Linked collection request
              </CardTitle>
              <CardDescription>
                Request status and payment state recorded alongside this transaction.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {request ? (
                <>
                  <dl className="space-y-3 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted-foreground">Request number</dt>
                      <dd>
                        <Link
                          href={`/dashboard/requests/${request.id}`}
                          className="font-medium text-primary underline-offset-4 hover:underline"
                        >
                          {request.requestNumber}
                        </Link>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted-foreground">Collection status</dt>
                      <dd>
                        <RequestStatusBadge status={request.status} />
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted-foreground">Request payment status</dt>
                      <dd>
                        <PaymentStatusBadge status={request.paymentStatus} />
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted-foreground">Final fee</dt>
                      <dd className="font-medium tabular-nums">
                        {request.finalFee !== null ? formatCurrency(request.finalFee) : "Pending"}
                      </dd>
                    </div>
                  </dl>
                  <Button asChild variant="outline" size="sm" className="w-full">
                    <Link href={`/dashboard/requests/${request.id}`}>Open collection request</Link>
                  </Button>
                  {payment.status !== "PAID" &&
                  request.status === "AWAITING_PAYMENT" &&
                  request.paymentStatus !== "PAID" ? (
                    <PayNowButton
                      requestId={request.id}
                      label={payment.status === "FAILED" ? "Retry Payment" : "Pay Now"}
                      className="w-full"
                    />
                  ) : null}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  The linked collection request could not be found.
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-secondary/40">
            <CardHeader>
              <CardTitle className="font-heading text-base font-semibold">
                About payment verification
              </CardTitle>
              <CardDescription className="leading-relaxed">
                {payment.status === "PAID"
                  ? "This payment was verified with the payment gateway by our backend before being marked paid."
                  : payment.status === "FAILED"
                    ? "This payment attempt did not complete. The request stays payable so you can retry from the request details page."
                    : payment.status === "PENDING"
                      ? "This payment is awaiting server-side verification. Your request is updated only after the gateway result is confirmed."
                      : "No completed payment has been recorded for this transaction yet."}
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right sm:max-w-[65%]">{children}</dd>
    </div>
  );
}

function PaymentDetailSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading payment details">
      <div className="space-y-2 border-b border-border/60 pb-6">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-52" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  );
}
