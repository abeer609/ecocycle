import { Loader2 } from "lucide-react";
import { Brand } from "@/components/layout/brand";

export default function Loading() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 bg-muted/20 px-6">
      <Brand />
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-2 text-sm text-muted-foreground"
      >
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        Loading...
      </div>
    </main>
  );
}
