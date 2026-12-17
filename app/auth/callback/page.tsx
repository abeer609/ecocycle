"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { authClient, clearAuthTokenCache } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/constants";

export default function AuthCallbackPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const handled = useRef(false);

  useEffect(() => {
    if (isPending || handled.current) return;
    handled.current = true;
    clearAuthTokenCache();

    if (session?.user) {
      const role = (session.user as { role?: string }).role;
      router.replace(getDashboardPath(role));
      router.refresh();
      return;
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get("error")) {
      toast.error("Google sign-in was cancelled or failed. Please try again.");
    }
    router.replace("/login");
  }, [isPending, session, router]);

  return (
    <main className="flex min-h-svh items-center justify-center">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
        Completing sign-in...
      </div>
    </main>
  );
}
