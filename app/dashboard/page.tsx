import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { DashboardWelcome } from "@/components/dashboard-welcome";

export const metadata: Metadata = {
  title: "Customer Dashboard",
};

export default function CustomerDashboardPage() {
  return (
    <AuthGuard role="customer">
      <DashboardWelcome role="customer" />
    </AuthGuard>
  );
}
