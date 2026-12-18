export const APP_NAME = "EcoCycle";
export const APP_TAGLINE = "Smart Waste Collection & Recycling";

export const USER_ROLES = ["customer", "operator", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  operator: "Operator",
  admin: "Admin",
};

export const ROLE_DASHBOARD_PATHS: Record<UserRole, string> = {
  customer: "/dashboard",
  operator: "/operator/dashboard",
  admin: "/admin/dashboard",
};

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && (USER_ROLES as readonly string[]).includes(value);
}

export function getDashboardPath(role?: string | null): string {
  return isUserRole(role) ? ROLE_DASHBOARD_PATHS[role] : ROLE_DASHBOARD_PATHS.customer;
}

export const REQUEST_STATUSES = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  REQUESTED: "Requested",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  SCHEDULED: "Scheduled",
  COLLECTED: "Collected",
  AWAITING_PAYMENT: "Awaiting Payment",
  PAID: "Paid",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const CANCELLABLE_REQUEST_STATUSES: readonly RequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
];

export const PAYMENT_STATUSES = ["UNPAID", "PENDING", "PAID", "FAILED"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  UNPAID: "Unpaid",
  PENDING: "Pending",
  PAID: "Paid",
  FAILED: "Failed",
};

export const PROCESSING_STATUSES = ["PENDING", "PROCESSED"] as const;
export type ProcessingStatus = (typeof PROCESSING_STATUSES)[number];

export const TIME_SLOTS = [
  { value: "09:00-12:00", label: "Morning (9:00 AM – 12:00 PM)" },
  { value: "12:00-15:00", label: "Afternoon (12:00 PM – 3:00 PM)" },
  { value: "15:00-18:00", label: "Late Afternoon (3:00 PM – 6:00 PM)" },
] as const;

export const TIME_SLOT_VALUES = TIME_SLOTS.map((slot) => slot.value);

export const CURRENCY_CODE = "BDT";
export const CURRENCY_SYMBOL = "৳";

export const MAX_IMAGE_SIZE_MB = 5;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const IMAGE_UPLOAD_PURPOSES = ["category", "profile", "waste", "proof"] as const;
export type ImageUploadPurpose = (typeof IMAGE_UPLOAD_PURPOSES)[number];
