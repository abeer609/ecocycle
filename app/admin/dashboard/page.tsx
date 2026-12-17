import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { DashboardWelcome } from "@/components/dashboard-welcome";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export default function AdminDashboardPage() {
  return (
    <AuthGuard role="admin">
      <DashboardWelcome role="admin" />
    </AuthGuard>
  );
}
