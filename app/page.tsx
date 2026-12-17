import { Leaf } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Leaf className="size-5" />
            </span>
            <div>
              <p className="font-heading text-2xl font-semibold tracking-tight">{APP_NAME}</p>
              <p className="text-sm text-muted-foreground">{APP_TAGLINE}</p>
            </div>
          </div>
          <Badge variant="secondary" className="w-fit">
            Project foundations ready
          </Badge>
          <CardTitle className="text-xl">Smart waste collection starts here</CardTitle>
          <CardDescription>
            The public website and dashboards are being built milestone by milestone.
          </CardDescription>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild>
              <Link href="/register">Create account</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/login">Sign in</Link>
            </Button>
          </div>
        </CardHeader>
      </Card>
    </main>
  );
}
