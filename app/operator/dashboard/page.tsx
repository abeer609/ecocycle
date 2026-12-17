import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { DashboardWelcome } from "@/components/dashboard-welcome";

export const metadata: Metadata = {
  title: "Operator Dashboard",
};

export default function OperatorDashboardPage() {
  return (
    <AuthGuard role="operator">
      <DashboardWelcome role="operator" />
    </AuthGuard>
  );
}
