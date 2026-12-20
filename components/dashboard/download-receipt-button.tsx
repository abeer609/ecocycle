"use client";

import { Download, Loader2 } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { PaymentDetailResponse } from "@/lib/customer-api";
import { downloadPaymentReceipt } from "@/lib/receipt";

type ButtonProps = ComponentProps<typeof Button>;

export function DownloadReceiptButton({
  detail,
  size = "default",
  variant = "default",
  className,
}: {
  detail: PaymentDetailResponse;
  size?: ButtonProps["size"];
  variant?: ButtonProps["variant"];
  className?: string;
}) {
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    setDownloading(true);
    try {
      await downloadPaymentReceipt(detail);
      toast.success("Receipt downloaded");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to generate the receipt. Please try again.",
      );
    } finally {
      setDownloading(false);
    }
  }

  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      className={className}
      disabled={downloading}
      onClick={() => {
        void handleDownload();
      }}
    >
      {downloading ? (
        <Loader2 className="animate-spin" aria-hidden="true" />
      ) : (
        <Download aria-hidden="true" />
      )}
      {downloading ? "Preparing..." : "Download Receipt"}
    </Button>
  );
}
