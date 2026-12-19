"use client";

import { CreditCard, Loader2 } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { initiatePayment } from "@/lib/customer-api";

type ButtonProps = ComponentProps<typeof Button>;

export function PayNowButton({
  requestId,
  size = "sm",
  variant = "default",
  label = "Pay Now",
  className,
}: {
  requestId: string;
  size?: ButtonProps["size"];
  variant?: ButtonProps["variant"];
  label?: string;
  className?: string;
}) {
  const [starting, setStarting] = useState(false);

  async function handlePay() {
    setStarting(true);
    try {
      const result = await initiatePayment(requestId);
      const redirectUrl = result.redirectUrl ?? result.gatewayUrl;
      if (redirectUrl) {
        window.location.assign(redirectUrl);
        return;
      }
      toast.error("Unable to start a payment session. Please try again.");
      setStarting(false);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.status === 404
            ? "Online payment is not available yet. Please try again later."
            : error.message
          : "Unable to start payment. Please try again.";
      toast.error(message);
      setStarting(false);
    }
  }

  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      className={className}
      disabled={starting}
      onClick={() => {
        void handlePay();
      }}
    >
      {starting ? (
        <Loader2 className="animate-spin" aria-hidden="true" />
      ) : (
        <CreditCard aria-hidden="true" />
      )}
      {starting ? "Starting..." : label}
    </Button>
  );
}
