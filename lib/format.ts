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
