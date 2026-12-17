import { ShieldX } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Access Denied",
};

export default function AccessDeniedPage() {
  return (
    <main className="flex min-h-svh items-center justify-center px-6 py-16">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="items-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldX className="size-6" />
          </span>
          <CardTitle className="text-2xl">Access denied</CardTitle>
          <CardDescription>
            You don&apos;t have permission to view this page. This area is restricted to a different
            user role.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link href="/">Back to home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/login">Sign in with another account</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
