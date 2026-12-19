import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { AdminOverview } from "@/components/dashboard/admin-overview";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export default function AdminDashboardPage() {
  return (
    <AuthGuard role="admin">
      <AdminOverview />
    </AuthGuard>
  );
}
