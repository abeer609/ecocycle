"use client";

import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import "./globals.css";

function getErrorDigest(error: unknown): string | null {
  if (error && typeof error === "object" && "digest" in error) {
    const digest = (error as { digest?: unknown }).digest;
    return typeof digest === "string" ? digest : null;
  }
  return null;
}

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const digest = getErrorDigest(error);

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <head>
        <title>Something went wrong | EcoCycle</title>
      </head>
      <body className="min-h-svh bg-background text-foreground antialiased">
        <main className="flex min-h-svh items-center justify-center bg-muted/20 px-6 py-16">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
            <span className="inline-flex rounded-full bg-destructive/10 px-3 py-1 text-xs font-semibold tracking-wider text-destructive">
              500
            </span>
            <span className="mx-auto mt-3 flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <AlertTriangle className="size-6" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight">Something went wrong</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A critical error stopped the application from loading. Try again, or return home if
              the problem continues.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => retry()}
                className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-primary px-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Try again
              </button>
              <Link
                href="/"
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Home className="size-4" aria-hidden="true" />
                Back to home
              </Link>
            </div>
            {digest ? (
              <p className="mt-6 text-xs text-muted-foreground">Reference: {digest}</p>
            ) : null}
          </div>
        </main>
      </body>
    </html>
  );
}
