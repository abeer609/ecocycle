"use client";

import { Leaf, LogOut, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient, clearAuthTokenCache } from "@/lib/auth-client";
import { APP_NAME, ROLE_LABELS, type UserRole } from "@/lib/constants";

export function DashboardWelcome({ role }: { role: UserRole }) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);
  const user = session?.user as
    | { name?: string; email?: string; phone?: string | null; image?: string | null }
    | undefined;

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      clearAuthTokenCache();
      toast.success("You have been signed out.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Unable to sign out. Please try again.");
      setSigningOut(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col gap-6 px-6 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Leaf className="size-5" />
          </span>
          <div>
            <p className="text-sm text-muted-foreground">{APP_NAME}</p>
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
              {ROLE_LABELS[role]} dashboard
            </h1>
          </div>
        </div>
        <Button variant="outline" onClick={handleSignOut} disabled={signingOut}>
          {signingOut ? <Loader2 className="animate-spin" /> : <LogOut />}
          Sign out
        </Button>
      </header>

      <Card>
        <CardHeader>
          <Badge variant="secondary" className="w-fit">
            {ROLE_LABELS[role]}
          </Badge>
          <CardTitle className="text-xl">Welcome, {user?.name ?? "there"}</CardTitle>
          <CardDescription>
            {user?.email}
            {user?.phone ? ` · ${user.phone}` : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            You are signed in with the {role} role. The modules for this dashboard will be built in
            the upcoming milestones.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <Card key={item}>
            <CardHeader>
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-16" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
