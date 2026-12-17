import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth-guard";

export default function OperatorLayout({ children }: { children: ReactNode }) {
  return <AuthGuard role="operator">{children}</AuthGuard>;
}
