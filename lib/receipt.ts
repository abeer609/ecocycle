import type { PaymentDetailResponse } from "@/lib/customer-api";
import { REQUEST_STATUS_LABELS, type RequestStatus } from "@/lib/constants";

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 48;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

const COLORS = {
  primary: [22, 101, 52] as const,
  primarySoft: [240, 253, 244] as const,
  text: [15, 23, 42] as const,
  muted: [100, 116, 139] as const,
  border: [226, 232, 240] as const,
  surface: [248, 250, 252] as const,
  white: [255, 255, 255] as const,
};

function safeText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, "?");
}

function formatReceiptDate(value: string | null | undefined): string {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatBdt(amount: number): string {
  return `BDT ${amount.toFixed(2)}`;
}

function formatStatusLabel(status: RequestStatus): string {
  return REQUEST_STATUS_LABELS[status] ?? status.replace(/_/g, " ");
}

export async function downloadPaymentReceipt(detail: PaymentDetailResponse): Promise<void> {
  const { payment, request, customer } = detail;

  if (payment.status !== "PAID") {
    throw new Error("Receipts are available only for verified paid payments.");
  }

  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageRight = PAGE_WIDTH - MARGIN;

  doc.setFillColor(...COLORS.primary);
  doc.rect(0, 0, PAGE_WIDTH, 6, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(...COLORS.primary);
  doc.text("EcoCycle", MARGIN, 56);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.muted);
  doc.text("Smart Waste Collection & Recycling", MARGIN, 72);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(...COLORS.text);
  doc.text("PAYMENT RECEIPT", pageRight, 56, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.muted);
  doc.text(`Receipt No: ${safeText(payment.transactionId)}`, pageRight, 72, { align: "right" });

  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(1);
  doc.line(MARGIN, 92, pageRight, 92);

  doc.setFillColor(...COLORS.primarySoft);
  doc.roundedRect(MARGIN, 112, 86, 24, 4, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.primary);
  doc.text("PAID", MARGIN + 43, 128, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...COLORS.muted);
  doc.text("Verified payment confirmation", MARGIN + 100, 128);

  doc.setFillColor(...COLORS.primarySoft);
  doc.roundedRect(MARGIN, 154, CONTENT_WIDTH, 88, 6, 6, "F");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.muted);
  doc.text("AMOUNT PAID", MARGIN + 18, 176);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.setTextColor(...COLORS.primary);
  doc.text(formatBdt(payment.amount), MARGIN + 18, 216);

  const paidOnX = PAGE_WIDTH - MARGIN - 190;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.muted);
  doc.text("PAID ON", paidOnX, 176);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.text);
  const paidOnLines = doc.splitTextToSize(formatReceiptDate(payment.paidAt), 190);
  doc.text(paidOnLines.slice(0, 2), paidOnX, 196);

  const infoTop = 278;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.muted);
  doc.text("BILLED TO", MARGIN, infoTop);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.text);
  const customerNameLines = doc.splitTextToSize(
    safeText(customer?.name ?? "EcoCycle Customer"),
    230,
  );
  doc.text(customerNameLines.slice(0, 2), MARGIN, infoTop + 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...COLORS.muted);
  const emailLines = doc.splitTextToSize(
    safeText(customer?.email ?? "Email not available"),
    230,
  );
  doc.text(emailLines.slice(0, 2), MARGIN, infoTop + 18 + customerNameLines.slice(0, 2).length * 15);

  const methodX = 310;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.muted);
  doc.text("PAYMENT METHOD", methodX, infoTop);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.text);
  const methodLines = doc.splitTextToSize(safeText(payment.method ?? "Not provided"), 225);
  doc.text(methodLines.slice(0, 2), methodX, infoTop + 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...COLORS.muted);
  doc.text("Processed securely via SSLCommerz", methodX, infoTop + 18 + methodLines.slice(0, 2).length * 15);

  let y = 354;
  doc.setDrawColor(...COLORS.border);
  doc.line(MARGIN, y, pageRight, y);
  y += 24;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.primary);
  doc.text("TRANSACTION DETAILS", MARGIN, y);
  y += 22;

  const labelX = MARGIN;
  const valueX = 204;
  const maxValueWidth = pageRight - valueX;

  function detailRow(label: string, value: string) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.muted);
    doc.text(label, labelX, y);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.text);
    const lines = doc.splitTextToSize(safeText(value), maxValueWidth);
    doc.text(lines, valueX, y);

    const rowHeight = Math.max(18, lines.length * 13 + 6);
    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.5);
    doc.line(MARGIN, y + rowHeight - 8, pageRight, y + rowHeight - 8);
    y += rowHeight + 5;
  }

  detailRow("Transaction ID", payment.transactionId);
  detailRow("Payment Record ID", payment.id);
  detailRow("Collection Request", request?.requestNumber ?? "Not available");
  detailRow("Request Status", request ? formatStatusLabel(request.status) : "Not available");
  detailRow(
    "Final Fee",
    request?.finalFee !== null && request?.finalFee !== undefined
      ? formatBdt(request.finalFee)
      : "Not available",
  );
  detailRow("Payment Status", "Paid");
  detailRow("Payment Date", formatReceiptDate(payment.paidAt));

  y += 14;

  const noteText =
    "This payment was verified with SSLCommerz by our backend before the collection request was marked as paid. Only server-verified payments are recorded as paid.";
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const noteLines = doc.splitTextToSize(safeText(noteText), CONTENT_WIDTH - 32);
  const noteHeight = 34 + noteLines.length * 12.5;

  doc.setFillColor(...COLORS.surface);
  doc.roundedRect(MARGIN, y, CONTENT_WIDTH, noteHeight, 5, 5, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.primary);
  doc.text("PAYMENT VERIFICATION", MARGIN + 16, y + 20);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.text);
  doc.text(noteLines, MARGIN + 16, y + 36);

  y += noteHeight + 28;

  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.5);
  doc.line(MARGIN, PAGE_HEIGHT - 66, pageRight, PAGE_HEIGHT - 66);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.primary);
  doc.text("Thank you for choosing EcoCycle.", PAGE_WIDTH / 2, PAGE_HEIGHT - 46, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.muted);
  doc.text(
    `Receipt generated on ${formatReceiptDate(new Date().toISOString())}`,
    PAGE_WIDTH / 2,
    PAGE_HEIGHT - 31,
    { align: "center" },
  );

  if (y > PAGE_HEIGHT - 80) {
    throw new Error("Receipt content is too long to fit on a single page.");
  }

  const fileBase = (request?.requestNumber ?? payment.transactionId)
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .slice(0, 80);
  doc.save(`EcoCycle-Receipt-${fileBase}.pdf`);
}
