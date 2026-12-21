"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Ban,
  BadgeCheck,
  Bell,
  BellOff,
  CalendarClock,
  CheckCheck,
  CircleAlert,
  CircleCheck,
  ClipboardList,
  Loader2,
  Recycle,
  RefreshCw,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/format";
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationItem,
  type NotificationType,
  type NotificationsResponse,
} from "@/lib/notifications-api";
import { cn } from "@/lib/utils";

const NOTIFICATIONS_QUERY_KEY = ["notifications"] as const;

const NOTIFICATION_ICONS: Record<NotificationType, LucideIcon> = {
  REQUEST_CREATED: ClipboardList,
  REQUEST_APPROVED: CircleCheck,
  REQUEST_REJECTED: CircleAlert,
  REQUEST_SCHEDULED: CalendarClock,
  REQUEST_COLLECTED: Truck,
  PAYMENT_COMPLETED: BadgeCheck,
  PAYMENT_FAILED: CircleAlert,
  RECYCLING_COMPLETED: Recycle,
  REQUEST_COMPLETED: CircleCheck,
  REQUEST_CANCELLED: Ban,
  REQUEST_REASSIGNED: RefreshCw,
};

function isInternalPath(value: string | null): value is string {
  return value !== null && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\");
}

function formatRelativeTime(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const difference = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(difference / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDateTime(value);
}

export function NotificationBell({
  variant = "sidebar",
  enabled = true,
}: {
  variant?: "sidebar" | "header";
  enabled?: boolean;
}) {
  const pathname = usePathname();
  return <NotificationBellPanel key={pathname} variant={variant} enabled={enabled} />;
}

function NotificationBellPanel({
  variant,
  enabled,
}: {
  variant: "sidebar" | "header";
  enabled: boolean;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: NOTIFICATIONS_QUERY_KEY,
    queryFn: () => fetchNotifications({ limit: 20 }),
    enabled,
    retry: false,
    staleTime: 15_000,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });

  const unreadCount = data?.unreadCount ?? 0;

  const markReadMutation = useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      const previous = queryClient.getQueryData<NotificationsResponse>(NOTIFICATIONS_QUERY_KEY);
      queryClient.setQueryData<NotificationsResponse>(NOTIFICATIONS_QUERY_KEY, (current) => {
        if (!current) return current;
        const target = current.notifications.find((notification) => notification.id === id);
        if (!target || target.read) return current;
        return {
          ...current,
          unreadCount: Math.max(0, current.unreadCount - 1),
          notifications: current.notifications.map((notification) =>
            notification.id === id ? { ...notification, read: true } : notification,
          ),
        };
      });
      return { previous };
    },
    onError: (error, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(NOTIFICATIONS_QUERY_KEY, context.previous);
      }
      toast.error(error instanceof Error ? error.message : "Unable to update notification.");
    },
    onSuccess: (result) => {
      queryClient.setQueryData<NotificationsResponse>(NOTIFICATIONS_QUERY_KEY, (current) => {
        if (!current) return current;
        return {
          ...current,
          unreadCount: result.unreadCount,
          notifications: current.notifications.map((notification) =>
            notification.id === result.notification.id ? result.notification : notification,
          ),
        };
      });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: markAllNotificationsRead,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      const previous = queryClient.getQueryData<NotificationsResponse>(NOTIFICATIONS_QUERY_KEY);
      queryClient.setQueryData<NotificationsResponse>(NOTIFICATIONS_QUERY_KEY, (current) => {
        if (!current) return current;
        return {
          ...current,
          unreadCount: 0,
          notifications: current.notifications.map((notification) => ({
            ...notification,
            read: true,
          })),
        };
      });
      return { previous };
    },
    onError: (error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(NOTIFICATIONS_QUERY_KEY, context.previous);
      }
      toast.error(error instanceof Error ? error.message : "Unable to mark notifications as read.");
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    },
  });

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function togglePanel() {
    const next = !open;
    setOpen(next);
    if (next) {
      void refetch();
    }
  }

  function openNotification(notification: NotificationItem) {
    const destination = isInternalPath(notification.link) ? notification.link : null;
    if (!notification.read) {
      markReadMutation.mutate(notification.id);
    }
    if (destination) {
      setOpen(false);
      router.push(destination);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <Button
        type="button"
        variant="ghost"
        size="icon-lg"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={togglePanel}
        className="relative rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <Bell aria-hidden="true" />
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] leading-none font-semibold text-white ring-2 ring-card"
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </Button>

      {open ? (
        <div
          id={panelId}
          role="dialog"
          aria-label="Notifications"
          className={cn(
            "fixed top-[4.5rem] z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border/80 bg-card text-foreground shadow-xl",
            variant === "sidebar" ? "left-4" : "right-4",
          )}
        >
          <div className="flex items-center justify-between gap-2 border-b border-border/70 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <Bell className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="font-heading text-sm font-semibold">Notifications</p>
              {unreadCount > 0 ? (
                <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                  {unreadCount} unread
                </span>
              ) : null}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="shrink-0 text-muted-foreground"
              onClick={() => markAllMutation.mutate()}
              disabled={unreadCount === 0 || markAllMutation.isPending}
            >
              {markAllMutation.isPending ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <CheckCheck aria-hidden="true" />
              )}
              Mark all read
            </Button>
          </div>

          <div className="max-h-[min(28rem,calc(100svh-8rem))] overflow-y-auto">
            {isPending ? (
              <NotificationListSkeleton />
            ) : isError && !data ? (
              <div className="px-4 py-8 text-center">
                <CircleAlert
                  className="mx-auto size-6 text-destructive"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-medium">Unable to load notifications</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Check your connection and try again.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => void refetch()}
                  disabled={isFetching}
                >
                  {isFetching ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
                  Try again
                </Button>
              </div>
            ) : data && data.notifications.length > 0 ? (
              data.notifications.map((notification) => (
                <NotificationRow
                  key={notification.id}
                  notification={notification}
                  onOpen={openNotification}
                />
              ))
            ) : (
              <div className="px-4 py-8 text-center">
                <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <BellOff className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-2 text-sm font-medium">No notifications yet</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Updates about your requests, pickups, and payments will appear here.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function NotificationRow({
  notification,
  onOpen,
}: {
  notification: NotificationItem;
  onOpen: (notification: NotificationItem) => void;
}) {
  const Icon = NOTIFICATION_ICONS[notification.type] ?? Bell;
  return (
    <button
      type="button"
      onClick={() => onOpen(notification)}
      className={cn(
        "flex w-full items-start gap-3 border-b border-border/50 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50",
        !notification.read && "bg-primary/[0.04]",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
          notification.read ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary",
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="sr-only">
          {notification.read ? "Read notification: " : "Unread notification: "}
        </span>
        <span className="flex items-start justify-between gap-2">
          <span
            className={cn(
              "text-sm leading-snug",
              notification.read ? "font-medium text-muted-foreground" : "font-semibold",
            )}
          >
            {notification.title}
          </span>
          {!notification.read ? (
            <span
              aria-hidden="true"
              className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
            />
          ) : null}
        </span>
        <span className="mt-0.5 block text-xs leading-relaxed break-words text-muted-foreground">
          {notification.message}
        </span>
        <time
          dateTime={notification.createdAt ?? undefined}
          className="mt-1 block text-[11px] text-muted-foreground/80"
        >
          {formatRelativeTime(notification.createdAt)}
        </time>
      </span>
    </button>
  );
}

function NotificationListSkeleton() {
  return (
    <div className="space-y-1 p-2" aria-label="Loading notifications">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="flex items-start gap-3 px-2 py-2.5">
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-2/3" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-2.5 w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}
