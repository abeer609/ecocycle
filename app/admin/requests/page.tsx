import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { AdminRequestsList } from "@/components/dashboard/admin-requests-list";

export const metadata: Metadata = {
  title: "Manage Collection Requests",
};

export default function AdminRequestsPage() {
  return (
    <AuthGuard role="admin">
      <AdminRequestsList />
    </AuthGuard>
  );
}
