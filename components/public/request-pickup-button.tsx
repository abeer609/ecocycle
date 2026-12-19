"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/constants";

type ButtonProps = ComponentProps<typeof Button>;

interface RequestPickupButtonProps {
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
  label?: string;
  withIcon?: boolean;
}

export function RequestPickupButton({
  variant = "default",
  size = "default",
  className,
  label = "Request Waste Pickup",
  withIcon = true,
}: RequestPickupButtonProps) {
  const { data: session } = authClient.useSession();
  const role = (session?.user as { role?: string } | undefined)?.role;

  let href = "/login";
  if (session?.user) {
    href = role === "customer" ? "/dashboard/request-pickup" : getDashboardPath(role);
  }

  return (
    <Button asChild variant={variant} size={size} className={className}>
      <Link href={href}>
        {label}
        {withIcon ? <ArrowRight aria-hidden="true" /> : null}
      </Link>
    </Button>
  );
}
