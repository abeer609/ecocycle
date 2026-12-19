import { Badge } from "@/components/ui/badge";
import {
  PAYMENT_STATUS_LABELS,
  REQUEST_STATUS_LABELS,
  type PaymentStatus,
  type RequestStatus,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

const requestStyles: Record<RequestStatus, string> = {
  REQUESTED: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  APPROVED: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  SCHEDULED: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  COLLECTED: "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  AWAITING_PAYMENT: "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300",
  PAID: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  COMPLETED: "border-primary/30 bg-primary/10 text-primary",
  REJECTED: "border-destructive/30 bg-destructive/10 text-destructive",
  CANCELLED: "border-border bg-muted text-muted-foreground",
};

const paymentStyles: Record<PaymentStatus, string> = {
  UNPAID: "border-border bg-muted text-muted-foreground",
  PENDING: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  PAID: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  FAILED: "border-destructive/30 bg-destructive/10 text-destructive",
};

export function RequestStatusBadge({
  status,
  className,
}: {
  status: RequestStatus;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn("font-medium", requestStyles[status], className)}>
      {REQUEST_STATUS_LABELS[status]}
    </Badge>
  );
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn("font-medium", paymentStyles[status], className)}>
      {PAYMENT_STATUS_LABELS[status]}
    </Badge>
  );
}
