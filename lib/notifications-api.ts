import { apiFetch } from "@/lib/api";
import type { PaginationMeta } from "@/lib/customer-api";

export type NotificationType =
  | "REQUEST_CREATED"
  | "REQUEST_APPROVED"
  | "REQUEST_REJECTED"
  | "REQUEST_SCHEDULED"
  | "REQUEST_COLLECTED"
  | "PAYMENT_COMPLETED"
  | "PAYMENT_FAILED"
  | "RECYCLING_COMPLETED"
  | "REQUEST_COMPLETED"
  | "REQUEST_CANCELLED"
  | "REQUEST_REASSIGNED";

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  createdAt: string | null;
}

export interface NotificationsResponse {
  notifications: NotificationItem[];
  unreadCount: number;
  pagination: PaginationMeta;
}

export async function fetchNotifications(
  params: { page?: number; limit?: number } = {},
): Promise<NotificationsResponse> {
  const searchParams = new URLSearchParams();
  if (params.page !== undefined) searchParams.set("page", String(params.page));
  if (params.limit !== undefined) searchParams.set("limit", String(params.limit));
  const query = searchParams.toString();
  return apiFetch<NotificationsResponse>(`/notifications${query ? `?${query}` : ""}`);
}

export async function markNotificationRead(
  id: string,
): Promise<{ notification: NotificationItem; unreadCount: number }> {
  return apiFetch<{ notification: NotificationItem; unreadCount: number }>(
    `/notifications/${encodeURIComponent(id)}/read`,
    { method: "PATCH" },
  );
}

export async function markAllNotificationsRead(): Promise<{
  updatedCount: number;
  unreadCount: number;
}> {
  return apiFetch<{ updatedCount: number; unreadCount: number }>("/notifications/read-all", {
    method: "PATCH",
  });
}
