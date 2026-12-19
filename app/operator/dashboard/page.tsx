import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { OperatorOverview } from "@/components/dashboard/operator-overview";

export const metadata: Metadata = {
  title: "Operator Dashboard",
};

export default function OperatorDashboardPage() {
  return (
    <AuthGuard role="operator">
      <OperatorOverview />
    </AuthGuard>
  );
}
