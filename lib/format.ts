import { CURRENCY_SYMBOL } from "@/lib/constants";

export function formatCurrency(amount: number): string {
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${CURRENCY_SYMBOL}${formatted}`;
}

export function formatWeight(kilograms: number): string {
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(kilograms);
  return `${formatted} kg`;
}

function toValidDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateOnly(value: string | Date | null | undefined): string {
  const date = toValidDate(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDateTime(value: string | Date | null | undefined): string {
  const date = toValidDate(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function getTodayDateInput(): string {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isTimeSlotPassed(
  dateInput: string,
  timeSlot: string,
  now: Date = new Date(),
): boolean {
  if (!dateInput) return false;
  const dateParts = dateInput.split("-").map(Number);
  const slotMatch = /^(\d{2}):(\d{2})-/.exec(timeSlot);
  if (
    dateParts.length !== 3 ||
    dateParts.some((part) => !Number.isFinite(part)) ||
    !slotMatch
  ) {
    return false;
  }
  const [year, month, day] = dateParts as [number, number, number];
  const slotStart = new Date(year, month - 1, day, Number(slotMatch[1]), Number(slotMatch[2]), 0, 0);
  return slotStart.getTime() <= now.getTime();
}
