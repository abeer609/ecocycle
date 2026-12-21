"use client";

import {
  ArrowLeft,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  PlusCircle,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Brand } from "@/components/layout/brand";
import { NotificationBell } from "@/components/dashboard/notification-bell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient, clearAuthTokenCache } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/request-pickup", label: "Request Pickup", icon: PlusCircle, exact: false },
  { href: "/dashboard/requests", label: "My Requests", icon: ClipboardList, exact: false },
  { href: "/dashboard/payments", label: "Payments", icon: CreditCard, exact: false },
  { href: "/dashboard/assistant", label: "AI Assistant", icon: Sparkles, exact: false },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound, exact: false },
] as const;

interface SessionUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

function isItemActive(pathname: string, href: string, exact: boolean): boolean {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(name?: string | null): string {
  if (!name) return "";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function UserAvatar({
  user,
  className,
}: {
  user: SessionUser | undefined;
  className?: string;
}) {
  if (!user) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary",
          className,
        )}
      >
        <UserRound className="size-4" />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 bg-cover bg-center text-xs font-semibold text-primary",
        className,
      )}
      style={user.image ? { backgroundImage: `url(${JSON.stringify(user.image)})` } : undefined}
    >
      {user.image ? null : getInitials(user.name) || <UserRound className="size-4" />}
    </span>
  );
}

export function CustomerNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const user = session?.user as SessionUser | undefined;

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      clearAuthTokenCache();
      setMobileOpen(false);
      toast.success("You have been signed out.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Unable to sign out. Please try again.");
      setSigningOut(false);
    }
  }

  function renderNavLinks(onNavigate?: () => void) {
    return (
      <nav aria-label="Customer dashboard" className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = isItemActive(pathname, item.href, item.exact);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  function renderAccountSection(onNavigate?: () => void) {
    return (
      <div className="mt-auto space-y-3 border-t border-border/70 pt-4">
        {isPending ? (
          <div className="space-y-2 px-1">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-40" />
          </div>
        ) : user ? (
          <div className="flex items-center gap-2.5 px-1">
            <UserAvatar user={user} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name || "Customer"}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
        ) : null}
        <Button asChild variant="ghost" className="w-full justify-start text-muted-foreground">
          <Link href="/" onClick={onNavigate}>
            <ArrowLeft aria-hidden="true" />
            Back to website
          </Link>
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full justify-start"
          onClick={() => {
            void handleSignOut();
          }}
          disabled={signingOut}
        >
          {signingOut ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <LogOut aria-hidden="true" />
          )}
          {signingOut ? "Signing out..." : "Sign out"}
        </Button>
      </div>
    );
  }

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-border/70 bg-card lg:flex">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border/70 px-5">
          <Brand />
          {isPending ? (
            <Skeleton className="size-9 rounded-full" />
          ) : user ? (
            <NotificationBell variant="sidebar" enabled />
          ) : null}
        </div>
        <div className="flex flex-1 flex-col overflow-y-auto p-4">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Customer dashboard
          </p>
          {renderNavLinks()}
          {renderAccountSection()}
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/70 bg-background/90 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/75 lg:hidden">
        <Brand />
        <div className="flex items-center gap-2">
          {isPending ? (
            <Skeleton className="size-9 rounded-full" />
          ) : user ? (
            <>
              <UserAvatar user={user} className="size-8" />
              <NotificationBell variant="header" enabled />
            </>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Open dashboard menu"
            aria-expanded={mobileOpen}
            aria-controls="customer-mobile-nav"
            onClick={() => setMobileOpen(true)}
          >
            <Menu aria-hidden="true" />
          </Button>
        </div>
      </header>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close dashboard menu"
            className="absolute inset-0 bg-foreground/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            id="customer-mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard navigation"
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-border/70 bg-card shadow-xl"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-border/70 px-4">
              <Brand />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close dashboard menu"
                onClick={() => setMobileOpen(false)}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
            <div className="flex flex-1 flex-col overflow-y-auto p-4">
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Customer dashboard
              </p>
              {renderNavLinks(() => setMobileOpen(false))}
              {renderAccountSection(() => setMobileOpen(false))}
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
