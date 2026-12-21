import { Compass, Home, SearchX } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Page Not Found",
};

export default function NotFoundPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/20 px-6 py-16">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="items-center">
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold tracking-wider text-muted-foreground">
            404
          </span>
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <SearchX className="size-6" aria-hidden="true" />
          </span>
          <CardTitle className="text-2xl">Page not found</CardTitle>
          <CardDescription>
            The page you&apos;re looking for doesn&apos;t exist, may have been moved, or the link
            is incorrect.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link href="/">
              <Home aria-hidden="true" />
              Back to home
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/services">
              <Compass aria-hidden="true" />
              Explore services
            </Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
